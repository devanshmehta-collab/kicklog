import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { assetSlots, brand, copy, sceneFrames } from "../config";
import { Backdrop, LightSweep } from "../components/Atmosphere";
import { ProductImage } from "../components/ProductImage";
import { Hairline, RevealLine, Wordmark } from "../components/Type";
import { SceneFrame } from "../components/SceneFrame";
import { easeInOut, prog, useLayout, win } from "../lib";

const BG = [1, 2, 4].map((i) => assetSlots.products[i]); // bag, watch, limited
const BG_LEN = 80;

/** SCENE 3 — INTRODUCING HYPED STASH: understated, confident. */
export const Scene3Intro: React.FC = () => {
  const L = useLayout();
  const frame = useCurrentFrame();
  const dur = sceneFrames.intro;
  const reveal = prog(frame, 26, 44, easeInOut);
  const stacked = !L.landscape;
  const wm = L.pick(176, 150);

  return (
    <SceneFrame dur={dur} fadeIn={12} push={0.025}>
      <Backdrop warmth={0.05} />

      {/* curated product imagery drifting behind the type */}
      {BG.map((b, i) => (
        <Sequence key={b.slot} from={i * 50} durationInFrames={BG_LEN + 10} layout="none">
          <BgPlate slot={b.slot} label={b.label} category={b.category} len={BG_LEN + 10} last={i === BG.length - 1} />
        </Sequence>
      ))}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(7,7,7,0.86) 0%, rgba(7,7,7,0.55) 42%, rgba(7,7,7,0.25) 100%)",
        }}
      />

      <LightSweep at={58} dur={60} opacity={0.14} />

      <div
        style={{
          position: "absolute",
          left: 0,
          width: L.width,
          top: L.pick(L.safeTop, 0),
          height: L.pick(L.height - L.safeTop - L.safeBottom, L.height),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: L.pick(46, 40),
        }}
      >
        <RevealLine
          text={copy.intro.meet.toUpperCase()}
          at={8}
          size={L.pick(30, 28)}
          font="ui"
          weight={500}
          spacing="0.6em"
          color={brand.colors.metal}
          align="center"
          dur={26}
          style={{ paddingLeft: "0.6em" }}
        />
        <Wordmark size={wm} stacked={stacked} reveal={reveal} />
        <Hairline at={62} width={L.pick(260, 320)} dur={30} />
        <div style={{ width: L.pick(780, 900) }}>
          <RevealLine
            text={copy.intro.sub}
            at={80}
            size={L.pick(54, 54)}
            italic
            weight={300}
            align="center"
            dur={34}
            color={brand.colors.ivory}
          />
        </div>
      </div>
    </SceneFrame>
  );
};

const BgPlate: React.FC<{
  slot: string;
  label: string;
  category: string;
  len: number;
  last: boolean;
}> = ({ slot, label, category, len, last }) => {
  const f = useCurrentFrame();
  const o = win(f, 0, 24, last ? undefined : len - 24, 24) * 0.5;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <ProductImage
        slot={slot}
        label={label}
        category={category}
        dur={len}
        mode="ambient"
        zoom={[1.04, 1.16]}
        radius={0}
        style={{ position: "absolute", inset: 0 }}
      />
    </AbsoluteFill>
  );
};
