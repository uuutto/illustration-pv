import { spawnSync } from 'node:child_process';

const side = 96;
const round = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
function decode(args) {
  const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', ...args, 'pipe:1'], {
    windowsHide: true,
    maxBuffer: 8 * 1024 * 1024,
  });
  if (r.error || r.status || !r.stdout.length)
    throw Error('Could not sample source. ' + (r.error?.message ?? r.stderr.toString().slice(-240)));
  return r.stdout;
}
function colors(path, clip) {
  const a = decode([
    '-i',
    path,
    '-map',
    '0:v:0',
    '-an',
    '-vf',
    (clip ? 'fps=3:round=up,' : '') + 'scale=96:96:flags=area',
    '-frames:v',
    clip ? '10' : '1',
    '-f',
    'rawvideo',
    '-pix_fmt',
    'rgba',
  ]);
  const size = side * side * 4;
  if (a.length % size) throw Error('Invalid preview size.');
  return Array.from({ length: a.length / size }, (_, i) => a.subarray(i * size, (i + 1) * size));
}
export function inspect({ source, clip = false, plate, other = [] }) {
  const frames = colors(source, clip);
  for (const next of other) frames.push(colors(next, false)[0]);
  const bg = plate ? colors(plate, false)[0] : null;
  const count = frames.length,
    n = side * side;
  const stats = {
    light: 0,
    night: 0,
    white: 0,
    cool: 0,
    muted: 0,
    chroma: 0,
    green: 0,
    gold: 0,
    blue: 0,
    pink: 0,
    lemon: 0,
    cyan: 0,
    black: 0,
    pale: 0,
    energy: 0,
    edge: 0,
  };
  const swatches = new Map(),
    cells = [];
  let total = 0,
    horizon = 0,
    upper = 0;
  for (let j = 0; j < n; j++) {
    const x = ((j % side) + 0.5) / side,
      y = (Math.floor(j / side) + 0.5) / side,
      off = j * 4;
    const i = Math.floor(count * 0.43),
      a = frames[i][off + 3] / 255;
    const value = (k) => (frames[i][off + k] * a + (1 - a) * (bg ? bg[off + k] : 125)) / 255;
    const r = value(0),
      g = value(1),
      b = value(2),
      hi = Math.max(r, g, b),
      low = Math.min(r, g, b);
    const l = r * 0.26 + g * 0.62 + b * 0.12,
      s = hi - low;
    let movement = 0;
    for (let p = 1; p < count; p++)
      for (let k = 0; k < 4; k++)
        movement +=
          Math.abs(frames[p][off + k] - frames[p - 1][off + k]) / (255 * 4 * Math.max(1, count - 1));
    let edge = 0;
    if (j % side) edge += Math.abs(cells[j - 1].l - l);
    if (j >= side) edge += Math.abs(cells[j - side].l - l);
    const skin = r > g + 0.043 && g > b - 0.007 && g > b * 0.94 && l > 0.35 && l < 0.95 && s < 0.41;
    const weight = bg ? 1 : a;
    cells.push({ x, y, l, edge, skin, s, movement, a: weight });
    total += weight;
    const features = {
      light: l,
      night: l < 0.27,
      white: l > 0.81,
      cool: b > r + 0.037,
      muted: s < 0.16,
      chroma: s,
      green: g > r + 0.018 && g > b + 0.012,
      gold: r > g + 0.055 && g > b + 0.07,
      blue: b > r + 0.12 && b > g + 0.035,
      pink: b > g + 0.16 && r > g + 0.16,
      lemon: r > 0.48 && g > 0.48 && b < 0.29 && Math.abs(r - g) < 0.17,
      cyan: g > r + 0.14 && b > r + 0.17,
      black: l < 0.12,
      pale: l > 0.58 && s < 0.15,
      energy: movement,
      edge,
    };
    for (const key in features) stats[key] += Number(features[key]) * weight;
    if (y < 0.33) {
      upper += weight;
      horizon += l * weight;
    }
    const key = [r, g, b].map((t) => Math.round(t * 6)).join(',');
    const v = swatches.get(key) ?? [0, 0, 0, 0];
    v[0] += weight;
    v[1] += r * weight;
    v[2] += g * weight;
    v[3] += b * weight;
    swatches.set(key, v);
  }
  if (total < n * 0.003) throw Error('No visible subject in the sample. Check transparency.');
  for (const k in stats) stats[k] = round(stats[k] / total);
  stats.top = round(horizon / Math.max(1, upper));
  const hex = (x) =>
    Math.round(255 * clamp(x))
      .toString(16)
      .padStart(2, '0');
  const palette = [...swatches.values()]
    .filter((v) => v[0] > total * 0.005)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 10)
    .map(
      (v) =>
        '#' +
        v
          .slice(1)
          .map((x) => hex(x / v[0]))
          .join(''),
    );
  const patches = [];
  for (let row = 1; row <= 10; row++)
    for (let col = 1; col <= 10; col++) {
      const px = col * 8 + 4,
        py = row * 8 + 4;
      let skin = 0,
        texture = 0,
        movement = 0,
        light = 0;
      for (let dy = -7; dy <= 7; dy++)
        for (let dx = -7; dx <= 7; dx++) {
          const v = cells[(py + dy) * side + (px + dx)];
          const w = v.a * (1 - (dx * dx + dy * dy) / 125);
          texture += w * (v.edge + 0.06 * v.s);
          skin += w * Number(v.skin);
          movement += w * v.movement;
          light += w * v.l;
        }
      patches.push({ x: px / side, y: py / side, skin, texture, movement, light });
    }
  const max = (k) => Math.max(1, ...patches.map((p) => p[k]));
  const scale = { skin: max('skin'), texture: max('texture'), movement: max('movement') };
  const chosen = [];
  for (const role of ['focus', 'detail', 'motion']) {
    let best = -Infinity,
      pos;
    for (const p of patches) {
      const dx = p.x - 0.5,
        dy = p.y - (role === 'focus' ? 0.32 : 0.61);
      const far = Math.min(1, ...chosen.map(([x, y]) => Math.hypot(p.x - x, p.y - y) / 0.38));
      const texture = p.texture / scale.texture,
        skin = p.skin / scale.skin,
        moving = p.movement / scale.movement;
      const score =
        role === 'focus'
          ? texture * 0.72 + skin * 1.04 + moving * 0.06 - 2.6 * dy * dy - 1.33 * dx * dx
          : texture * 0.81 +
            moving * (role === 'motion' ? 0.87 : 0.2) +
            skin * 0.12 +
            far * 0.86 -
            1.14 * dy * dy -
            (role === 'detail' ? dx * 0.35 : -dx * 0.36);
      if (score > best && far > 0.64) {
        best = score;
        pos = [round(p.x), round(p.y)];
      }
    }
    chosen.push(pos);
  }
  return { samples: count, stats, palette, focus: chosen[0], detail: chosen[1], motion: chosen[2] };
}

