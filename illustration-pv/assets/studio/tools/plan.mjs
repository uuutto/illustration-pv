export const fps = 30;
export const names = ['open', 'accent', 'sky', 'panels', 'print', 'return', 'title'];
export const ids = [
  'establish',
  'close',
  'travel',
  'portrait',
  'water',
  'finale',
  'ignite',
  'punch',
  'bank',
  'split',
  'poster',
  'scan',
];
export const fx = [
  'glow',
  'rain',
  'bokeh',
  'mist',
  'snow',
  'steam',
  'breath',
  'fireflies',
  'ripples',
  'motes',
  'petals',
  'streak',
  'dust',
  'glitch',
  'lines',
];
export const transitions = ['fade', 'cut', 'dissolve', 'veil', 'flash', 'signal', 'slash'];
export const classic = (pv) =>
  !pv.shots || (pv.shots.length === names.length && pv.shots.every((s, i) => s.id === names[i]));
export function timing(pv) {
  const { bpm, beats } = pv;
  if (!Number.isFinite(bpm) || bpm < 40 || bpm > 240) throw Error('bpm must be 40–240.');
  if (
    !Array.isArray(beats) ||
    beats.length !== (pv.shots?.length ?? names.length) ||
    beats.length < 2 ||
    beats.length > 12 ||
    beats.some((v) => !Number.isFinite(v) || v <= 0 || v > 240)
  )
    throw Error('Provide one positive beat count per shot (2–12 shots).');
  let total = 0;
  const boundaries = [0, ...beats.map((v) => Math.round(((total += v) * 60 * fps) / bpm))];
  const length = boundaries[boundaries.length - 1];
  if (boundaries.some((v, i) => i > 0 && v - boundaries[i - 1] < 3))
    throw Error('Allow at least three frames per cut.');
  if (length > fps * 60) throw Error('Keep the edit within 60 seconds.');
  return { length, boundaries, layout: pv.shots?.map((s) => s.id) ?? names };
}
export function validate(pv) {
  const t = timing(pv);
  for (const [key, limit] of Object.entries({
    title: 12,
    subtitle: 26,
    opening: 10,
    answer: 10,
    stamp: 1,
    print: 14,
  })) {
    const s = pv[key];
    if (typeof s !== 'string' || !s.trim() || /[\r\n]/.test(s) || [...s].length > limit)
      throw Error(key + ' needs 1–' + limit + ' characters on one line.');
  }
  for (const key of ['focus', 'detail', 'motion']) {
    const v = pv[key];
    if (!Array.isArray(v) || v.length !== 2 || v.some((n) => !Number.isFinite(n) || n < 0 || n > 1))
      throw Error(key + ' must be [x, y] normalized to the original canvas, from 0 to 1.');
  }
  for (const key of ['ink', 'paper', 'accent', 'sun', 'sky']) {
    if (!/^#[a-f0-9]{6}$/i.test(pv.palette?.[key])) throw Error('Bad hex color: ' + key);
  }
  if (!Number.isFinite(pv.volume) || pv.volume < 0 || pv.volume > 1)
    throw Error('volume must be between 0 and 1.');
  if (pv.shots) {
    if (
      !Array.isArray(pv.shots) ||
      !Number.isFinite(pv.intensity) ||
      pv.intensity < 0 ||
      pv.intensity > 2
    )
      throw Error('Expected shots and intensity in [0,2].');
    const old = classic(pv);
    for (const s of pv.shots) {
      if (!old && !ids.includes(s.id)) throw Error('Unknown shot ' + s.id);
      if (
        !['focus', 'detail', 'motion'].includes(s.target) ||
        !transitions.includes(s.transition) ||
        !Array.isArray(s.effects) ||
        s.effects.some((e) => !fx.includes(e))
      )
        throw Error('Invalid target, transition or effect: ' + s.id);
      if (
        !Array.isArray(s.zoom) ||
        s.zoom.length !== 2 ||
        s.zoom.some((n) => !Number.isFinite(n) || n < 1 || n > 4)
      )
        throw Error('Zoom range is 1–4.');
      if (s.text && !['opening', 'answer'].includes(s.text)) throw Error('Unknown text field');
    }
    for (const [k, p] of Object.entries(pv.zones ?? {})) {
      if (
        !['steam', 'breath', 'water', 'lamp', 'protect', 'window'].includes(k) ||
        !Array.isArray(p) ||
        p.length !== (['protect', 'window'].includes(k) ? 4 : 2) ||
        p.some((x) => !Number.isFinite(x) || x < 0 || x > 1)
      )
        throw Error('Invalid effect zone: ' + k);
      if (p.length === 4 && (!p[2] || !p[3] || p[0] + p[2] > 1.000001 || p[1] + p[3] > 1.000001))
        throw Error('Rectangle outside the source: ' + k);
    }
  }
  return t;
}

// Every shot gets a sample. Short cuts and long holds share the same 12-frame board.
export function selectSamples(pv, t) {
  const { boundaries: b } = t;
  if (classic(pv))
    return [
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
    ].map(([i, p]) => b[i] + Math.floor((b[i + 1] - b[i]) * p));
  const counts = t.layout.map(() => 1);
  for (let n = counts.length; n < 12; n++) {
    const widths = counts.map((v, i) => (b[i + 1] - b[i]) / v);
    counts[widths.indexOf(Math.max(...widths))]++;
  }
  const samples = counts.flatMap((count, i) =>
    Array.from({ length: count }, (_, k) => b[i] + Math.floor(((b[i + 1] - b[i]) * (k + 0.66)) / count)),
  );
  if (new Set(samples).size !== 12) throw Error('Extend very short cuts to build the preview.');
  return samples;
}
