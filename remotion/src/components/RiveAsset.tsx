import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import {
  RemotionRiveCanvas,
  type RemotionRiveCanvasProps,
} from "@remotion/rive";

/**
 * Palette MAQNIN v8 (verrouillee) - utilisee uniquement par le placeholder.
 */
const PALETTE = {
  ivoire: "#F5F0E8",
  encre: "#1C1C22",
  rouge: "#C23B2A",
  sable: "#C9BAA8",
} as const;

export type RiveAssetProps = {
  /**
   * Nom du fichier .riv depose dans `public/` (ex. "patrimoine.riv"),
   * ou une URL complete (https://...).
   */
  readonly src: string;
  /** Artboard a rendre (nom ou index). Par defaut : l'artboard par defaut du fichier. */
  readonly artboard?: string | number;
  /** Animation a jouer (nom ou index). Par defaut : la premiere animation. */
  readonly animation?: string | number;
  readonly fit?: RemotionRiveCanvasProps["fit"];
  readonly alignment?: RemotionRiveCanvasProps["alignment"];
  readonly style?: React.CSSProperties;
  readonly className?: string;
  /** Texte affiche tant que le .riv n'est pas depose. */
  readonly placeholderLabel?: string;
};

const resolveSrc = (src: string) =>
  /^(https?:)?\/\//.test(src) ? src : staticFile(src);

/**
 * <RiveAsset /> - encapsule <RemotionRiveCanvas> de @remotion/rive.
 *
 * Deux comportements :
 * 1. le .riv existe  -> il est rendu, image par image, pilote par le temps Remotion ;
 * 2. le .riv manque  -> un cadre de reserve s'affiche (et le rendu ne plante pas),
 *    pour pouvoir composer les scenes avant que les illustrations soient pretes.
 */
export const RiveAsset: React.FC<RiveAssetProps> = ({
  src,
  artboard,
  animation,
  fit = "contain",
  alignment = "center",
  style,
  className,
  placeholderLabel = "Illustration a venir",
}) => {
  const url = resolveSrc(src);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [handle] = useState(() => delayRender(`Verification de ${url}`));

  useEffect(() => {
    let cancelled = false;

    fetch(url, { method: "HEAD" })
      .then((res) => {
        if (cancelled) {
          return;
        }
        setAvailable(res.ok);
      })
      .catch(() => {
        if (!cancelled) {
          setAvailable(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  useEffect(() => {
    if (available !== null) {
      continueRender(handle);
    }
  }, [available, handle]);

  if (available === null) {
    return null;
  }

  if (!available) {
    return (
      <AbsoluteFill
        className={className}
        style={{
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: PALETTE.ivoire,
          ...style,
        }}
      >
        <div
          style={{
            border: `4px dashed ${PALETTE.sable}`,
            borderRadius: 16,
            padding: "48px 64px",
            textAlign: "center",
            color: PALETTE.encre,
            fontFamily: "'EB Garamond', Georgia, serif",
          }}
        >
          <div style={{ fontSize: 56, lineHeight: 1.1 }}>
            {placeholderLabel}
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: 26,
              fontFamily: "'Jost', system-ui, sans-serif",
              color: PALETTE.rouge,
            }}
          >
            {src}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <RemotionRiveCanvas
      src={url}
      artboard={artboard}
      animation={animation}
      fit={fit}
      alignment={alignment}
      className={className}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
};
