import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, prog } from "../lib";

/** Wraps a scene with a gentle fade-in / fade-out and a barely-there push-in. */
export const SceneFrame: React.FC<{
  dur: number;
  fadeIn?: number;
  fadeOut?: number;
  push?: number;
  children: React.ReactNode;
}> = ({ dur, fadeIn = 10, fadeOut = 12, push = 0.02, children }) => {
  const frame = useCurrentFrame();
  const o =
    prog(frame, 0, fadeIn, easeInOut) *
    (1 - prog(frame, dur - fadeOut, fadeOut, easeInOut));
  const s = 1 + push * (frame / dur);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${s})` }}>
      {children}
    </AbsoluteFill>
  );
};
