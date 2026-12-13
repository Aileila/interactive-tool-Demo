"""Prépare les calques d'une scène.

Usage : python3 outils/detourer.py <dossier-scene> <dossier-sortie>

- Le calque de profondeur 0 (le fond) reste opaque.
- Un calque qui a déjà de la transparence est gardé tel quel.
- Un calque sans transparence est détouré avec rembg (gratuit, local).
- Tous les calques sont vérifiés : même taille que le fond.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageFilter

LARGEUR_FICHE = 900  # largeur minimale d'un objet isolé

LARGEUR_MAX = 1800


def a_de_la_transparence(im: Image.Image) -> bool:
    if im.mode != "RGBA":
        return False
    return im.getchannel("A").getextrema()[0] < 250


def garder_objet_principal(im: Image.Image) -> Image.Image:
    """Ne garde que la plus grande zone opaque : supprime les fragments voisins."""
    import numpy as np
    from scipy import ndimage
    a = np.array(im)
    zones, n = ndimage.label(a[..., 3] > 0)
    if n > 1:
        tailles = ndimage.sum(np.ones_like(zones), zones, range(1, n + 1))
        a[..., 3][zones != 1 + int(np.argmax(tailles))] = 0
    return Image.fromarray(a)


def detourer(im: Image.Image) -> Image.Image:
    from rembg import remove, new_session  # chargé seulement si besoin
    return remove(im.convert("RGB"), session=new_session("isnet-general-use"))


def main(scene_dir: str, sortie_dir: str) -> None:
    scene = Path(scene_dir)
    sortie = Path(sortie_dir) / "calques"
    sortie.mkdir(parents=True, exist_ok=True)
    conf = json.loads((scene / "scene.json").read_text(encoding="utf-8"))

    taille_ref = None
    fond_source = min(conf["calques"], key=lambda c: c["profondeur"])["fichier"]
    for c in sorted(conf["calques"], key=lambda c: c["profondeur"]):
        if c.get("actif") is False:
            print(f"  - {c['fichier']} : désactivé, ignoré")
            continue
        im = Image.open(scene / "sources" / c["fichier"])
        if taille_ref is None:
            taille_ref = im.size
        elif im.size != taille_ref:
            sys.exit(f"ERREUR {c['fichier']} : {im.size} au lieu de {taille_ref}. "
                     "Tous les calques doivent avoir la taille du fond.")

        if c["profondeur"] == 0:
            im = im.convert("RGB")
            etat = "fond opaque"
        elif a_de_la_transparence(im):
            etat = "déjà transparent"
        else:
            im = detourer(im)
            etat = "détouré automatiquement : à vérifier à l'œil"

        if im.width > LARGEUR_MAX:
            im = im.resize((LARGEUR_MAX, round(im.height * LARGEUR_MAX / im.width)), Image.LANCZOS)

        nom = Path(c["fichier"]).stem
        if c["profondeur"] == 0:
            cible = sortie / f"{nom}.jpg"
            im.save(cible, quality=90, optimize=True)
        else:
            cible = sortie / f"{nom}.png"
            im.save(cible, optimize=True)
        c["fichier"] = cible.name
        print(f"  - {cible.name} : {etat}")

    # Fond flou d'ambiance, plein écran derrière la pile 3D.
    ff = conf.get("fond_flou")
    if ff:
        ff = {} if ff is True else ff
        src = scene / "sources" / ff.get("calque", fond_source)
        im = Image.open(src).convert("RGB")
        petit = im.resize((240, round(im.height * 240 / im.width)), Image.LANCZOS)
        petit = petit.filter(ImageFilter.GaussianBlur(ff.get("flou", 2.5)))
        petit.resize((1200, round(1200 * im.height / im.width)), Image.BICUBIC).save(
            sortie / "fond-flou.jpg", quality=86, optimize=True)
        conf["fond_flou"] = {"fichier": "fond-flou.jpg", "voile": ff.get("voile", 0.5)}
        print("  - fond-flou.jpg : ambiance floutée")

    # Objets isolés des fiches : image fournie (dossier objets/) ou découpe dans un calque.
    for i, et in enumerate(conf.get("visite") or []):
        f = et.get("fiche")
        if not f:
            continue
        if f.get("image"):
            im = Image.open(scene / "objets" / f["image"])
            if f.get("detourer") and not a_de_la_transparence(im):
                im = detourer(im)
            etat = "objet fourni"
        elif f.get("decoupe"):
            im = Image.open(scene / "sources" / f["source"]).convert("RGBA").crop(tuple(f["decoupe"]))
            etat = "découpé dans " + f["source"]
            if f.get("detourer"):
                blanc = Image.new("RGBA", im.size, "white")
                blanc.alpha_composite(im)
                im = detourer(blanc)
                # Nettoie les voiles résiduels laissés par le détourage.
                im.putalpha(im.getchannel("A").point(lambda a: 0 if a < 40 else a))
                im = garder_objet_principal(im)
                etat += ", détouré : à vérifier à l'œil"
        else:
            sys.exit(f"ERREUR fiche {i + 1} : il faut \"image\" ou \"decoupe\".")
        if im.width < LARGEUR_FICHE:  # agrandit les petites découpes, avec une légère accentuation
            im = im.resize((LARGEUR_FICHE, round(im.height * LARGEUR_FICHE / im.width)), Image.LANCZOS)
            im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        if im.mode == "RGBA" and not f.get("detourer") and not f.get("image"):
            fond_blanc = Image.new("RGBA", im.size, "white")  # échantillon : on pose le tissu sur blanc
            fond_blanc.alpha_composite(im)
            im = fond_blanc.convert("RGB")
        transparent = im.mode == "RGBA" and a_de_la_transparence(im)
        nom = f"fiche-{i + 1}." + ("png" if transparent else "jpg")
        (im if transparent else im.convert("RGB")).save(sortie / nom, **({} if transparent else {"quality": 92}))
        f["fichier"] = nom
        f["detoure"] = transparent
        print(f"  - {nom} : {etat}")

    # Transmet au montage la liste finale et le ratio des calques.
    conf["ratio"] = taille_ref[0] / taille_ref[1]
    (Path(sortie_dir) / "scene.prete.json").write_text(
        json.dumps(conf, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
