import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { brand, copy, sceneFrames } from "../config";
import { Backdrop, LightSweep } from "../components/Atmosphere";
import { RevealLine } from "../components/Type";
import { SceneFrame } from "../components/SceneFrame";
import { easeOut, prog, useLayout, win } from "../lib";

const STEP = 82; // 2.75s per step; 4 steps ≈ 11s
const J = copy.journey;

const mono: React.CSSProperties = { fontFamily: brand.fonts.ui };

/** SCENE 4 — HOW WE SERVE YOU: an illustrative concierge interface. */
export const Scene4Journey: React.FC = () => {
  const L = useLayout();
  const frame = useCurrentFrame();
  const dur = sceneFrames.journey;
  const stageW = L.pick(900, 800);
  const stageH = L.pick(660, 700);
  const stageLeft = L.pick(L.padX, L.width - L.padX - stageW);
  const stageTop = L.pick(380, (L.height - stageH) / 2);
  const capW = L.pick(900, 780);
  const active = Math.min(3, Math.floor(frame / STEP));

  return (
    <SceneFrame dur={dur} fadeIn={10} push={0.012}>
      <Backdrop warmth={0.05} drift={80} />
      <LightSweep at={2} dur={50} opacity={0.1} />

      {/* progress ticks */}
      <div
        style={{
          position: "absolute",
          left: stageLeft,
          top: stageTop - 56,
          display: "flex",
          gap: 12,
          alignItems: "center",
          opacity: prog(frame, 0, 20),
        }}
      >
        {[0, 1, 2, 3].map((i) => {
          const fill = prog(frame, i * STEP, STEP, (t) => t);
          return (
            <div key={i} style={{ width: 64, height: 3, background: brand.colors.ivoryFaint, borderRadius: 2, overflow: "hidden" }}>
              <div style={{ width: `${(i < active ? 1 : fill) * 100}%`, height: "100%", background: brand.colors.ivory }} />
            </div>
          );
        })}
        <div style={{ ...mono, fontSize: 18, letterSpacing: "0.28em", color: brand.colors.ivoryDim, marginLeft: 12 }}>
          0{active + 1} / 04
        </div>
      </div>

      {/* stage */}
      <div
        style={{
          position: "absolute",
          left: stageLeft,
          top: stageTop,
          width: stageW,
          height: stageH,
          borderRadius: 40,
          border: `1px solid ${brand.colors.ivoryFaint}`,
          background: "linear-gradient(165deg, rgba(255,255,255,0.065), rgba(255,255,255,0.015) 60%)",
          overflow: "hidden",
          opacity: prog(frame, 0, 24),
          transform: `translateY(${(1 - prog(frame, 0, 30)) * 30}px)`,
        }}
      >
        <StageHeader w={stageW} />
        {[Request, Search, Quote, Track].map((Step, i) => (
          <Sequence key={i} from={i * STEP} durationInFrames={STEP + (i < 3 ? 8 : 20)} layout="none">
            <StepShell last={i === 3} len={STEP + (i < 3 ? 8 : 20)}>
              <Step w={stageW} h={stageH} />
            </StepShell>
          </Sequence>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: stageLeft,
          top: stageTop + stageH + 26,
          ...mono,
          fontSize: 16,
          letterSpacing: "0.3em",
          color: "rgba(241,234,217,0.4)",
          textTransform: "uppercase",
          opacity: prog(frame, 10, 24),
        }}
      >
        {J.illustrativeLabel}
      </div>

      {/* captions */}
      <div
        style={{
          position: "absolute",
          left: L.pick(L.padX, L.padX),
          top: L.pick(stageTop + stageH + 110, 0),
          width: capW,
          height: L.pick(330, L.height),
          display: "flex",
          alignItems: L.pick("flex-start", "center"),
        }}
      >
        <div style={{ position: "relative", width: capW, height: L.pick(260, 300) }}>
          {J.steps.map((s, i) => (
            <Sequence key={s} from={i * STEP} durationInFrames={STEP + 20} layout="none">
              <div style={{ position: "absolute", left: 0, top: L.pick(0, 20), width: capW }}>
                <RevealLine
                  text={s}
                  at={4}
                  outAt={i === 3 ? undefined : STEP - 6}
                  size={L.pick(88, 96)}
                  italic={i === 3}
                  align={L.pick("center", "left")}
                  dur={26}
                />
              </div>
            </Sequence>
          ))}
        </div>
      </div>
    </SceneFrame>
  );
};

const StageHeader: React.FC<{ w: number }> = ({ w }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: w,
      height: 92,
      padding: "0 40px",
      display: "flex",
      alignItems: "center",
      gap: 16,
      borderBottom: `1px solid ${brand.colors.ivoryFaint}`,
      ...mono,
    }}
  >
    <div
      style={{
        width: 34,
        height: 34,
        borderRadius: 17,
        border: `1px solid ${brand.colors.metal}`,
        color: brand.colors.ivory,
        fontFamily: brand.fonts.display,
        fontSize: 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      H
    </div>
    <div style={{ fontSize: 20, letterSpacing: "0.22em", color: brand.colors.ivoryDim }}>
      {J.inboxName.toUpperCase()} · CONCIERGE
    </div>
  </div>
);

const StepShell: React.FC<{ len: number; last: boolean; children: React.ReactNode }> = ({
  len,
  last,
  children,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 92,
        right: 0,
        bottom: 0,
        opacity: win(f, 0, 8, last ? undefined : len - 8, 8),
      }}
    >
      {children}
    </div>
  );
};

