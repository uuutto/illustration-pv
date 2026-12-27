#!/usr/bin/env node
import {
  readFileSync,
  existsSync,
  mkdirSync,
  cpSync,
  statSync,
  readdirSync,
  writeFileSync,
  openSync,
  closeSync,
  readSync,
  copyFileSync,
} from 'node:fs';
import { isAbsolute, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import { validate, fps } from '../assets/studio/tools/plan.mjs';

import { inspect } from './scan.mjs';
import { direct } from './direct.mjs';
const template = fileURLToPath(new URL('../assets/studio/', import.meta.url));
const options = {};
for (const name of [
  'input',
  'style',
  'brief',
  'seconds',
  'intensity',
  'plate',
  'music',
  'title',
  'subtitle',
  'focus',
  'detail',
  'motion',
  'bpm',
  'source-fps',
  'music-offset',
])
  options[name] = { type: 'string' };
for (const name of ['demo', 'cutout', 'help', 'plan-only']) options[name] = { type: 'boolean' };
function run(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', windowsHide: true });
  if (r.error || r.status !== 0)
    throw Error(bin + ' failed. ' + (r.error?.message || r.stderr.slice(-1300)));
  return r.stdout;
}
function ff(args) {
  return run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-n', ...args]);
}
function probe(path) {
  const s = JSON.parse(
    run('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height',
      '-of',
      'json',
      path,
    ]),
  ).streams[0];
  if (!s?.width || !s.height) throw Error('No video stream found in ' + path);
  return [s.width, s.height];
}
function header(path) {
  const fd = openSync(path, 'r'),
    b = Buffer.alloc(26);
  try {
    readSync(fd, b, 0, 26, 0);
  } finally {
    closeSync(fd);
  }
  if (b.readUInt32BE(0) !== 0x89504e47 || b.toString('ascii', 12, 16) !== 'IHDR')
    throw Error('Not a PNG: ' + path);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
function still(path, dest) {
  ff(['-i', path, '-frames:v', '1', '-pix_fmt', 'rgba', '-update', '1', dest]);
  return probe(dest);
}
function local(s) {
  const path = resolve(s);
  if (!existsSync(path)) throw Error('No such local path: ' + path);
  return path;
}
function main() {
  const { positionals, values: a } = parseArgs({ options, allowPositionals: true });
  if (a.help) {
    console.log(
      'node create.mjs [NEW_FOLDER] (--input STILL|VIDEO|PNG_DIRECTORY | --demo)\n' +
        '[--style auto|summer|rain|pond|snow|speed|neon|quiet] [--brief FILE] [--plan-only] [--seconds N] [--intensity 0..2]\n' +
        '[--plate IMAGE | --cutout] [--music AUDIO] [--music-offset SEC] [--bpm 120] [--source-fps 30]\n' +
        '[--title TEXT] [--subtitle TEXT] [--focus 0.5,0.32] [--detail 0.5,0.52] [--motion 0.76,0.46]',
    );
    return;
  }
  if (
    (a['plan-only'] ? positionals.length > 1 : positionals.length !== 1) ||
    Boolean(a.input) === Boolean(a.demo)
  )
    throw Error('Choose a new folder and one of --input or --demo. See --help.');
  if (a.demo && (a.cutout || a.plate)) throw Error('Use --plate or --cutout with your own media.');
  if (a['music-offset'] !== undefined && !a.music) throw Error('--music-offset requires --music.');
  const dest = resolve(positionals[0] ?? '.');
  if (!a['plan-only'] && existsSync(dest))
    throw Error('Destination already exists. Choose a new directory.');
  const rel = relative(join(template, '..', '..'), dest);
  if (!a['plan-only'] && !isAbsolute(rel) && !rel.startsWith('..'))
    throw Error('Keep personal projects outside the installed skill.');
  const pub = join(dest, 'public');
  const file = a.input && local(a.input),
    plate = a.plate && local(a.plate),
    track = a.music && local(a.music);
  const offset = Number(a['music-offset'] ?? 0),
    sourceFps = Number(a['source-fps'] ?? fps);
  if (
    !Number.isFinite(offset) ||
    offset < 0 ||
    !Number.isFinite(sourceFps) ||
    sourceFps < 1 ||
    sourceFps > 120
  )
    throw Error('Check --music-offset (≥0) or --source-fps (1–120).');
  run('ffprobe', ['-version']);
  run('ffmpeg', ['-version']);
  let kind = 'demo',
    w = 1200,
    h = 1600,
    count = 1,
    rate = fps;
  const cutout = Boolean(a.plate || a.cutout);
  let list = [];
  if (file) {
    if (statSync(file).isDirectory()) {
      kind = 'png';
      rate = sourceFps;
      list = readdirSync(file, { withFileTypes: true })
        .filter((v) => v.isFile() && /\.png$/i.test(v.name))
        .map((v) => v.name)
        .sort((x, y) => x.localeCompare(y, 'en', { numeric: true }));
      if (!list.length || list.length > 1800)
        throw Error('Use a directory of 1–1800 equally sized PNG frames.');
      count = list.length;
      [w, h] = header(join(file, list[0]));
      for (const f of list) {
        const [fw, fh] = header(join(file, f));
        if (fw !== w || fh !== h) throw Error('Frame size mismatch: ' + f);
      }
    } else {
      [w, h] = probe(file);
      if (/\.(png|jpg|jpeg|bmp|tif|tiff|avif)$/i.test(file)) kind = 'still';
      else kind = cutout ? 'png' : 'jpg';
    }
  }
  const brief = a.brief ? JSON.parse(readFileSync(local(a.brief), 'utf8').replace(/^\uFEFF/, '')) : {};
  if (!brief || Array.isArray(brief) || typeof brief !== 'object')
    throw Error('Provide a JSON object for --brief.');
  const source = list.length ? join(file, list[0]) : file;
  const other =
    list.length > 1
      ? [0.18, 0.41, 0.68, 0.89].map((k) => join(file, list[Math.floor(k * list.length)]))
      : [];
  const scan = source ? inspect({ source, clip: kind !== 'still' && !list.length, plate, other }) : null;
  const { pv, decision } = direct({ flags: a, brief, scan, music: track, offset });
  const { length } = validate(pv);
  if (track && pv.volume > 0 && decision.audio.seconds < (length - 1) / fps)
    throw Error('Music is shorter than the cut. Use --seconds or provide a longer track.');
  if (a['plan-only']) {
    console.log(JSON.stringify({ pv, decision, length }, null, 2));
    return;
  }
  console.log(pv.style + ' | ' + pv.shots.length + ' shots | ' + pv.bpm + ' BPM | ' + decision.reason);
  mkdirSync(dest, { recursive: true });
  cpSync(template, dest, {
    recursive: true,
    filter: (f) => !['node_modules', '.git', 'public', 'out'].includes(f.split(/[\\/]/).at(-1)),
  });
  mkdirSync(pub, { recursive: true });
  if (kind === 'still') [w, h] = still(file, join(pub, 'still.png'));
  else if (kind !== 'demo') {
    const dir = join(pub, 'frames');
    mkdirSync(dir);
    if (list.length)
      list.forEach((name, i) =>
        copyFileSync(join(file, name), join(dir, String(i).padStart(5, '0') + '.png')),
      );
    else {
      ff([
        '-i',
        file,
        '-map',
        '0:v:0',
        '-an',
        '-vf',
        'fps=' + fps + ',setsar=1',
        '-frames:v',
        String(length),
        '-start_number',
        '0',
        ...(cutout ? ['-pix_fmt', 'rgba'] : ['-q:v', '2', '-pix_fmt', 'yuvj444p']),
        join(dir, '%05d.' + kind),
      ]);
      count = readdirSync(dir).length;
      if (!count) throw Error('No decoded frames. Use a still image or a video clip.');
      [w, h] = probe(join(dir, '00000.' + kind));
    }
  }
  if (plate) {
    const [pw, ph] = still(plate, join(pub, 'plate.png'));
    if (Math.abs(pw / ph / (w / h) - 1) > 0.01)
      throw Error('Align the plate and foreground to the same aspect ratio.');
  }
  if (track)
    ff([
      '-ss',
      String(offset),
      '-i',
      track,
      '-map',
      '0:a:0',
      '-t',
      '60',
      '-vn',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-c:a',
      'pcm_s16le',
      join(pub, 'music.wav'),
    ]);
  const meta = { kind, width: w, height: h, rate, count, cutout, plate: !!plate, music: !!track };
  const save = (name, obj) => writeFileSync(join(dest, name), JSON.stringify(obj, null, 2) + '\n');
  save('pv.json', pv);
  save('director.json', decision);
  save('media.json', meta);
  writeFileSync(join(dest, '.gitignore'), 'node_modules/\n/public/\n/out/\n');
  console.log(
    'Created ' +
      dest +
      '\n' +
      w +
      ' x ' +
      h +
      ' | ' +
      kind +
      ' | ' +
      count +
      ' source frames | ' +
      length +
      ' output frames',
  );
  console.log(
    'Inside that directory run: npm ci --no-audit --no-fund  ->  npm run preview  ->  npm run render',
  );
}
try {
  main();
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
