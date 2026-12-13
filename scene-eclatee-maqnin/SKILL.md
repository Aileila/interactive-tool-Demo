---
name: maqnin-scene-eclatee
description: Fabriquer une scène MAQNIN en calques éclatés en 3D qui se rassemblent en une seule image (page web au défilement + vidéos 9:16 et 4:5). À activer quand Leila fournit une image découpée en calques et veut l'effet « scène éclatée ».
---

# Scène éclatée MAQNIN

L'effet : les calques d'une image flottent en 3D devant leur propre décor flouté, décalés en profondeur, puis glissent et s'assemblent en une seule scène. Ensuite, le logo et le texte apparaissent. La vidéo tourne en boucle ; sur la page web, l'assemblage suit le défilement.

## Ce qu'il faut fournir

1. **Les calques**, tous de la même taille :
   - un fond opaque (JPG ou PNG) ;
   - des éléments en PNG à fond transparent : mobilier, personnages, objets.
   Un calque sans transparence est détouré automatiquement, et le résultat doit être vérifié à l'œil.
2. **Les textes** s'il y en a : titre, sous-titre, légende, récit. Un champ laissé vide fait disparaître l'élément, sans aucun texte provisoire.
3. **Les sources** de tout terme patrimonial employé dans le texte.

## Étapes

1. Créer `scenes/<nom-de-scene>/sources/` et y déposer les calques, numérotés du plus loin au plus proche : `01-fond.jpg`, `02-divan.png`…
2. Copier `scenes/deux-femmes/scene.json` dans le nouveau dossier, puis le remplir (voir le tableau ci-dessous).
3. Lancer : `node outils/fabriquer.mjs scenes/<nom-de-scene> --video`
4. Lire la section « À vérifier » qui s'affiche à la fin et corriger avant de publier.
5. Les livrables sont dans `sortie/<nom-de-scene>/` : `index.html` (page web), `scene-9x16.mp4`, `scene-4x5.mp4`.

## Fiche scene.json

