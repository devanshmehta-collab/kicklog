import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { brand } from "../config";
import { easeInOut, prog } from "../lib";

const noiseSvg = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>
    <filter id='n' x='0' y='0' width='100%' height='100%'>
      <feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/>
      <feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 -0.1'/>
    </filter>
    <rect width='100%' height='100%' filter='url(#n)'/>
  </svg>`,
);

/** Fine film grain, re-seeded every 2 frames. Mounted once over the whole film. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  const k = Math.floor(frame / 2);
  const x = (k * 53) % 240;
  const y = (k * 97) % 240;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url("data:image/svg+xml,${noiseSvg}")`,
        backgroundSize: "240px 240px",
        backgroundPosition: `${x}px ${y}px`,
        mixBlendMode: "overlay",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.62) 100%)",
      pointerEvents: "none",
    }}
  />
);

/** Deep charcoal base with a soft, slowly drifting pool of light. */
export const Backdrop: React.FC<{ drift?: number; warmth?: number }> = ({
  drift = 0,
  warmth = 0.06,
}) => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin((frame + drift) / 140) * 14;
  const y = 38 + Math.cos((frame + drift) / 170) * 10;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${x}% ${y}%, rgba(185,169,138,${warmth}) 0%, rgba(185,169,138,0) 46%), linear-gradient(180deg, ${brand.colors.charcoal} 0%, ${brand.colors.black} 100%)`,
      }}
    />
  );
};

/** A soft diagonal band of light that crosses the frame once. */
export const LightSweep: React.FC<{
  at: number;
  dur?: number;
  opacity?: number;
  width?: number;
}> = ({ at, dur = 55, opacity = 0.16, width = 34 }) => {
  const frame = useCurrentFrame();
  const t = prog(frame, at, dur, easeInOut);
  if (t <= 0 || t >= 1) return null;
  const left = -width + t * (100 + width * 2);
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "-20%",
          height: "140%",
          width: `${width}%`,
          left: `${left}%`,
          transform: "skewX(-16deg)",
          background: `linear-gradient(90deg, rgba(241,234,217,0), rgba(241,234,217,${opacity}), rgba(241,234,217,0))`,
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};
