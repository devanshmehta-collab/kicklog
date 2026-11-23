# Hyped Stash — cinematic brand introduction

A 43-second Remotion film (React + TypeScript + CSS). Typography carries the story, so it works with sound off.

| Output | Composition | Size | Command |
| --- | --- | --- | --- |
| Reels / WhatsApp | `HypedStash-Reel` | 1080×1920, 30fps | `npm run render:reel` |
| Website (independent 16:9 layout) | `HypedStash-Web` | 1920×1080, 30fps | `npm run render:web` |
| Both | | | `npm run render:all` |

MP4s are written to `video/out/`.

```bash
cd video
npm install
npm run audio      # (re)generate the original ambient sound bed
npm run dev        # Remotion Studio preview, with live reload
npm run render:all
```

The first render downloads a headless Chrome (one time, ~100 MB). FFmpeg is bundled with Remotion; you don't need to install it.

## Edit things in one place

Everything editable is in [`src/config.ts`](src/config.ts):

- **Copy** — every on-screen line (`copy`)
- **Timings** — scene lengths in seconds (`sceneSeconds`; total ≈ 43s)
- **Branding** — colours, fonts, wordmark tracking (`brand`)
- **WhatsApp link text** — `copy.finale.linkText`
- **Asset slots and audio file names** — `assetSlots`, `audio`

Inside a scene, beats (e.g. each question in scene 2, each step in scene 4) are frame numbers at the top of the scene file.

## Replacing placeholders with real assets

Drop files into `video/public/assets/` using the names below (png / jpg / jpeg / webp work; svg for the logo). Then run `npm run dev` or any render script — the asset scan runs automatically. Anything missing renders as a **clearly labelled placeholder**; nothing is faked.

### Asset checklist

| File (in `public/assets/`) | Used in | Notes |
| --- | --- | --- |
| `brand/logo.png` or `.svg` | Scenes 3 and 6 | Ivory on transparent. If missing, the wordmark is set in type. |
| `brand/qr.png` | Scene 6 | WhatsApp community QR. Shown on an ivory plate so it scans. |
| `products/01.jpg` Sneakers | Scenes 1, 2, 5 | Real photographs of products you sell. |
| `products/02.jpg` Luxury bag | Scenes 1, 3, 5 | |
| `products/03.jpg` Watch | Scenes 1, 3, 5 | |
| `products/04.jpg` Fashion piece | Scenes 1, 5 | |
| `products/05.jpg` Limited release | Scenes 3, 5 | Also the "Picked for your taste" card. |
| `products/06.jpg` Accessory | Scene 5 | |
| `community/lifestyle.mp4` (optional) | Slot reserved | Lifestyle footage; the slot is wired into the asset scan. |
| `community/01–03.jpg` (optional) | Slots reserved | Real customer order / sourcing screenshots only. |

Photos are shown whole (`contain`) over a blurred copy of themselves, so products are never stretched or awkwardly cropped. Use portrait-ish images (around 4:5) on a clean background for the best result.

Run `npm run assets` any time to print which slots are filled.

**Do not** use invented customer orders or staged "conversations" as real screenshots. The scene-4 interface is labelled *Illustrative interface* in the video.

## Sound

- By default the film uses `public/audio/hyped-stash-ambient.wav`, an **original** ambient bed synthesised by [`scripts/make-audio.ts`](scripts/make-audio.ts): a soft evolving pad, low bass pulse, interface pings synced to scene 4, and quiet transition swells. No samples or third-party material, so there is nothing to license.
- To use your own licensed track, put it at `public/audio/music.mp3` (or `.wav` / `.m4a`). It replaces the generated bed automatically.
- For voice-over, put a full-length recording at `public/audio/voiceover.mp3`. It plays on top. Time it to the on-screen lines in `copy`.
- Generating a voice-over or richer music needs an external service (for example a text-to-speech API or a licensed music library). That isn't included here.

If you edit scene timings in `config.ts`, run `npm run audio` again so the interface sounds stay in sync.

## Project layout

```
src/
  config.ts          copy, timings, brand, asset slots   <- edit this
  Film.tsx           assembles the six scenes + audio + grain
  Root.tsx           the two compositions (Reel 9:16, Web 16:9)
  lib.ts             easing, layout hook (portrait vs landscape), asset lookup
  components/        Atmosphere (grain, vignette, light sweep), ProductImage,
                     Type (masked text reveals, wordmark), SceneFrame
  scenes/            Scene1Desire ... Scene6Finale
scripts/
  scan-assets.ts     builds the asset manifest
  make-audio.ts      original sound bed generator
  contact-sheet.mjs  render review stills: node scripts/contact-sheet.mjs 40,300 HypedStash-Reel
```

## Layout notes

- 9:16 keeps key content inside Instagram's safe area (clear of roughly the top 230px and bottom 360px).
- The 16:9 version is laid out separately (text left, visuals right), not a cropped copy of the vertical one.
- No delivery times, authenticity guarantees or savings claims appear anywhere in the film.
