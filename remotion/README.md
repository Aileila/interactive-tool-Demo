# Remotion — atelier Rive

Projet Remotion neuf, dedie au rendu d'animations **Rive** (`.riv`) dans des
videos React.

## Demarrer

    cd remotion
    npm i
    npm run dev        # Remotion Studio

## Le composant `<RiveAsset />`

`src/components/RiveAsset.tsx` encapsule `<RemotionRiveCanvas>` de
`@remotion/rive`.

    import { RiveAsset } from "./components/RiveAsset";

    <RiveAsset
      src="patrimoine.riv"      // fichier depose dans public/, ou URL https://
      artboard="Estampe"        // optionnel (nom ou index)
      animation="Boucle"        // optionnel (nom ou index)
      fit="contain"
      alignment="center"
    />

Deux comportements :

1. le `.riv` existe → il est rendu image par image, pilote par le temps
   Remotion (pas de `requestAnimationFrame`, donc rendu deterministe) ;
2. le `.riv` manque → un cadre de reserve s'affiche et le rendu ne plante pas,
   ce qui permet de composer les scenes avant que les illustrations soient
   pretes.

## Composition de test

`RiveAssetTest` (1920×1080, 30 fps, 150 images) est enregistree dans
`src/Root.tsx`. Ses props (`src`, `artboard`, `animation`,
`placeholderLabel`) sont editables en direct dans Remotion Studio.

    npx remotion render RiveAssetTest out/rive.mp4

## Deposer une illustration

Placer le `.riv` dans `public/` et pointer `src` sur son nom de fichier.
`staticFile()` est applique automatiquement quand `src` n'est pas une URL.

## Note d'environnement

Le rendu telecharge normalement Chrome Headless Shell depuis
`remotion.media`. Si l'egress est filtre, passer un binaire local :

    npx remotion still RiveAssetTest out.png \
      --browser-executable=/chemin/vers/headless_shell

## Charte

Le cadre de reserve utilise la palette MAQNIN v8 (ivoire `#F5F0E8`, encre
`#1C1C22`, rouge `#C23B2A`, sable `#C9BAA8`) et EB Garamond / Jost.
