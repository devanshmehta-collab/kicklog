import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { assetSlots, brand, copy, sceneFrames } from "../config";
import { Backdrop, LightSweep } from "../components/Atmosphere";
import { ProductImage } from "../components/ProductImage";
import { Hairline, RevealLine } from "../components/Type";
import { SceneFrame } from "../components/SceneFrame";
import { easeInOut, prog, useLayout, win } from "../lib";

const BEAT = 45; // 1.5s per frustration
const VIS_W = 760;
const VIS_H = 420;

const BeatFade: React.FC<{ len: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  len,
  children,
  style,
}) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: win(f, 0, 8, len - 9, 8), ...style }}>{children}</div>;
};

/** SCENE 2 — THE PROBLEM: fast, sharp, relatable. */
export const Scene2Problem: React.FC = () => {
  const L = useLayout();
  const dur = sceneFrames.problem;
  const qs = [copy.problem.q1, copy.problem.q2, copy.problem.q3];
  const visuals = [<SoldOut key="a" />, <Route key="b" />, <Prices key="c" />];

  const qSize = L.pick(124, 120);
  const textLeft = L.padX;
  const textW = L.pick(900, 800);
  const visLeft = L.pick((L.width - VIS_W) / 2, L.width - L.padX - VIS_W);
  const visTop = L.pick(1010, (L.height - VIS_H) / 2);

  return (
    <SceneFrame dur={dur} fadeIn={6}>
      <Backdrop warmth={0.03} />

      {qs.map((q, i) => (
        <Sequence key={q} from={i * BEAT} durationInFrames={BEAT} layout="none">
          <LightSweep at={0} dur={26} opacity={0.1} width={22} />
          <div
            style={{
              position: "absolute",
              left: textLeft,
              top: L.pick(440, 0),
              width: textW,
              height: L.pick(500, L.height),
              display: "flex",
              alignItems: L.pick("flex-end", "center"),
            }}
          >
            <RevealLine
              text={q}
              at={0}
              outAt={BEAT - 12}
              size={qSize}
              align={L.pick("center", "left")}
              dur={20}
              style={{ width: textW }}
            />
          </div>
          <BeatFade
            len={BEAT}
            style={{ position: "absolute", left: visLeft, top: visTop, width: VIS_W, height: VIS_H }}
          >
            {visuals[i]}
          </BeatFade>
        </Sequence>
      ))}

      {/* transition line */}
      <Sequence from={BEAT * 3} layout="none">
        <CenterCloser />
      </Sequence>
    </SceneFrame>
  );
};

const CenterCloser: React.FC = () => {
  const L = useLayout();
  const size = L.pick(112, 128);
  return (
    <div
      style={{
        position: "absolute",
        left: L.padX,
        width: L.width - L.padX * 2,
        top: L.pick(L.safeTop, 0),
        height: L.pick(L.height - L.safeTop - L.safeBottom, L.height),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 40,
      }}
    >
      <RevealLine
        text={copy.problem.closer}
        at={2}
        size={size}
        italic
        align="center"
        dur={30}
        style={{ width: L.width - L.padX * 2 }}
      />
      <Hairline at={16} width={220} dur={26} />
    </div>
  );
};

/* ----- visuals (all abstract / illustrative, no claims) ----- */

const chipStyle: React.CSSProperties = {
  width: 96,
  height: 64,
  border: `1px solid ${brand.colors.ivoryFaint}`,
  borderRadius: 10,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: brand.fonts.ui,
  fontSize: 26,
  fontWeight: 500,
  color: brand.colors.ivoryDim,
  position: "relative",
};

