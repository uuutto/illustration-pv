<h1 align="center">Illustration PV</h1>

<p align="center">
  Turn a still, a looping clip or transparent PNG frames into a short film with Codex or the CLI.<br>
  Version 2.0 offers seven editing styles. Review the shot plan, then render locally with Remotion and FFmpeg.
</p>

<p align="center">
  <a href="https://github.com/uuutto/illustration-pv/archive/refs/heads/main.zip"><strong>Download the project</strong></a> ·
  <a href="https://github.com/uuutto/illustration-pv/releases/latest/download/illustration-pv-skill.zip">Codex skill</a> ·
  <a href="./docs/directions.jpg">Compare three edits</a> ·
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

The demo draws the coast and animates the flag and sailboat in [React and SVG](./illustration-pv/assets/studio/src/Coast.tsx). A still image supports camera movement, transitions, animated typography and environmental effects. Blinking and hair movement require an existing animation or separate layers calibrated for the artwork.

## One lighthouse, three edits

![Three edits of one lighthouse illustration, with rain, snow and racing compositions](docs/directions.jpg)

The rain cut takes five shots to move from the sailboat to the lantern. The snow cut holds on four views as the flakes drift past. The racing cut fits nine shots into 9.6 seconds, splitting the frame diagonally between the tower and the boat.

From the repository root, run the command below with Node.js 22 or 24, FFmpeg and ffprobe installed. Swap `rain` for `snow` or `speed` to compare the plans. The `--plan-only` flag prints the shots, framing points and beat counts without creating a project.

```sh
node illustration-pv/scripts/create.mjs --demo --style rain --plan-only
```

## Choose from seven styles

| Style | Shots | Default length | Visual direction |
| --- | ---: | ---: | --- |
| summer | 7 | 14 s | Triptych and screen print |
| rain | 5 | 16 s | Slow dissolves, window rain and bokeh |
| pond | 6 | 15 s | Petals, fireflies and localized ripples |
| snow | 4 | 16.7 s | Drifting snow and long holds |
| speed | 9 | 9.6 s | Hard cuts, racing stripes and split screens |
| neon | 8 | 12.2 s | Scans, displaced strips and dual colors |
| quiet | 5 | 12.5 s | Subtle light and camera drift |

To get a suggested edit for your own illustration, replace `art.png` with its path and leave out `--style`.

```sh
node illustration-pv/scripts/create.mjs --input "art.png" --plan-only
```

The CLI uses local measurements of light, color, edges and motion. It can mistake a dark scene for rain or focus on a bright lamp. Ask Codex to check the framing against the artwork and mark regions for effects such as raindrops on glass or ripples on water.

Use `--style` to choose a look or pass `--brief brief.json` to specify [scene tags, anchors and shots](./illustration-pv/references/directing.md). The project records its initial choices in `director.json`. Edit `pv.json` to change the cut.

To upgrade, back up the old skill folder outside your skills directory before installing. Existing film projects are self-contained. Use `--style summer` to recreate the classic cut.

## Render the demo

You can try the demo without artwork, music or a Codex account. Put **Node.js 22 or 24, npm, FFmpeg and ffprobe** on your PATH. The first run may need a network connection to install dependencies and download a rendering browser.

From the extracted repository root, next to `install.mjs`, run the following commands. Pick a different project name if `../my-pv` already exists.

```sh
node illustration-pv/scripts/create.mjs ../my-pv --demo
cd ../my-pv
npm ci --no-audit --no-fund
npm run preview
```

The default `--demo` gives you the classic seven-shot cut. To recreate the first row of the comparison, add `--style rain` after `--demo` and choose a new folder. Check the crops and title placement in `out/storyboard.jpg`. Run `npm run studio` to scrub the timeline. When you're happy with the framing, render from the same project directory.

```sh
npm run render
```

The export is **`out/PV.mp4`**, a 1920 × 1080 H.264 video at 30 fps. The classic cut runs for 420 frames and the rain cut runs for 480. The same folder holds `cover.jpg`, the shot boundaries in `cuts.json` and the decode report in `report.json`. Save a copy before rendering another version.

## Direct an edit with Codex

At the **repository root**, run `node install.mjs`. It installs to `$CODEX_HOME/skills/illustration-pv`, defaulting to `~/.codex/skills/illustration-pv`. It refuses to overwrite an existing directory.

If you downloaded the standalone skill, unzip it and copy the entire `illustration-pv` folder containing `SKILL.md` into your Codex `skills` directory instead. Start a new session, attach your artwork and try this prompt.

```text
Use $illustration-pv to direct a landscape film titled LAST TRAIN.
Read the image, choose shots and transitions, and preserve existing motion.
Write a short directing brief and mark any local effect areas.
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

### Add blinks or hair movement

Import a finished loop directly. If you only have a still, the optional [animate-still](https://github.com/uuutto/animate-still) integration can separate layers. Check the masks and calibrate the eyes and hair for that artwork before using the animation in an edit. The [setup and examples](./illustration-pv/references/directing.md#局部动作) list the extra dependencies. The standalone editor works without them.

### Choose three framing points

Edit `pv.json` in the generated project. Measure from the top left of the full image. Divide x by the width and y by the height. For eyes at (720, 500) on a 1600 × 2000 canvas, use `[0.45, 0.25]` for `focus`.

- In the classic cut, the opener and return shot use `focus`. The three panels use `focus`, `detail` and `motion` from left to right.
- Change the two vertical captions in `opening` and `answer`, the single character in `stamp`, the poster lettering in `print` and the colors in `palette`.

### Time the cuts

The classic `beats` array is `[7, 1, 4, 4, 4, 4, 4]`. Those 28 beats last 14 seconds at 120 BPM or 12 seconds at 140 BPM. To hold the title for two extra seconds at 120 BPM, change the last `4` to `8`.

Add `--music "theme.wav" --bpm 120` when creating a project. Use `--music-offset 0.25` to skip a quarter second of lead-in. An explicit BPM overrides audio analysis. Without a clear pulse, the style defaults apply. Check the downbeat by ear. Use `--seconds 12` to set the length explicitly. Omit the music for a silent export.

<details>
<summary>Troubleshooting and editing the shot code</summary>

- If PowerShell blocks npm scripts, try `npm.cmd`. For a lower memory footprint, set `PV_THREADS` to `2`.
- Set `REMOTION_BROWSER_EXECUTABLE` to the absolute path of a compatible Chrome Headless Shell if you already have one.
- For adaptive shots and effects, edit [Direction.tsx](./illustration-pv/assets/studio/src/Direction.tsx) and [Weather.tsx](./illustration-pv/assets/studio/src/Weather.tsx). For the classic cut, edit [`src/Shots.tsx`](./illustration-pv/assets/studio/src/Shots.tsx) for cuts and typography, or [`src/Canvas.tsx`](./illustration-pv/assets/studio/src/Canvas.tsx) for framing and layers.
- Run `node --test tests/smoke.mjs` at the repository root to check timing, installation, input validation and overwrite protection.

</details>

Check the permissions for your artwork, fonts and music before sharing a finished film.
