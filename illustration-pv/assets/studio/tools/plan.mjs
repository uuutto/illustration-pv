export const fps = 30;
export const names = ['open', 'accent', 'sky', 'panels', 'print', 'return', 'title'];
export function timing(pv) {
  const { bpm, beats } = pv;
  if (!Number.isFinite(bpm) || bpm < 40 || bpm > 240) throw Error('bpm must be 40–240.');
  if (
    !Array.isArray(beats) ||
    beats.length !== names.length ||
    beats.some((v) => !Number.isFinite(v) || v < 1 || v > 32)
  )
    throw Error('Use 7 beat counts in [1,32].');
  let total = 0;
  const boundaries = [0, ...beats.map((v) => Math.round(((total += v) * 60 * fps) / bpm))];
  const length = boundaries[boundaries.length - 1];
  if (length > fps * 60) throw Error('Keep the edit within 60 seconds.');
  return { length, boundaries };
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
  return t;
}
