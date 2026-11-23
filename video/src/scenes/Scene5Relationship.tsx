import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { assetSlots, brand, copy, sceneFrames } from "../config";
import { Backdrop, LightSweep } from "../components/Atmosphere";
import { ProductImage } from "../components/ProductImage";
import { RevealLine } from "../components/Type";
import { SceneFrame } from "../components/SceneFrame";
import { easeInOut, prog, useLayout } from "../lib";

const R = copy.relationship;
const COLS = [
  { slots: [0, 3, 5, 1], speed: 0.55, offset: 0 },
  { slots: [2, 4, 1, 3], speed: 0.8, offset: -180 },
  { slots: [5, 1, 0, 4], speed: 0.45, offset: -60 },
];

/** SCENE 5 — THE RELATIONSHIP: from transaction to ongoing trust. */
export const Scene5Relationship: React.FC = () => {
  const L = useLayout();
  const frame = useCurrentFrame();
  const dur = sceneFrames.relationship;

  const cardW = L.pick(560, 520);
  const cardH = L.pick(700, 700);
  const cardLeft = L.pick((L.width - cardW) / 2, L.width - L.padX - cardW - 60);
  const cardTop = L.pick(300, (L.height - cardH) / 2);
  const textTop = L.pick(1090, 0);
  const textW = L.pick(900, 800);
  const lines = [R.l1, R.l2, R.l3];
  const at = [14, 78, 142];
  const size = L.pick(78, 88);

  return (
    <SceneFrame dur={dur} fadeIn={12} push={0.015}>
      <Backdrop warmth={0.045} drift={160} />

      {/* drifting wall of curated pieces */}
      <AbsoluteFill style={{ opacity: 0.34 * prog(frame, 0, 30), overflow: "hidden" }}>
        {COLS_RENDER(L, frame)}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: L.landscape
            ? "linear-gradient(90deg, rgba(7,7,7,0.95) 0%, rgba(7,7,7,0.75) 45%, rgba(7,7,7,0.45) 100%)"
            : "linear-gradient(180deg, rgba(7,7,7,0.35) 0%, rgba(7,7,7,0.55) 40%, rgba(7,7,7,0.96) 62%)",
        }}
      />
      <LightSweep at={20} dur={70} opacity={0.08} />

      {/* personal recommendation card */}
      <div
        style={{
          position: "absolute",
          left: cardLeft,
          top: cardTop + Math.sin(frame / 38) * 6,
          width: cardW,
          height: cardH,
          borderRadius: 30,
          border: `1px solid ${brand.colors.ivoryFaint}`,
          background: "linear-gradient(165deg, rgba(36,35,33,0.92), rgba(14,14,13,0.94))",
          padding: 22,
          opacity: prog(frame, 6, 26),
          transform: `translateY(${(1 - prog(frame, 6, 34)) * 40}px)`,
        }}
      >
        <ProductImage
          slot={assetSlots.products[4].slot}
          label={assetSlots.products[4].label}
          category={assetSlots.products[4].category}
          dur={dur}
          zoom={[1.0, 1.07]}
          radius={20}
          style={{ width: cardW - 44, height: cardH - 168 }}
        />
        <div style={{ padding: "26px 8px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: brand.fonts.ui, fontSize: 16, letterSpacing: "0.3em", color: brand.colors.metal }}>
              FOR YOU
            </div>
            <div style={{ fontFamily: brand.fonts.display, fontStyle: "italic", fontSize: 40, color: brand.colors.ivory, marginTop: 6 }}>
              {R.recommendation}
            </div>
          </div>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              border: `1px solid ${brand.colors.ivoryFaint}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: brand.colors.ivory,
              fontSize: 22,
            }}
          >
            ↗
          </div>
        </div>
      </div>

      {/* private community pills */}
      <div
        style={{
          position: "absolute",
          left: cardLeft - L.pick(10, 90),
          top: cardTop - L.pick(36, 44),
          display: "flex",
          flexDirection: "column",
          gap: 14,
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            fontFamily: brand.fonts.ui,
            fontSize: 16,
            letterSpacing: "0.3em",
            color: brand.colors.ivoryDim,
            textTransform: "uppercase",
            opacity: prog(frame, 20, 18),
            paddingLeft: 6,
          }}
        >
          {R.communityLabel}
        </div>
      </div>
      {R.communityPills.map((p, i) => {
        const t = prog(frame, 34 + i * 22, 20);
        const spots = L.landscape
          ? [
              { x: cardLeft - 150, y: cardTop + 110 },
              { x: cardLeft + cardW - 250, y: cardTop + 300 },
              { x: cardLeft - 110, y: cardTop + 430 },
            ]
          : [
              { x: cardLeft - 20, y: cardTop + 90 },
              { x: cardLeft + cardW - 330, y: cardTop + 310 },
              { x: cardLeft + 10, y: cardTop + 440 },
            ];
        return (
          <div
            key={p}
            style={{
              position: "absolute",
              left: spots[i].x,
              top: spots[i].y + Math.sin((frame + i * 20) / 30) * 5,
              padding: "16px 28px",
              borderRadius: 40,
              background: "rgba(241,234,217,0.94)",
              color: brand.colors.black,
              fontFamily: brand.fonts.ui,
              fontWeight: 500,
              fontSize: 26,
              opacity: t,
              transform: `translateY(${(1 - t) * 24}px) scale(${0.92 + t * 0.08})`,
              boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: 5, background: brand.colors.metal }} />
            {p}
          </div>
        );
      })}

      {/* copy — each line settles in, earlier lines recede */}
      <div
        style={{
          position: "absolute",
          left: L.padX,
          top: textTop,
          width: textW,
          height: L.pick(500, L.height),
          display: "flex",
          flexDirection: "column",
          justifyContent: L.pick("flex-start", "center"),
          gap: L.pick(22, 26),
        }}
      >
        {lines.map((t, i) => {
          const recede = i < 2 ? prog(frame, at[i + 1], 24, easeInOut) : 0;
          return (
            <RevealLine
              key={t}
              text={t}
              at={at[i]}
              size={i === 2 ? size + 10 : size}
              italic={i === 2}
              align={L.pick("center", "left")}
              dim={1 - recede * 0.62}
              dur={32}
              color={i === 2 ? brand.colors.ivory : brand.colors.ivory}
            />
          );
        })}
      </div>
    </SceneFrame>
  );
};

function COLS_RENDER(L: ReturnType<typeof useLayout>, frame: number) {
  const colW = L.pick(330, 360);
  const cardH = colW * 1.25;
  const gap = 26;
  const total = L.landscape ? 5 : 3;
  const startX = (L.width - total * colW - (total - 1) * gap) / 2;
  return Array.from({ length: total }, (_, c) => {
    const cfg = COLS[c % COLS.length];
    const y = cfg.offset - frame * cfg.speed * 2.2;
    return (
      <div key={c} style={{ position: "absolute", left: startX + c * (colW + gap), top: 0, width: colW }}>
        {[...cfg.slots, ...cfg.slots].map((s, i) => {
          const item = assetSlots.products[s];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: y + i * (cardH + gap) + L.height * 0.1,
                width: colW,
                height: cardH,
              }}
            >
              <ProductImage
                slot={item.slot}
                label={item.label}
                category={item.category}
                dur={sceneFrames.relationship}
                mode="ambient"
                zoom={[1, 1]}
                radius={14}
                style={{ width: colW, height: cardH }}
              />
            </div>
          );
        })}
      </div>
    );
  });
}
