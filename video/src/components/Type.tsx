import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { brand } from "../config";
import { easeInOut, prog, resolveAsset } from "../lib";

type RevealProps = {
  text: string;
  /** Local frame at which the line rises into view. */
  at: number;
  /** Local frame at which it lifts away (optional). */
  outAt?: number;
  size: number;
  font?: "display" | "ui";
  weight?: number;
  italic?: boolean;
  color?: string;
  align?: "left" | "center" | "right";
  spacing?: string;
  lineHeight?: number;
  upper?: boolean;
  dur?: number;
  dim?: number;
  style?: React.CSSProperties;
};

/** Masked typography reveal: text rises out from behind a clipping edge. */
export const RevealLine: React.FC<RevealProps> = ({
  text,
  at,
  outAt,
  size,
  font = "display",
  weight = 400,
  italic = false,
  color = brand.colors.ivory,
  align = "left",
  spacing = "0",
  lineHeight = 1.06,
  upper = false,
  dur = 28,
  dim = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const inP = prog(frame, at, dur);
  const outP = outAt === undefined ? 0 : prog(frame, outAt, 16, easeInOut);
  const pad = Math.round(size * 0.16);
  return (
    <div
      style={{
        overflow: "hidden",
        padding: `${pad}px ${pad}px`,
        margin: `${-pad}px ${-pad}px`,
        textAlign: align,
      }}
    >
      <div
        style={{
          fontFamily: font === "display" ? brand.fonts.display : brand.fonts.ui,
          fontWeight: weight,
          fontStyle: italic ? "italic" : "normal",
          fontSize: size,
          lineHeight,
          letterSpacing: spacing,
          textTransform: upper ? "uppercase" : "none",
          color,
          opacity: inP * (1 - outP) * dim,
          transform: `translateY(${(1 - inP) * 108 - outP * 60}%)`,
          whiteSpace: "pre-line",
          textWrap: "balance",
          ...style,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Hairline that draws itself in. */
export const Hairline: React.FC<{
  at: number;
  width: number;
  dur?: number;
  style?: React.CSSProperties;
}> = ({ at, width, dur = 30, style }) => {
  const frame = useCurrentFrame();
  const t = prog(frame, at, dur);
  return (
    <div
      style={{
        height: 1,
        width: width * t,
        background: `linear-gradient(90deg, ${brand.colors.metal}, rgba(185,169,138,0.15))`,
        ...style,
      }}
    />
  );
};

/** The HYPED STASH wordmark: supplied logo if present, else set type. */
export const Wordmark: React.FC<{
  size: number;
  stacked?: boolean;
  /** 0→1 mask reveal (left to right). */
  reveal?: number;
  opacity?: number;
  /** Logo height in px when a logo file is supplied. */
  logoHeight?: number;
}> = ({ size, stacked = false, reveal = 1, opacity = 1, logoHeight }) => {
  const logo = resolveAsset("brand/logo");
  const clip = `inset(-10% ${(1 - reveal) * 100}% -10% 0)`;
  if (logo && logo.kind === "image") {
    return (
      <div style={{ clipPath: clip, opacity }}>
        <Img
          src={logo.src}
          style={{ height: logoHeight ?? size * (stacked ? 2.2 : 1.1), width: "auto", display: "block" }}
        />
      </div>
    );
  }
  const parts = stacked ? ["HYPED", "STASH"] : ["HYPED STASH"];
  return (
    <div style={{ clipPath: clip, opacity, textAlign: "center" }}>
      {parts.map((p) => (
        <div
          key={p}
          style={{
            fontFamily: brand.fonts.display,
            fontWeight: 400,
            fontSize: size,
            lineHeight: 1.02,
            letterSpacing: stacked ? "0.22em" : brand.wordmarkLetterSpacing,
            paddingLeft: stacked ? "0.22em" : brand.wordmarkLetterSpacing,
            color: brand.colors.ivory,
            whiteSpace: "nowrap",
          }}
        >
          {p}
        </div>
      ))}
    </div>
  );
};
