import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { FPS, totalFrames } from "./config";
import { Film } from "./Film";

export const Root: React.FC = () => (
  <>
    {/* Primary: 9:16 for Instagram Reels / WhatsApp status */}
    <Composition
      id="HypedStash-Reel"
      component={Film}
      durationInFrames={totalFrames}
      fps={FPS}
      width={1080}
      height={1920}
    />
    {/* Optional: independently composed 16:9 for the website */}
    <Composition
      id="HypedStash-Web"
      component={Film}
      durationInFrames={totalFrames}
      fps={FPS}
      width={1920}
      height={1080}
    />
  </>
);