type StepProps = { w: number; h: number };

/* 1 — the customer sends a request */
const Request: React.FC<StepProps> = ({ w }) => {
  const f = useCurrentFrame();
  const text = J.requestPrompt;
  const n = Math.floor(prog(f, 10, 42, (t) => t) * text.length);
  const bubble = prog(f, 4, 14);
  const sent = prog(f, 56, 10);
  const reply = prog(f, 66, 12);
  return (
    <div style={{ position: "absolute", inset: 0, padding: "56px 44px" }}>
      <div
        style={{
          marginLeft: "auto",
          maxWidth: w * 0.74,
          padding: "30px 38px",
          borderRadius: "34px 34px 8px 34px",
          background: brand.colors.ivory,
          color: brand.colors.black,
          ...mono,
          fontSize: 36,
          lineHeight: 1.35,
          fontWeight: 500,
          opacity: bubble,
          transform: `translateY(${(1 - bubble) * 24}px)`,
        }}
      >
        {text.slice(0, n)}
        <span style={{ opacity: 0 }}>{text.slice(n)}</span>
      </div>
      <div
        style={{
          marginTop: 16,
          textAlign: "right",
          ...mono,
          fontSize: 20,
          letterSpacing: "0.2em",
          color: brand.colors.ivoryDim,
          opacity: sent,
        }}
      >
        SENT ✓
      </div>
      <div
        style={{
          marginTop: 44,
          maxWidth: w * 0.6,
          padding: "26px 34px",
          borderRadius: "8px 30px 30px 30px",
          border: `1px solid ${brand.colors.ivoryFaint}`,
          background: "rgba(255,255,255,0.05)",
          color: brand.colors.ivory,
          ...mono,
          fontSize: 32,
          opacity: reply,
          transform: `translateY(${(1 - reply) * 20}px)`,
        }}
      >
        {J.replyText}
      </div>
    </div>
  );
};

/* 2 — Hyped Stash searches its global sourcing network */
const Search: React.FC<StepProps> = ({ w, h }) => {
  const f = useCurrentFrame();
  const cx = w / 2;
  const cy = (h - 92) / 2 - 20;
  const nodes = [
    [-290, -150],
    [-120, -230],
    [210, -190],
    [310, 20],
    [190, 190],
    [-170, 175],
    [-320, 40],
  ];
  const found = 3;
  const foundP = prog(f, 54, 14);
  const dots = ".".repeat(1 + (Math.floor(f / 8) % 3));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={w} height={h - 92} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((r) => {
          const t = ((f + r * 24) % 72) / 72;
          return (
            <circle key={r} cx={cx} cy={cy} r={50 + t * 300} fill="none" stroke={brand.colors.metal} strokeWidth={1.2} opacity={(1 - t) * 0.35} />
          );
        })}
        {nodes.map(([dx, dy], i) => {
          const start = 6 + i * 6;
          const t = prog(f, start, 16);
          const isFound = i === found;
          return (
            <g key={i}>
              <line
                x1={cx}
                y1={cy}
                x2={cx + dx * t}
                y2={cy + dy * t}
                stroke={isFound && foundP > 0 ? brand.colors.ivory : brand.colors.ivoryFaint}
                strokeWidth={isFound && foundP > 0 ? 2 : 1.2}
              />
              <circle
                cx={cx + dx}
                cy={cy + dy}
                r={(isFound ? 9 + foundP * 6 : 8) * t}
                fill={isFound && foundP > 0 ? brand.colors.ivory : brand.colors.metal}
                opacity={isFound ? 1 : 0.6 + Math.sin((f + i * 9) / 7) * 0.25}
              />
              {isFound && foundP > 0 && (
                <circle cx={cx + dx} cy={cy + dy} r={14 + foundP * 18} fill="none" stroke={brand.colors.ivory} strokeWidth={1.5} opacity={1 - foundP * 0.5} />
              )}
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={46} fill={brand.colors.black} stroke={brand.colors.metal} strokeWidth={1.5} />
        <text x={cx} y={cy + 13} textAnchor="middle" fontFamily={brand.fonts.display} fontSize={40} fill={brand.colors.ivory}>
          H
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 38,
          textAlign: "center",
          ...mono,
          fontSize: 22,
          letterSpacing: "0.26em",
          textTransform: "uppercase",
          color: brand.colors.ivoryDim,
        }}
      >
        {J.searchLabel}
        <span style={{ display: "inline-block", width: 40, textAlign: "left" }}>{dots}</span>
      </div>
    </div>
  );
};