// Estimate percussive pulse. Sparse or ambiguous sources leave the director's tempo intact.
export function listen(track, offset = 0, preferred = 100) {
  const bytes = decode([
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
    '8000',
    '-ac',
    '1',
    '-f',
    's16le',
  ]);
  const step = 80,
    flux = [],
    onsets = [];
  let previous = 0;
  for (let i = 0; i + 2 * step <= bytes.length; i += 2 * step) {
    let e = 0,
      high = 0;
    for (let j = i; j < i + 2 * step; j += 2) {
      const v = bytes.readInt16LE(j) / 32768;
      high += Math.abs(v - previous);
      previous = v;
      e += v * v;
    }
    flux.push(Math.log(1 + Math.sqrt(e / step) * 40 + (high / step) * 110));
  }
  const delta = flux.map((x, i) => Math.max(0, x - (flux[i - 2] ?? x)));
  const gate = (delta.reduce((a, b) => a + b, 0) / Math.max(1, delta.length)) * 2.5;
  for (let i = 2; i < delta.length - 2; i++) {
    if (
      delta[i] > Math.max(0.045, gate) &&
      delta[i] >= Math.max(...delta.slice(i - 2, i + 3)) &&
      i - (onsets.at(-1) ?? -12) >= 9
    )
      onsets.push(i);
  }
  let best = { score: 0, bpm: null, phase: 0 };
  if (onsets.length >= 6)
    for (let bpm = 60; bpm <= 184; bpm++) {
      const period = 6000 / bpm;
      let a = 0,
        b = 0,
        total = 0;
      for (const i of onsets) {
        const weight = Math.min(delta[i], gate * 4 + 0.2),
          angle = (2 * Math.PI * i) / period;
        a += weight * Math.cos(angle);
        b += weight * Math.sin(angle);
        total += weight;
      }
      const phase = (Math.atan2(b, a) / (2 * Math.PI)) * period;
      const clarity = Math.hypot(a, b) / Math.max(total, 0.001);
      let xcorr = 0,
        a2 = 0,
        b2 = 0;
      const lag = Math.round(period);
      for (let k = lag; k < delta.length; k++) {
        const x = delta[k],
          y = delta[k - lag];
        xcorr += x * y;
        a2 += x * x;
        b2 += y * y;
      }
      const repeat = xcorr / Math.sqrt(Math.max(0.00001, a2 * b2));
      const score =
        (0.42 * clarity + 0.58 * repeat) * (0.75 + 0.25 * Math.exp(-Math.abs(bpm - preferred) / 22));
      if (score > best.score) best = { score: round(score), bpm, phase: round(phase / 100) };
    }
  return {
    seconds: round(bytes.length / 16000),
    ...best,
    reliable: best.score >= 0.63 && onsets.length >= 8,
    accents: onsets.map((x) => x / 100),
  };
}
