import type React from "react";
import { Composition, Still } from "remotion";
import { BuyerDeepDive } from "./compositions/BuyerDeepDive";
import { HeroExplainer } from "./compositions/HeroExplainer";
import { OgCard } from "./compositions/OgCard";
import { SellerDeepDive } from "./compositions/SellerDeepDive";
import timings from "./generated/timings.json";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HeroExplainer"
        component={HeroExplainer}
        durationInFrames={timings["hero-explainer"].durationInFrames}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="BuyerDeepDive"
        component={BuyerDeepDive}
        durationInFrames={timings["buyer-deep-dive"].durationInFrames}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="SellerDeepDive"
        component={SellerDeepDive}
        durationInFrames={timings["seller-deep-dive"].durationInFrames}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Still id="OgCard" component={OgCard} width={1200} height={630} />
    </>
  );
};