/* 3 — a personalised quote arrives */
const Quote: React.FC<StepProps> = ({ w }) => {
  const f = useCurrentFrame();
  const card = prog(f, 2, 20);
  const btn = prog(f, 58, 12);
  const rowW = [220, 170];
  return (
    <div style={{ position: "absolute", inset: 0, padding: "48px 48px" }}>
      <div
        style={{
          borderRadius: 28,
          border: `1px solid ${brand.colors.ivoryFaint}`,
          background: "rgba(7,7,7,0.55)",
          padding: "40px 44px",
          opacity: card,
          transform: `translateY(${(1 - card) * 40}px)`,
        }}
      >
        <div style={{ ...mono, fontSize: 20, letterSpacing: "0.3em", color: brand.colors.metal, textTransform: "uppercase", marginBottom: 34 }}>
          {J.quoteTitle}
        </div>
        {J.quoteRows.map((label, i) => {
          const t = prog(f, 10 + i * 10, 16);
          const last = i === J.quoteRows.length - 1;
          const shimmer = ((f * 5 + i * 60) % 260) - 60;
          return (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "26px 0",
                borderTop: i === 0 ? "none" : `1px solid ${brand.colors.ivoryFaint}`,
                opacity: t,
                transform: `translateX(${(1 - t) * -20}px)`,
              }}
            >
              <div style={{ ...mono, fontSize: 30, color: brand.colors.ivoryDim }}>{label}</div>
              {last ? (
                <div style={{ fontFamily: brand.fonts.display, fontStyle: "italic", fontSize: 48, color: brand.colors.ivory }}>
                  {J.quoteValue}
                </div>
              ) : (
                <div style={{ position: "relative", width: rowW[i], height: 18, borderRadius: 9, background: brand.colors.ivoryFaint, overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, bottom: 0, left: shimmer, width: 60, background: "linear-gradient(90deg, transparent, rgba(241,234,217,0.25), transparent)" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 36,
          width: w - 96,
          height: 74,
          borderRadius: 37,
          border: `1px solid ${brand.colors.ivory}`,
          background: `rgba(241,234,217,${0.04 + btn * 0.92})`,
          color: btn > 0.6 ? brand.colors.black : brand.colors.ivory,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...mono,
          fontSize: 24,
          fontWeight: 600,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          opacity: prog(f, 44, 14),
        }}
      >
        {J.quoteCta}
      </div>
    </div>
  );
};

/* 4 — sourced, handled, delivered */
const Track: React.FC<StepProps> = () => {
  const f = useCurrentFrame();
  const items = J.trackSteps;
  const gap = 118;
  return (
    <div style={{ position: "absolute", left: 90, top: 56, right: 60 }}>
      {items.map((label, i) => {
        const t = prog(f, 4 + i * 15, 14);
        const isLast = i === items.length - 1;
        const lineT = prog(f, 12 + i * 15, 14);
        return (
          <div key={label} style={{ position: "relative", height: gap, display: "flex", alignItems: "flex-start", gap: 34 }}>
            {!isLast && (
              <div style={{ position: "absolute", left: 24, top: 56, width: 2, height: (gap - 62) * lineT, background: brand.colors.metal }} />
            )}
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                border: `2px solid ${t > 0.5 ? brand.colors.ivory : brand.colors.ivoryFaint}`,
                background: t > 0.5 ? brand.colors.ivory : "transparent",
                color: brand.colors.black,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 700,
                transform: `scale(${0.7 + t * 0.3})`,
                transition: "none",
              }}
            >
              {t > 0.5 ? "✓" : ""}
            </div>
            <div
              style={{
                paddingTop: 4,
                ...mono,
                fontSize: isLast ? 46 : 36,
                fontWeight: isLast ? 500 : 400,
                color: t > 0.2 ? brand.colors.ivory : brand.colors.ivoryFaint,
                opacity: 0.45 + t * 0.55,
                transform: `translateX(${(1 - easeOut(t)) * 18}px)`,
              }}
            >
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

