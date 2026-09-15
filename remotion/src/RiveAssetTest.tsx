import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { RiveAsset, type RiveAssetProps } from "./components/RiveAsset";

type RiveAssetSceneProps = {
  readonly src: string;
  readonly artboard?: RiveAssetProps["artboard"];
  readonly animation?: RiveAssetProps["animation"];
  readonly placeholderLabel?: string;
};

/**
 * Scene de test : un seul <RiveAsset /> plein cadre.
 * Deposer le .riv dans `public/` puis changer `src` dans les props
 * (editable en direct dans Remotion Studio).
 */
export const RiveAssetScene: React.FC<RiveAssetSceneProps> = ({
  src,
  artboard,
  animation,
  placeholderLabel,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F0E8" }}>
      <RiveAsset
        src={src}
        artboard={artboard}
        animation={animation}
        placeholderLabel={placeholderLabel}
        fit="contain"
        alignment="center"
      />
    </AbsoluteFill>
  );
};

export const RiveAssetTest: React.FC = () => {
  return (
    <Composition
      id="RiveAssetTest"
      component={RiveAssetScene}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        src: "patrimoine.riv",
        placeholderLabel: "Illustration du patrimoine",
      }}
    />
  );
};
