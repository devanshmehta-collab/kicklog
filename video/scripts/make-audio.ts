/**
 * Generates an ORIGINAL ambient sound bed for the film — no samples, no
 * third-party material, so there is nothing to license. Soft evolving pad,
 * low bass pulse, UI pings synced to the concierge scene, and quiet transition
 * swells. Output: public/audio/hyped-stash-ambient.wav (44.1kHz stereo 16-bit).
 *
 * Want something richer? Drop a licensed track at public/audio/music.mp3 and it
 * replaces this bed automatically (see README).
 */
import fs from "node:fs";
import path from "node:path";
import { FPS, sceneStarts, totalFrames } from "../src/config";

const SR = 44100;
const secs = totalFrames / FPS;
const N = Math.ceil((secs + 1.2) * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const SEND = new Float32Array(N); // mono send into the echo "room"
const TAU = Math.PI * 2;

const sstep = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const add = (i: number, v: number, pan: number, send = 0.25) => {
  if (i < 0 || i >= N) return;
  const l = Math.cos(((pan + 1) * Math.PI) / 4);
  const r = Math.sin(((pan + 1) * Math.PI) / 4);
  L[i] += v * l;
  R[i] += v * r;
  SEND[i] += v * send;
};
const start = (k: keyof typeof sceneStarts) => sceneStarts[k] / FPS;

/* ---------- pad: slowly evolving chords, changed at scene boundaries ---------- */
const chords = [
  { t: 0, notes: [110, 164.81, 261.63, 392, 493.88], root: 55 }, // Am9
  { t: start("intro"), notes: [87.31, 130.81, 220, 329.63, 392], root: 43.65 }, // Fmaj7
  { t: start("journey"), notes: [130.81, 196, 329.63, 493.88, 587.33], root: 65.41 }, // Cmaj9
  { t: start("relationship"), notes: [164.81, 246.94, 392, 493.88, 587.33], root: 82.41 }, // Em9
  { t: start("finale"), notes: [110, 164.81, 261.63, 392, 493.88], root: 55 }, // Am9
];
chords.forEach((ch, k) => {
  const t0 = k === 0 ? 0 : ch.t - 1.6;
  const next = chords[k + 1];
  const t1 = next ? next.t + 1.6 : secs + 1.2;
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const i1 = Math.min(N, Math.floor(t1 * SR));
  ch.notes.forEach((f, j) => {
    const pan = j % 2 ? 0.45 : -0.45;
    const gain = 0.034 / (1 + j * 0.12);
    const lfo = 0.07 + j * 0.013;
    for (let i = i0; i < i1; i++) {
      const t = i / SR;
      const env =
        (k === 0 ? sstep(t, 0, 3) : sstep(t, ch.t - 1.6, ch.t + 1.4)) *
        (next ? 1 - sstep(t, next.t - 1.6, next.t + 1.4) : 1 - sstep(t, secs - 2.5, secs + 0.8));
      if (env <= 0) continue;
      const trem = 1 + 0.25 * Math.sin(TAU * lfo * t + j);
      const a = Math.sin(TAU * f * 0.9978 * t) + 0.25 * Math.sin(TAU * f * 2 * t);
      const b = Math.sin(TAU * f * 1.0022 * t + 1.3) + 0.2 * Math.sin(TAU * f * 3 * t);
      const v = gain * env * trem;
      add(i, a * v, pan, 0.35);
      add(i, b * v, -pan, 0.35);
    }
  });
  // sub bass bed
  for (let i = i0; i < i1; i++) {
    const t = i / SR;
    const env =
      (k === 0 ? sstep(t, 0, 4) : sstep(t, ch.t - 1.6, ch.t + 1.4)) *
      (next ? 1 - sstep(t, next.t - 1.6, next.t + 1.4) : 1 - sstep(t, secs - 2.5, secs + 0.8));
    const swell = 0.75 + 0.25 * Math.sin(TAU * 0.11 * t);
    add(i, Math.sin(TAU * ch.root * t) * 0.085 * env * swell, 0, 0);
  }
});

/* ---------- helpers ---------- */
const blip = (t: number, f: number, dur: number, gain: number, pan = 0, send = 0.4, f2 = f) => {
  const i0 = Math.floor(t * SR);
  const n = Math.floor(dur * SR);
  for (let n0 = 0; n0 < n; n0++) {
    const x = n0 / n;
    const env = Math.min(1, n0 / (SR * 0.004)) * Math.exp(-5 * x);
    const ff = f + (f2 - f) * x;
    add(i0 + n0, Math.sin(TAU * ff * (n0 / SR)) * env * gain, pan, send);
  }
};
const thud = (t: number, gain: number, f0 = 120, f1 = 42, dur = 0.5) => {
  const i0 = Math.floor(t * SR);
  const n = Math.floor(dur * SR);
  let ph = 0;
  for (let n0 = 0; n0 < n; n0++) {
    const x = n0 / SR;
    const f = f1 + (f0 - f1) * Math.exp(-x * 22);
    ph += (TAU * f) / SR;
    add(i0 + n0, Math.sin(ph) * Math.exp(-x * 7) * gain, 0, 0.08);
  }
};
let seed = 1337;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const swell = (t0: number, dur: number, gain: number) => {
  const i0 = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  let lp = 0;
  for (let n0 = 0; n0 < n; n0++) {
    const x = n0 / n;
    const cutoff = 260 + x * x * 5200;
    const a = 1 - Math.exp((-TAU * cutoff) / SR);
    lp += a * (rnd() - lp);
    const env = Math.sin(Math.PI * Math.pow(x, 1.6)) * gain;
    add(i0 + n0, lp * env, Math.sin(x * 3) * 0.5, 0.5);
  }
};

/* ---------- transitions ---------- */
for (const k of ["problem", "intro", "journey", "relationship", "finale"] as const) {
  swell(start(k) - 0.85, 1.0, 0.16);
}

/* ---------- scene 2: soft thuds on each question ---------- */
const probStart = start("problem");
[0, 1.5, 3.0].forEach((o) => {
  thud(probStart + o + 0.05, 0.3, 140, 55, 0.35);
  blip(probStart + o + 0.05, 2200, 0.05, 0.03, 0.2, 0.2);
});
thud(probStart + 4.55, 0.22, 90, 40, 0.8); // "That's where we come in."

/* ---------- scene 3: wordmark reveal ---------- */
const introStart = start("intro");
thud(introStart + 26 / FPS, 0.55, 90, 38, 1.8);
blip(introStart + 26 / FPS, 523.25, 1.6, 0.05, -0.2, 0.6);
blip(introStart + 26 / FPS, 783.99, 1.6, 0.035, 0.2, 0.6);

/* ---------- scene 4: concierge interface sounds, synced to the animation ---------- */
const jStart = start("journey");
const STEP = 82;
for (let i = 0; i < 4; i++) {
  blip(jStart + (i * STEP + 2) / FPS, 880, 0.14, 0.05, 0, 0.5, 1320);
}
// typing ticks
for (let c = 0; c < 14; c++) {
  blip(jStart + (10 + c * 3) / FPS, 2300 + (c % 3) * 200, 0.018, 0.035, 0.1, 0.1);
}
blip(jStart + 56 / FPS, 1568, 0.2, 0.05, 0.2, 0.5, 2093); // sent
blip(jStart + 66 / FPS, 659.25, 0.28, 0.04, -0.2, 0.6); // reply
// network search pings + the "found" chime
for (let n = 0; n < 7; n++) {
  blip(jStart + (STEP + 6 + n * 6 + 12) / FPS, 1200 + n * 90, 0.07, 0.03, (n % 2 ? 0.4 : -0.4), 0.5);
}
blip(jStart + (STEP + 56) / FPS, 1760, 0.5, 0.05, 0, 0.7);
blip(jStart + (STEP + 56) / FPS, 2217, 0.5, 0.03, 0, 0.7);
// quote rows + accept
for (let r = 0; r < 3; r++) blip(jStart + (2 * STEP + 12 + r * 10) / FPS, 1046.5, 0.12, 0.035, 0, 0.5);
blip(jStart + (2 * STEP + 60) / FPS, 1318.5, 0.35, 0.05, 0, 0.6, 1568);
// delivery ticks → resolve
[659.25, 783.99, 987.77, 1318.51].forEach((f, i) =>
  blip(jStart + (3 * STEP + 4 + i * 15 + 6) / FPS, f, i === 3 ? 1.4 : 0.3, i === 3 ? 0.06 : 0.045, 0, 0.7),
);

/* ---------- scene 5: gentle notification pings ---------- */
const rStart = start("relationship");
[34, 56, 78].forEach((f, i) => blip(rStart + (f + 6) / FPS, 1174.66 + i * 150, 0.4, 0.03, (i - 1) * 0.4, 0.7));

/* ---------- low heartbeat pulse across the middle ---------- */
for (let t = introStart + 1.0; t < start("finale") - 0.5; t += 1.5) {
  thud(t, 0.2, 100, 46, 0.45);
}

/* ---------- finale ---------- */
const fStart = start("finale");
thud(fStart + 18 / FPS, 0.5, 88, 36, 2.2);
blip(fStart + 18 / FPS, 440, 2.4, 0.04, -0.2, 0.7);
blip(fStart + 18 / FPS, 659.25, 2.4, 0.03, 0.2, 0.7);
blip(fStart + 128 / FPS, 1318.51, 0.8, 0.035, 0, 0.7); // CTA

/* ---------- echo room: two soft delays ---------- */
const dl = Math.floor(0.37 * SR);
const dr = Math.floor(0.51 * SR);
const outL = new Float32Array(N);
const outR = new Float32Array(N);
let lpL = 0;
let lpR = 0;
for (let i = 0; i < N; i++) {
  const eL = i >= dl ? outL[i - dl] : 0;
  const eR = i >= dr ? outR[i - dr] : 0;
  lpL += 0.35 * (SEND[i] + eR * 0.42 - lpL);
  lpR += 0.35 * (SEND[i] + eL * 0.42 - lpR);
  outL[i] = lpL;
  outR[i] = lpR;
}

/* ---------- master ---------- */
let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] += outL[i] * 0.55;
  R[i] += outR[i] * 0.55;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.82 / (peak || 1);
const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const m = norm * sstep(t, 0, 1.2) * (1 - sstep(t, secs - 1.8, secs + 0.6));
  const l = Math.tanh(L[i] * m * 1.1) / Math.tanh(1.1);
  const r = Math.tanh(R[i] * m * 1.1) / Math.tanh(1.1);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l)) * 32767), i * 4);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r)) * 32767), i * 4 + 2);
}

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);

const out = path.resolve(__dirname, "../public/audio/hyped-stash-ambient.wav");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.concat([header, pcm]));
console.log(`Wrote ${out} (${secs.toFixed(1)}s, ${(pcm.length / 1e6).toFixed(1)} MB)`);
