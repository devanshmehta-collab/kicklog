/**
 * Scans video/public for the asset slots declared in src/config.ts and writes
 * src/assetManifest.json (slot -> public path). Run automatically by dev/render.
 */
import fs from "node:fs";
import path from "node:path";
import { assetSlots, audio } from "../src/config";

const pub = path.resolve(__dirname, "../public");
const exts = ["png", "jpg", "jpeg", "webp", "svg", "mp4", "mov", "mp3", "wav", "m4a"];

const find = (base: string): string | null => {
  for (const e of exts) {
    const rel = `assets/${base}.${e}`;
    if (fs.existsSync(path.join(pub, rel))) return rel;
  }
  return null;
};
const findAudio = (base: string): string | null => {
  for (const e of ["mp3", "wav", "m4a"]) {
    const rel = `${base}.${e}`;
    if (fs.existsSync(path.join(pub, rel))) return rel;
  }
  return null;
};

const slots = [
  assetSlots.logo,
  assetSlots.qr,
  assetSlots.lifestyleVideo,
  ...assetSlots.products.map((p) => p.slot),
  ...assetSlots.community.map((p) => p.slot),
];

const manifest: Record<string, string | null> = {};
for (const s of slots) manifest[s] = find(s);
manifest["audio:generated"] = findAudio(audio.generatedTrack.replace(/\.\w+$/, ""));
manifest["audio:custom"] = findAudio(audio.customTrack);
manifest["audio:voiceover"] = findAudio(audio.voiceover);

fs.writeFileSync(
  path.resolve(__dirname, "../src/assetManifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);

console.log("Asset checklist");
for (const [k, v] of Object.entries(manifest)) {
  console.log(`  ${v ? "✔" : "·"} ${k.padEnd(24)} ${v ?? "(placeholder)"}`);
}
