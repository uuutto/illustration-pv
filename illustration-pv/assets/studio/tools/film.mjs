import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { availableParallelism } from 'node:os';
import { spawnSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, renderMedia, selectComposition } from '@remotion/renderer';
import { validate, names, fps } from './plan.mjs';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
const mode = process.argv[2];
if (!['preview', 'render', 'check'].includes(mode)) throw Error('Choose check, preview or render');
function run(bin, args) {
  const r = spawnSync(bin, args, { windowsHide: true, encoding: 'utf8', maxBuffer: 5 * 1024 * 1024 });
  if (r.error || r.status !== 0)
    throw Error(bin + ' failed: ' + (r.error?.message || r.stderr.slice(-1500)));
  return r;
}
const ff = (a) => run('ffmpeg', ['-hide_banner', '-nostdin', '-nostats', '-y', ...a]);
const read = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const probe = (f) =>
  JSON.parse(
    run('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'stream=codec_type,width,height,codec_name,r_frame_rate,duration,nb_frames,channels',
      '-of',
      'json',
      f,
    ]).stdout,
  ).streams;
const pv = read('pv.json'),
  m = read('media.json');
const { length, boundaries } = validate(pv);
const file = (path) => {
  if (!statSync(join('public', path)).isFile()) throw Error('Missing ' + path);
};
if (
  !['demo', 'png', 'jpg', 'still'].includes(m.kind) ||
  !Number.isInteger(m.count) ||
  m.count < 1 ||
  m.count > 1800 ||
  !Number.isFinite(m.rate) ||
  m.rate <= 0 ||
  ![m.width, m.height].every((v) => Number.isInteger(v) && v > 0)
)
  throw Error('Invalid media.json. Re-import the source.');