const SoldOut: React.FC = () => {
  const f = useCurrentFrame();
  const slot = assetSlots.products[0];
  const tag = prog(f, 8, 14);
  return (
    <div style={{ position: "relative", width: VIS_W, height: VIS_H }}>
      <ProductImage
        slot={slot.slot}
        label={slot.label}
        category={slot.category}
        dur={BEAT}
        style={{ position: "absolute", left: 40, top: 20, width: 300, height: 380, filter: "grayscale(1) brightness(0.8)" }}
      />
      <div
        style={{
          position: "absolute",
          left: 20,
          top: 170,
          padding: "14px 26px",
          border: `2px solid ${brand.colors.ivory}`,
          background: "rgba(7,7,7,0.82)",
          color: brand.colors.ivory,
          fontFamily: brand.fonts.ui,
          fontWeight: 600,
          fontSize: 28,
          letterSpacing: "0.32em",
          transform: `rotate(-8deg) scale(${1.25 - tag * 0.25})`,
          opacity: tag,
        }}
      >
        {copy.problem.soldOutTag}
      </div>
      <div style={{ position: "absolute", left: 390, top: 70, width: 340 }}>
        <div
          style={{
            fontFamily: brand.fonts.ui,
            fontSize: 17,
            letterSpacing: "0.3em",
            color: brand.colors.ivoryDim,
            marginBottom: 22,
          }}
        >
          SIZE
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, width: 340 }}>
          {["7", "8", "9", "10", "11", "12"].map((s, i) => {
            const t = prog(f, 4 + i * 3, 12);
            const strike = prog(f, 14 + i * 2, 10);
            return (
              <div key={s} style={{ ...chipStyle, opacity: t }}>
                {s}
                <div
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    height: 2,
                    width: `${strike * 76}px`,
                    background: brand.colors.ivoryDim,
                    transform: "rotate(-14deg)",
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Route: React.FC = () => {
  const f = useCurrentFrame();
  const P0 = [70, 330];
  const P1 = [300, 40];
  const P2 = [660, 150];
  const drawn = prog(f, 3, 28, easeInOut) * 0.84;
  const at = (t: number) => ({
    x: (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t ** 2 * P2[0],
    y: (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t ** 2 * P2[1],
  });
  const pts = Array.from({ length: Math.floor(drawn * 60) }, (_, i) => at(i / 60));
  const head = at(drawn);
  const pulse = 1 + Math.sin(f / 3) * 0.06;
  const cross = prog(f, 30, 10);
  return (
    <svg width={VIS_W} height={VIS_H} viewBox={`0 0 ${VIS_W} ${VIS_H}`}>
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={2.4} fill={brand.colors.metal} opacity={0.35 + (i / 60) * 0.65} />
      ))}
      <circle cx={P0[0]} cy={P0[1]} r={7} fill={brand.colors.ivory} />
      <circle cx={head.x} cy={head.y} r={6} fill={brand.colors.ivory} />
      {/* destination: reachable only on paper */}
      <circle
        cx={P2[0]}
        cy={P2[1]}
        r={34 * pulse}
        fill="none"
        stroke={brand.colors.ivoryDim}
        strokeWidth={1.5}
        strokeDasharray="5 7"
      />
      <text
        x={P2[0]}
        y={P2[1] + 8}
        textAnchor="middle"
        fontFamily={brand.fonts.ui}
        fontSize={22}
        fontWeight={600}
        letterSpacing="0.15em"
        fill={brand.colors.ivoryDim}
      >
        IN
      </text>
      <g opacity={cross} stroke={brand.colors.ivory} strokeWidth={2.5} strokeLinecap="round">
        <line x1={P2[0] - 52} y1={P2[1] - 52} x2={P2[0] - 36} y2={P2[1] - 36} />
        <line x1={P2[0] - 36} y1={P2[1] - 52} x2={P2[0] - 52} y2={P2[1] - 36} />
      </g>
      <text
        x={P0[0]}
        y={P0[1] + 50}
        fontFamily={brand.fonts.ui}
        fontSize={18}
        fontWeight={500}
        letterSpacing="0.28em"
        fill={brand.colors.ivoryDim}
      >
        {copy.problem.internationalTag}
      </text>
    </svg>
  );
};

const PriceTag: React.FC<{ label: string; value: string; left: number; delay: number; tilt: number }> = ({
  label,
  value,
  left,
  delay,
  tilt,
}) => {
  const f = useCurrentFrame();
  const t = prog(f, delay, 18);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 110,
        width: 270,
        height: 170,
        borderRadius: 18,
        border: `1px solid ${brand.colors.ivoryFaint}`,
        background: "linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.015))",
        transform: `translateY(${(1 - t) * 30}px) rotate(${tilt}deg)`,
        opacity: t,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div style={{ fontFamily: brand.fonts.ui, fontSize: 17, letterSpacing: "0.3em", color: brand.colors.ivoryDim }}>
        {label}
      </div>
      <div style={{ fontFamily: brand.fonts.display, fontSize: 64, color: brand.colors.ivory, letterSpacing: "0.06em" }}>
        {value}
      </div>
    </div>
  );
};

const Prices: React.FC = () => {
  const f = useCurrentFrame();
  const neq = prog(f, 20, 14);
  return (
    <div style={{ position: "relative", width: VIS_W, height: VIS_H }}>
      <PriceTag label="MARKET A" value="₹ — — —" left={40} delay={2} tilt={-3} />
      <PriceTag label="MARKET B" value="$ — — —" left={450} delay={8} tilt={3} />
      <div
        style={{
          position: "absolute",
          left: VIS_W / 2 - 40,
          top: 128,
          width: 80,
          textAlign: "center",
          fontFamily: brand.fonts.display,
          fontSize: 110,
          lineHeight: 1,
          color: brand.colors.metal,
          opacity: neq,
          transform: `scale(${0.6 + neq * 0.4})`,
        }}
      >
        ≠
      </div>
    </div>
  );
};
