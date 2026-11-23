import { Easing, interpolate, staticFile, useVideoConfig } from "remotion";
import manifest from "./assetManifest.json";

/* ---------- easing + progress ---------- */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0→1 progress of `frame` across [start, start+dur]. */
export const prog = (
  frame: number,
  start: number,
  dur: number,
  easing: (t: number) => number = easeOut,
) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Opacity window: fade in over `inDur` from `inAt`, fade out over `outDur` from `outAt`. */
export const win = (
  frame: number,
  inAt: number,
  inDur: number,
  outAt?: number,
  outDur = 12,
) =>
  prog(frame, inAt, inDur, easeInOut) *
  (outAt === undefined ? 1 : 1 - prog(frame, outAt, outDur, easeInOut));

/* ---------- layout ---------- */
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const landscape = width > height;
  return {
    width,
    height,
    landscape,
    /** Instagram Reels overlays the top ~220px and bottom ~340px. */
    safeTop: landscape ? 90 : 230,
    safeBottom: landscape ? 90 : 360,
    padX: landscape ? 150 : 90,
    pick: <T,>(portrait: T, land: T): T => (landscape ? land : portrait),
  };
};

/* ---------- assets ---------- */
const m = manifest as Record<string, string | null>;

export type ResolvedAsset = { src: string; kind: "image" | "video" } | null;

export const resolveAsset = (slot: string): ResolvedAsset => {
  const rel = m[slot];
  if (!rel) return null;
  return {
    src: staticFile(rel),
    kind: /\.(mp4|mov)$/i.test(rel) ? "video" : "image",
  };
};

export const resolveAudio = (key: "audio:generated" | "audio:custom" | "audio:voiceover") => {
  const rel = m[key];
  return rel ? staticFile(rel) : null;
};