if (m.kind === 'still') file('still.png');
if (m.kind === 'png' || m.kind === 'jpg') {
  for (let i = 0; i < m.count; i++) file('frames/' + String(i).padStart(5, '0') + '.' + m.kind);
  if (m.count > 1 && m.count / m.rate < length / fps)
    console.log(
      'The source repeats every ' + (m.count / m.rate).toFixed(2) + ' seconds. Inspect the loop seam.',
    );
}
if (m.plate) file('plate.png');
const audible = m.music && pv.volume > 0;
if (audible) {
  const s = probe('public/music.wav').find((x) => x.codec_type === 'audio');
  if (!s || !Number.isFinite(+s.duration) || +s.duration < length / fps - 1 / fps)
    throw Error(
      'Music is shorter than the edit. Provide a longer track, shorten the edit or set volume to 0.',
    );
}
run('ffprobe', ['-version']);
ff(['-version']);
const cuts = names.map((shot, i) => ({
  shot,
  frame: boundaries[i],
  seconds: +(boundaries[i] / fps).toFixed(3),
}));
console.log(
  pv.title +
    ' | ' +
    length +
    ' frames | ' +
    (length / fps).toFixed(3) +
    's | ' +
    (audible ? 'stereo' : 'silent'),
);
if (mode === 'check') process.exit(0);
const out = resolve('out');
mkdirSync(out, { recursive: true });
const samples = [
  [0, 0.24],
  [0, 0.74],
  [1, 0.2],
  [1, 0.73],
  [2, 0.73],
  [3, 0.29],
  [3, 0.87],
  [4, 0.11],
  [4, 0.52],
  [4, 0.86],
  [5, 0.55],
  [6, 0.78],
].map(([i, p]) => boundaries[i] + Math.floor((boundaries[i + 1] - boundaries[i]) * p));
writeFileSync(join(out, 'cuts.json'), JSON.stringify({ fps, length, cuts, samples }, null, 2) + '\n');
const serveUrl = await bundle({ entryPoint: resolve('src/index.tsx') });
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || null;
const browser = await openBrowser('chrome', { browserExecutable });
const threads = Math.max(
  1,
  Math.min(6, Math.floor(availableParallelism() / 2), Number(process.env.PV_THREADS) || 5),
);
const sheet = join(out, 'storyboard.jpg');
const mosaic = 'scale=480:270:flags=lanczos,tile=3x4:padding=5:margin=5:color=0x142932';
try {
  const ctx = { serveUrl, puppeteerInstance: browser, browserExecutable };
  const composition = await selectComposition({ ...ctx, id: 'IllustrationPV' });
  if (composition.durationInFrames !== length) throw Error('Timeline mismatch');
  const settings = { ...ctx, composition, imageFormat: 'jpeg', jpegQuality: 97, overwrite: true };
  if (mode === 'preview') {
    const dir = join(out, 'frames');
    mkdirSync(dir, { recursive: true });
    let i = 0;
    const worker = async () => {
      while (i < samples.length) {
        const k = i++;
        await renderStill({
          ...settings,
          frame: samples[k],
          scale: 0.5,
          output: join(dir, String(k).padStart(2, '0') + '.jpg'),
        });
      }
    };
    await Promise.all(Array.from({ length: Math.min(threads, 4) }, worker));
    ff([
      '-v',
      'error',
      '-framerate',
      '1',
      '-i',
      join(dir, '%02d.jpg'),
      '-vf',
      mosaic,
      '-frames:v',
      '1',
      '-q:v',
      '2',
      sheet,
    ]);
  } else {
    let old = -1;
    const path = join(out, 'PV.mp4');
    await renderMedia({
      ...settings,
      outputLocation: path,
      codec: 'h264',
      crf: 16,
      pixelFormat: 'yuv420p',
      audioCodec: 'aac',
      audioBitrate: '256k',
      concurrency: threads,
      onProgress: ({ progress }) => {
        const n = Math.floor(progress * 10);
        if (n > old) {
          console.log(n * 10 + '%');
          old = n;
        }
      },
    });
    const streams = probe(path),
      v = streams.find((x) => x.codec_type === 'video'),
      a = streams.find((x) => x.codec_type === 'audio');
    if (
      !v ||
      v.codec_name !== 'h264' ||
      +v.nb_frames !== length ||
      v.width !== 1920 ||
      v.height !== 1080 ||
      v.r_frame_rate !== '30/1' ||
      Boolean(a) !== audible ||
      (a && (a.codec_name !== 'aac' || Math.abs(+a.duration - length / fps) > 0.08))
    )
      throw Error('Output stream mismatch');
    const stats = ff([
      '-xerror',
      '-i',
      path,
      '-vf',
      'blackdetect=d=0.1:pic_th=0.9,freezedetect=n=-55dB:d=0.55',
      ...(a ? ['-af', 'volumedetect'] : []),
      '-f',
      'null',
      '-',
    ]).stderr;
    const notices = stats
      .split(/\r?\n/)
      .filter((x) => /freeze_|black_start|mean_volume|max_volume/.test(x));
    writeFileSync(join(out, 'report.json'), JSON.stringify({ streams, cuts, notices }, null, 2) + '\n');
    if (a && notices.some((x) => /max_volume: (-inf|-9[01]\.)/.test(x)))
      throw Error('Silent audio. Check your track.');
    const pick = (arr) => "select='" + arr.map((x) => 'eq(n,' + x + ')').join('+') + "'";
    ff([
      '-v',
      'error',
      '-i',
      path,
      '-vf',
      pick(samples) + ',' + mosaic,
      '-frames:v',
      '1',
      '-q:v',
      '2',
      sheet,
    ]);
    ff([
      '-v',
      'error',
      '-i',
      path,
      '-vf',
      pick(samples.slice(-1)),
      '-frames:v',
      '1',
      '-q:v',
      '1',
      join(out, 'cover.jpg'),
    ]);
    console.log(path, notices.join('\n'));
  }
  console.log(sheet);
} finally {
  await browser.close({ silent: true });
}
