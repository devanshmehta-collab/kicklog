import React from "react";
import { Img, OffthreadVideo, useCurrentFrame } from "remotion";
import { brand } from "../config";
import { resolveAsset } from "../lib";

type Props = {
  slot: string;
  label: string;
  category: string;
  /** Frames over which the slow camera zoom plays. */
  dur: number;
  zoom?: [number, number];
  /** "card": product kept whole (contain) over a blurred copy of itself.
   *  "ambient": dim, blurred, full-bleed atmosphere. */
  mode?: "card" | "ambient";
  radius?: number;
  style?: React.CSSProperties;
};

/**
 * Shows the supplied photo for `slot` without stretching or awkward cropping,
 * or a clearly labelled placeholder when no file has been supplied.
 */
export const ProductImage: React.FC<Props> = ({
  slot,
  label,
  category,
  dur,
  zoom = [1.0, 1.08],
  mode = "card",
  radius = 6,
  style,
}) => {
  const frame = useCurrentFrame();
  const asset = resolveAsset(slot);
  const t = Math.min(1, Math.max(0, frame / Math.max(1, dur)));
  const scale = zoom[0] + (zoom[1] - zoom[0]) * t;
  const ambient = mode === "ambient";

  const base: React.CSSProperties = {
    position: "relative",
    overflow: "hidden",
    borderRadius: radius,
    background: brand.colors.graphite,
    ...style,
  };

  if (asset?.kind === "video") {
    return (
      <div style={base}>
        <OffthreadVideo
          src={asset.src}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: ambient ? "blur(6px) brightness(0.6)" : undefined,
          }}
        />
      </div>
    );
  }

  if (asset) {
    return (
      <div style={base}>
        {!ambient && (
          <Img
            src={asset.src}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "blur(28px) brightness(0.55)",
              transform: "scale(1.25)",
            }}
          />
        )}
        <Img
          src={asset.src}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: ambient ? "cover" : "contain",
            transform: `scale(${scale})`,
            filter: ambient ? "blur(5px) brightness(0.7)" : undefined,
          }}
        />
      </div>
    );
  }

  /* ---- placeholder ---- */
  return (
    <div
      style={{
        ...base,
        background: `radial-gradient(ellipse at 50% 35%, #2a2926 0%, ${brand.colors.graphite} 55%, #0e0e0d 100%)`,
        border: `1px solid ${brand.colors.ivoryFaint}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: brand.fonts.display,
            fontWeight: 300,
            fontSize: ambient ? 90 : typeof style?.width === "number" && style.width < 420 ? 44 : 78,
            letterSpacing: "0.12em",
            color: "transparent",
            WebkitTextStroke: `1px rgba(241,234,217,${ambient ? 0.07 : 0.3})`,
            transform: "rotate(-90deg)",
            whiteSpace: "nowrap",
          }}
        >
          {category}
        </div>
      </div>
      {!ambient && (
        <div
          style={{
            position: "absolute",
            left: 18,
            bottom: 16,
            right: 18,
            fontFamily: "ui-monospace, Menlo, Consolas, monospace",
            fontSize: 15,
            letterSpacing: "0.08em",
            color: brand.colors.ivoryDim,
            textTransform: "uppercase",
          }}
        >
          Placeholder · {label}
          <br />
          <span style={{ opacity: 0.6 }}>add assets/{slot}.jpg</span>
        </div>
      )}
    </div>
  );
};
