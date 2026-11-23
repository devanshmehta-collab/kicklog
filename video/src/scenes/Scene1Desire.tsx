import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { assetSlots, brand, copy, sceneFrames } from "../config";
import { Backdrop, LightSweep } from "../components/Atmosphere";
import { ProductImage } from "../components/ProductImage";
import { RevealLine } from "../components/Type";
import { SceneFrame } from "../components/SceneFrame";
import { easeInOut, prog, useLayout } from "../lib";

const CUT = 42; // frames per product in the montage
const OVERLAP = 12;

/** SCENE 1 — THE DESIRE: a slow editorial montage, desire before brand. */
export const Scene1Desire: React.FC = () => {
  const L = useLayout();
  const frame = useCurrentFrame();
  const dur = sceneFrames.desire;
  const items = assetSlots.products.slice(0, 4);

  const cardW = L.pick(720, 640);
  const cardH = L.pick(900, 800);
  const cardLeft = L.pick((L.width - cardW) / 2, L.width - L.padX - cardW);
  const cardTop = L.pick(250, (L.height - cardH) / 2);
  const drift = (frame / dur - 0.5) * -28;

  const textW = L.pick(900, 840);
  const size = L.pick(94, 112);

  return (
    <SceneFrame dur={dur} fadeIn={6} push={0.03}>
      <Backdrop />
      <LightSweep at={4} dur={60} opacity={0.12} />

      {/* editorial frame lines */}
      <div
        style={{
          position: "absolute",
          left: cardLeft - 18,
          top: cardTop - 18 + drift * 0.4,
          width: cardW + 36,
          height: cardH + 36,
          border: `1px solid ${brand.colors.ivoryFaint}`,
          opacity: prog(frame, 0, 24),
        }}
      />

      {/* montage */}
      <div
        style={{
          position: "absolute",
          left: cardLeft,
          top: cardTop + drift,
          width: cardW,
          height: cardH,
        }}
      >
        {items.map((it, i) => {
          const from = i * CUT;
          const len = i === items.length - 1 ? dur - from : CUT + OVERLAP;
          return (
            <Sequence key={it.slot} from={from} durationInFrames={len} layout="none">
              <Cell first={i === 0}>
                <ProductImage
                  slot={it.slot}
                  label={it.label}
                  category={it.category}
                  dur={len}
                  zoom={[1.0, 1.1]}
                  style={{ width: cardW, height: cardH }}
                />
              </Cell>
            </Sequence>
          );
        })}
      </div>

      {/* copy */}
      <div
        style={{
          position: "absolute",
          left: L.pick(L.padX, L.padX),
          top: L.pick(1230, 300),
          width: textW,
          height: L.pick(300, 480),
        }}
      >
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: L.pick("flex-start", "center") }}>
          <RevealLine
            text={copy.desire.line1}
            at={12}
            outAt={84}
            size={size}
            align={L.pick("center", "left")}
            dur={34}
            style={{ width: textW }}
          />
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: L.pick("flex-start", "center") }}>
          <RevealLine
            text={copy.desire.line2}
            at={104}
            size={size}
            italic
            align={L.pick("center", "left")}
            dur={34}
            style={{ width: textW }}
          />
        </div>
      </div>
    </SceneFrame>
  );
};

const Cell: React.FC<{ first: boolean; children: React.ReactNode }> = ({
  first,
  children,
}) => {
  const f = useCurrentFrame();
  const o = first ? 1 : prog(f, 0, OVERLAP, easeInOut);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
