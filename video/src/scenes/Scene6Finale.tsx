import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { assetSlots, brand, copy, sceneFrames } from "../config";
import { Backdrop, LightSweep } from "../components/Atmosphere";
import { Hairline, RevealLine, Wordmark } from "../components/Type";
import { easeInOut, prog, resolveAsset, useLayout } from "../lib";

const F = copy.finale;

/** SCENE 6 — FINAL BRAND REVEAL: wordmark, promise, call to action, clean fade-out. */
export const Scene6Finale: React.FC = () => {
  const L = useLayout();
  const frame = useCurrentFrame();
  const dur = sceneFrames.finale;

  const fadeIn = prog(frame, 0, 26, easeInOut);
  const reveal = prog(frame, 18, 44, easeInOut);
  // everything except the wordmark leaves first; then the wordmark fades
  const restOut = 1 - prog(frame, dur - 44, 20, easeInOut);
  const logoOut = 1 - prog(frame, dur - 24, 22, easeInOut);
  const qrSize = L.pick(270, 250);

  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <Backdrop warmth={0.05} drift={240} />
      <LightSweep at={40} dur={70} opacity={0.12} />

      <div
        style={{
          position: "absolute",
          left: 0,
          width: L.width,
          top: L.pick(L.safeTop - 20, 0),
          height: L.pick(L.height - L.safeTop - L.safeBottom + 20, L.height),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: L.pick(0, 58),
        }}
      >
        {/* brand block */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: L.pick(34, 30) }}>
          <Wordmark size={L.pick(150, 108)} stacked={!L.landscape} reveal={reveal} opacity={logoOut} />
          <div style={{ opacity: restOut, display: "flex", flexDirection: "column", alignItems: "center", gap: L.pick(34, 30) }}>
            <Hairline at={52} width={L.pick(240, 300)} dur={26} />
            <RevealLine
              text={F.tagline}
              at={62}
              size={L.pick(50, 52)}
              italic
              weight={300}
              align="center"
              dur={30}
              style={{ width: L.pick(860, 760) }}
            />
            <div style={{ display: "flex", gap: L.pick(26, 30), alignItems: "baseline" }}>
              {F.verbs.map((v, i) => (
                <RevealLine
                  key={v}
                  text={v}
                  at={96 + i * 12}
                  size={L.pick(34, 34)}
                  font="ui"
                  weight={500}
                  spacing="0.2em"
                  upper
                  color={brand.colors.metal}
                  dur={22}
                />
              ))}
            </div>
          </div>
        </div>

        {/* call to action */}
        <div
          style={{
            opacity: restOut,
            display: "flex",
            flexDirection: L.pick("column", "row"),
            alignItems: "center",
            gap: L.pick(26, 60),
            marginTop: L.pick(54, 0),
          }}
        >
          {L.landscape && <QrBox size={qrSize} at={146} />}
          <div style={{ display: "flex", flexDirection: "column", alignItems: L.pick("center", "flex-start"), gap: 26 }}>
            <RevealLine
              text={F.cta}
              at={128}
              size={L.pick(56, 60)}
              align={L.pick("center", "left")}
              weight={500}
              dur={28}
              style={{ width: L.pick(860, 460) }}
            />
            {!L.landscape && <QrBox size={qrSize} at={146} />}
            <div
              style={{
                fontFamily: brand.fonts.ui,
                fontSize: 24,
                letterSpacing: "0.12em",
                color: brand.colors.ivoryDim,
                opacity: prog(frame, 160, 18),
              }}
            >
              {F.linkText}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const QrBox: React.FC<{ size: number; at: number }> = ({ size, at }) => {
  const frame = useCurrentFrame();
  const t = prog(frame, at, 22);
  const qr = resolveAsset(assetSlots.qr);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 22,
        opacity: t,
        transform: `scale(${0.94 + t * 0.06})`,
        background: qr ? brand.colors.ivory : "transparent",
        border: qr ? "none" : `1.5px dashed ${brand.colors.ivoryDim}`,
        padding: qr ? 18 : 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        whiteSpace: "pre-line",
        fontFamily: "ui-monospace, Menlo, Consolas, monospace",
        fontSize: 18,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: brand.colors.ivoryDim,
        lineHeight: 1.6,
      }}
    >
      {qr && qr.kind === "image" ? (
        <Img src={qr.src} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      ) : (
        F.qrPlaceholder
      )}
    </div>
  );
};
