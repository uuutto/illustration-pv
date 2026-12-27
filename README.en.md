<h1 align="center">Illustration PV</h1>

<p align="center">
  Cut a still illustration, a looping clip or transparent PNG frames into a short film.<br>
  Direct the edit in Codex or run Remotion and FFmpeg from the command line.
</p>

<p align="center">
  <a href="https://github.com/uuutto/illustration-pv/archive/refs/heads/main.zip"><strong>Download the project</strong></a> ·
  <a href="https://github.com/uuutto/illustration-pv/releases/latest/download/illustration-pv-skill.zip">Codex skill</a> ·
  <a href="./illustration-pv/references/directing.md">Shot guide (中文)</a> ·
  <a href="./README.md">中文</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="./docs/poster.jpg">
  <img src="./docs/demo.webp" width="100%" alt="Letters from the Sea opens on a lighthouse, splits into three panels and cuts to a screen-printed poster.">
</picture>

<p align="center">
  <strong>Letters from the Sea</strong> · 14 seconds · 7 sequences · 120 BPM · Silent<br>
  <a href="https://github.com/uuutto/illustration-pv/releases/latest/download/letters-from-the-sea.mp4">Download the 1080p MP4</a> ·
  <a href="./docs/storyboard.jpg">12-frame storyboard</a> ·
  <a href="./docs/poster.jpg">Title poster</a>
</p>

At six seconds the lantern room, doorway and sailboat slide into separate panels. At eight seconds the lighthouse becomes a cutout on a red-orange poster. Three framing points tell the camera where to look. A beat count sets how long each sequence lasts.

The demo draws the coast and animates the flag and sailboat in [React and SVG](./illustration-pv/assets/studio/src/Coast.tsx). **A still image gets camera movement, cuts and animated typography.** For blinking or windblown hair, create a loop with [animate-still](https://github.com/uuutto/animate-still) first and import it here.

## Render the demo

You can try the demo without artwork, music or a Codex account. Put **Node.js 22 or 24, npm, FFmpeg and ffprobe** on your PATH. The first run may need a network connection to install dependencies and download a rendering browser.

From the extracted repository root, next to `install.mjs`, run the following commands. Pick a different project name if `../my-pv` already exists.

```sh
node illustration-pv/scripts/create.mjs ../my-pv --demo
cd ../my-pv
npm ci --no-audit --no-fund
npm run preview
```

Check the crops and title placement in `out/storyboard.jpg`. Run `npm run studio` to scrub the timeline. When you're happy with the framing, render from the same project directory.

```sh
npm run render
```

The default export is **`out/PV.mp4`**, a 1920 × 1080 H.264 video at 30 fps, 420 frames in all. The same folder holds `cover.jpg`, the shot boundaries in `cuts.json` and the decode report in `report.json`. Save a copy before rendering another version.

## Direct an edit with Codex

At the **repository root**, run `node install.mjs`. It installs to `$CODEX_HOME/skills/illustration-pv`, defaulting to `~/.codex/skills/illustration-pv`. It refuses to overwrite an existing directory.

If you downloaded the standalone skill, unzip it and copy the entire `illustration-pv` folder containing `SKILL.md` into your Codex `skills` directory instead. Start a new session, attach your artwork and try this prompt.

```text
Use $illustration-pv to cut a 14-second landscape film titled LAST TRAIN.
Pull back from the eyes. Frame the eyes, ticket and coat hem in three panels.
Cut to a screen-printed poster at 8 seconds. Hold the title for the last two.
Review the 12-frame storyboard, fix the crops, then deliver the MP4
and the editable project.
```

## Bring your own artwork to the CLI

Replace `art.png` with a local image path. From the repository root, create a fresh project, then switch to `../next-pv` and repeat the install, preview and render steps above.

```sh
node illustration-pv/scripts/create.mjs ../next-pv --input "art.png" --title "LAST TRAIN" --subtitle "PLATFORM 02" --focus 0.45,0.25 --detail 0.40,0.53 --motion 0.76,0.42
```

| Source | Input flags | What to expect |
| --- | --- | --- |
| JPG or PNG | `--input "art.png"` | The camera moves across the entire image. |
| Looping video | `--input "loop.mp4"` | Motion is preserved. Short clips repeat. Video imports discard the audio track. |
| Transparent PNG sequence with a background | `--input "frames" --plate "background.png" --source-fps 30` | The foreground and background stay separate. Use equal canvases and numbered filenames. Without a background, replace `--plate "background.png"` with `--cutout`. |

### Choose three framing points

Edit `pv.json` in the generated project. Measure from the top left of the full image. Divide x by the width and y by the height. For eyes at (720, 500) on a 1600 × 2000 canvas, use `[0.45, 0.25]` for `focus`.

- The opener and return shot use `focus`. The three panels use `focus`, `detail` and `motion` from left to right.
- Change the two vertical captions in `opening` and `answer`, the single character in `stamp`, the poster lettering in `print` and the colors in `palette`.

### Time the cuts

The default `beats` array is `[7, 1, 4, 4, 4, 4, 4]`. Those 28 beats last 14 seconds at 120 BPM or 12 seconds at 140 BPM. To hold the title for two extra seconds at 120 BPM, change the last `4` to `8`.

Add `--music "theme.wav" --bpm 120` when creating a project. Use `--music-offset 0.25` to skip a quarter second of lead-in. The edit follows the tempo you supply, so check the downbeat by ear. A short track fails the preflight check. Omit the music for a silent export.

<details>
<summary>Troubleshooting and editing the shot code</summary>

- If PowerShell blocks npm scripts, try `npm.cmd`. For a lower memory footprint, set `PV_THREADS` to `2`.
- Set `REMOTION_BROWSER_EXECUTABLE` to the absolute path of a compatible Chrome Headless Shell if you already have one.
- In the generated project, edit [`src/Shots.tsx`](./illustration-pv/assets/studio/src/Shots.tsx) for cuts and typography, or [`src/Canvas.tsx`](./illustration-pv/assets/studio/src/Canvas.tsx) for framing and layers.
- Run `node --test tests/smoke.mjs` at the repository root to check timing, installation, input validation and overwrite protection.

</details>

Check the permissions for your artwork, fonts and music before sharing a finished film.