| Champ | Rôle |
| --- | --- |
| `titre`, `sous_titre`, `legende` | Textes superposés à la scène assemblée. EB Garamond pour le titre, Jost pour la légende. |
| `recit`, `sources` | Paragraphe sous la scène, sur la page web seulement. Pas de récit sans source. |
| `logo` | Nom du fichier logo dans `assets/logo/`. Version ivoire, car le fond est encre. |
| `fond_flou` | Ambiance plein écran derrière la pile : `calque` (fond utilisé, le fond de la scène par défaut), `flou` (2,5 garde les motifs lisibles, 10 donne un simple halo de couleur), `voile` (assombrissement des bords, de 0 à 1 ; 0,5 par défaut). Retirer le champ pour revenir à l'aplat encre. |
| `cadrage` | `contenir` (la scène entière est visible) ou `couvrir` (elle remplit l'écran et ses bords sont rognés). |
| `calques` | `fichier`, `profondeur` (0 = fond) et `actif: false` pour écarter un calque sans le supprimer. |
| `eclatement` | `rotation_x`, `rotation_y` (inclinaison en degrés), `ecart` (décalage latéral), `profondeur` (écart en Z), `echelle_depart`. |
| `visite` | **Mode musée.** Liste d'étapes : `calques` (fichiers mis en avant), `focus` ([x, y] du point fixé, de 0 à 1), `zoom`, `titre`, `texte`, `sources` ([{`titre`, `url`}]). Sans ce champ, la page reste une simple scène qui s'assemble. |
| `visite[].fiche` | **Fiche objet** : l'élément isolé sur fond uni, comme dans un catalogue. Image : `image` (fichier déposé dans `scenes/<nom>/objets/`, `detourer: true` si le fond n'est pas transparent) ou `source` + `decoupe` ([x0, y0, x1, y1] en pixels dans un calque). Puis `alt`, `champs` ([{`nom`, `valeur`}], un champ vide disparaît), `reperes` ([{`x`, `y`, `texte`}], de 0 à 1 sur l'image), `ambiance`. Titre, texte et sources se placent au niveau de l'étape. |
| `style.ambiance` | Recette de style des fiches, définie dans `assets/ambiances.json` : `musee` (blanc), `estampe` (ivoire et grain papier), `nuit` (encre). Seules les couleurs de la charte sont acceptées ; la fabrication signale tout écart. |
| `cloture` | Dernière section en ivoire : `titre`, `texte`, `sources`. |
| `video.duree` | Durée d'une boucle, en secondes (9 par défaut). |

## Mode musée

À l'arrivée, la scène s'assemble. La visite commence ensuite : l'image reste fixe (à gauche sur ordinateur, en haut sur téléphone) et chaque cartel qui défile déclenche son étape. La caméra zoome sur le point `focus`, le calque étudié avance et les autres s'estompent. Les calques placés devant lui deviennent transparents pour laisser voir le fond. La clôture recouvre la scène en ivoire.

Les cartels s'écrivent d'abord dans `scenes/<nom>/cartels.md`, avec leurs sources et leur niveau de fiabilité. Ils sont validés par Leila avant de passer dans `scene.json`. Un cartel dont les sources sont seulement de niveau C (presse, site non académique) reste hors de la visite.

## Fiches objets

Une fiche interrompt la visite : l'objet monte sur un fond uni, ses repères numérotés apparaissent un à un, et la notice (titre, champs, texte, repères, sources) s'affiche à côté. Cliquer sur un repère ou sur une ligne de la liste met les deux en rouge. Les images les plus nettes sont des objets générés seuls sur fond blanc ou transparent. Une découpe dans un calque convient pour un motif plat (carreau, tissu) ; elle est agrandie et accentuée si elle est petite.

Le principe des ambiances vient de l'Atelier de styles de Leila (outil LSN) : une recette pilote le rendu. Les palettes et les polices de l'atelier ne sont pas reprises.

## Garde-fous MAQNIN, à vérifier avant chaque publication

1. **Charte** : ivoire #F5F0E8, encre #1C1C22, rouge #C23B2A (filet seulement), sable #C9BAA8, blanc #FFFFFF. EB Garamond et Jost uniquement. Avant un livrable critique, demander à Leila si la charte a changé.
2. **Logo** : le lockup « MaQnin » au chardonneret (`MAQNIN_lockup_ivoire.png`) est obligatoire. Ne jamais écrire MAQNIN dans une police courante en remplacement.
3. **Sources** : tout terme patrimonial algérien (vêtement, tissu, broderie, objet, technique) est recherché et sourcé avant d'apparaître.
4. **Clichés orientalistes** : passer chaque calque en revue (narguilé, odalisque alanguie, souk, voiles stéréotypés, arabesques gratuites). Retirer l'élément (`actif: false`) ou assumer le parti pris dans le récit, avec ses sources.
5. **Séparation de marque** : aucun élément LSN.

## Outils

| Fichier | Rôle |
| --- | --- |
| `outils/fabriquer.mjs` | Commande unique : contrôles, calques, page, galerie, vidéos. |
| `outils/detourer.py` | Vérifie les tailles, garde la transparence existante, détoure avec rembg si besoin. |
| `outils/filmer.mjs` | Filme la page image par image (Playwright), puis assemble les MP4 avec ffmpeg. |
| `gabarit/page.html` | L'effet lui-même : 3D en CSS, calibrage automatique du cadre, chronologie de la vidéo. |
| `electron/main.js` | Version bureau Windows : ouvre la galerie des scènes. |

**Prérequis** : Node 20 ou plus, Python 3 avec Pillow, ffmpeg, Playwright avec Chromium. rembg (`pip install "rembg[cpu]"`) n'est nécessaire que si un calque doit être détouré.

**Version bureau** : `npm install`, puis `npm run app` pour l'ouvrir et `npm run exe` pour produire l'installateur Windows dans `dist/`.
