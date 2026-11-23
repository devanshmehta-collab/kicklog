// Renders review stills for every scene, for both aspect ratios: npm run stills
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const frames = (process.argv[2] ?? "40,150,205,250,300,345,470,570,650,740,830,960,1040,1150,1240")
  .split(",").map(Number);
const ids = (process.argv[3] ?? "HypedStash-Reel").split(",");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const id of ids) {
  const comp = await selectComposition({ serveUrl, id });
  for (const frame of frames) {
    const out = `out/stills/${id}-${String(frame).padStart(4, "0")}.png`;
    await renderStill({ composition: comp, serveUrl, frame, output: out });
    console.log("✔", out);
  }
}
