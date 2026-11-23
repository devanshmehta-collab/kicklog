import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, useVideoConfig } from "remotion";
import { audio, brand, sceneFrames, sceneStarts, totalFrames } from "./config";
import { Grain, Vignette } from "./components/Atmosphere";
import { resolveAudio } from "./lib";
import { Scene1Desire } from "./scenes/Scene1Desire";
import { Scene2Problem } from "./scenes/Scene2Problem";
import { Scene3Intro } from "./scenes/Scene3Intro";
import { Scene4Journey } from "./scenes/Scene4Journey";
import { Scene5Relationship } from "./scenes/Scene5Relationship";
import { Scene6Finale } from "./scenes/Scene6Finale";

const scenes = [
  ["desire", Scene1Desire],
  ["problem", Scene2Problem],
  ["intro", Scene3Intro],
  ["journey", Scene4Journey],
  ["relationship", Scene5Relationship],
  ["finale", Scene6Finale],
] as const;

/** The full film. Layout (9:16 vs 16:9) is derived from the composition size. */
export const Film: React.FC = () => {
  const { fps } = useVideoConfig();
  const track = resolveAudio("audio:custom") ?? resolveAudio("audio:generated");
  const vo = resolveAudio("audio:voiceover");
  return (
    <AbsoluteFill style={{ background: brand.colors.black, overflow: "hidden" }}>
      {scenes.map(([key, Scene]) => (
        <Sequence key={key} from={sceneStarts[key]} durationInFrames={sceneFrames[key]} name={key}>
          <Scene />
        </Sequence>
      ))}
      <Vignette />
      <Grain />
      {track && (
        <Html5Audio
          src={track}
          volume={(f) =>
            audio.volume *
            interpolate(f, [0, fps * 1.5, totalFrames - fps * 2.2, totalFrames], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}
      {vo && <Html5Audio src={vo} volume={audio.voiceoverVolume} />}
    </AbsoluteFill>
  );
};
