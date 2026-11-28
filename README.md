# From Idea To Impact — Outro (Remotion, 9:16, 1080×1920, 30 fps)

**Status: source code only. It has NOT been rendered or visually checked.**
The authoring sandbox had no network access, so Remotion/three.js could not be installed there.
What was verified: every file parses (esbuild); the timing/choreography code was run for all 646 frames
with a Remotion shim (no NaN, no invalid keyframe ranges); and the 4 hologram panel textures were drawn
in headless Chromium and looked at. The 3D scene itself (character, camera, lighting) is untested.

## Run
```bash
npm install
npm run studio        # live preview
npm run preview       # half-res test render  -> out/preview.mp4
npm run render        # final render          -> out/outro.mp4
```
If you see WebGL errors, keep `--gl=angle` (already in the scripts).
If `npm install` complains about versions, run `npx remotion upgrade` (all remotion packages must share one version).

## Files
- `public/audio.mp3` — the supplied audio, byte-identical, not edited.
- `public/eqin.png`, `public/partner.png` — logos cropped from the poster (poster resolution, not vector).
- `src/timing.ts` — beats measured from the audio (+ 3 s silent hold after it; set `TAIL_SECONDS = 0` to match audio exactly).
- `src/choreography.ts` — character / buddy / orb / camera animation per beat.
- `src/Character.tsx` — voxel character rebuilt from the NEW reference sheet (light-blue short-sleeve shirt, navy trousers, white/blue sneakers, black hair with front crest, goatee, big smile). The old character and its cube companion were removed.
- `src/Hologram.tsx` — holographic screens: Keuangan, Desain, Coding, Dan Lainnya (replaces the old line network).
- `src/Scene.tsx` — 3D world: idea orb → blocks + network → stage/beams.
- `src/Overlay.tsx`, `src/event.ts` — event text (only what is on the poster), flashes, CTA.
- `src/subtitles.ts` — **empty**: the speech could not be transcribed. Paste the transcript here.

## Beat map (seconds)
| Beat | Time | Visual |
|---|---|---|
| A | 0.08–0.72 | dark room, light dot appears, head turns |
| B | 0.90–2.84 | dot grows, character reaches, buddy hops in |
| pause | 2.84–3.30 | finger meets the idea; pulse at 3.30 |
| C | 3.30–11.00 | holo pad appears; hologram screens switch on at speech onsets: Keuangan 4.33, Desain 5.25, Coding 8.12, Dan Lainnya 9.56 |
| D | 11.28–15.72 | burst at 11.28 (loudest hit): holograms dissolve → stage, beams, rings |
| pause | 15.69–16.20 | camera pulls back, space clears; title appears |
| E | 16.20–18.26 | wave; "Impact" lands at 16.20; chips; CTA at 17.55 |
| tail | 18.52–21.5 | silent hold, CTA stays |

## To confirm
1. Transcript (for subtitles).
2. CTA link: poster text is `forms.gle/AWsVgnjok1yNk7iZ8`, but the poster QR decodes to `https://qrfy.io/D86xZAr6hl`. Edit `src/event.ts`.
3. Voucher "VPS 20%" / "Konsultasi gratis" / "Part 2 Workshop" from the poster are not shown (no room in the safe area); say if you want them.
