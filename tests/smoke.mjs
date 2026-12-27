import test from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { timing, validate } from '../illustration-pv/assets/studio/tools/plan.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const beats = [7, 1, 4, 4, 4, 4, 4];
const call = (script, ...args) =>
  spawnSync(process.execPath, [script, ...args], { cwd: root, windowsHide: true, encoding: 'utf8' });
test('absolute beat boundaries stay on the requested BPM', () => {
  assert.deepEqual(timing({ bpm: 120, beats }).boundaries, [0, 105, 120, 180, 240, 300, 360, 420]);
  assert.equal(timing({ bpm: 140, beats }).length, 360);
  assert.equal(timing({ bpm: 137, beats }).length, Math.round((28 * 60 * 30) / 137));
  assert.throws(() => timing({ bpm: 0, beats }));
  assert.throws(() => timing({ bpm: 120, beats: [2, 3] }));
});
test('a fresh installation creates an isolated, editable project without overwriting files', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'illustration-pv-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dest = join(dir, 'skills'),
    work = join(dir, '空 白'),
    entry = join(dest, 'illustration-pv', 'scripts', 'create.mjs');
  const a = call('install.mjs', '--dest', dest);
  assert.equal(a.status, 0, a.stderr);
  assert.notEqual(call('install.mjs', '--dest', dest).status, 0);
  const bad = call(entry, work, '--demo', '--focus', '1.3,0.5');
  assert.notEqual(bad.status, 0);
  assert.equal(existsSync(work), false);
  const r = call(entry, work, '--demo', '--title', '春风');
  assert.equal(r.status, 0, r.stderr);
  const config = join(work, 'pv.json');
  const pv = JSON.parse(readFileSync(config, 'utf8'));
  assert.equal(pv.title, '春风');
  assert.equal(validate(pv).length, 420);
  assert.throws(() => validate({ ...pv, title: '' }));
  assert.throws(() => validate({ ...pv, motion: [-1, 0] }));
  assert.equal(existsSync(join(work, 'src', 'Shots.tsx')), true);
  assert.equal(existsSync(join(work, 'public', 'music.wav')), false);
  writeFileSync(config, 'keep');
  assert.notEqual(call(entry, work, '--demo').status, 0);
  assert.equal(readFileSync(config, 'utf8'), 'keep');
  const art = resolve(root, 'docs', 'poster.jpg'),
    flat = join(dir, 'flat');
  const image = call(entry, flat, '--input', art, '--bpm', '140');
  assert.equal(image.status, 0, image.stderr);
  const metadata = JSON.parse(readFileSync(join(flat, 'media.json'), 'utf8'));
  assert.equal(metadata.kind, 'still');
  assert.equal(metadata.width, 1920);
  assert.equal(metadata.height, 1080);
  assert.equal(existsSync(join(flat, 'public', 'still.png')), true);
});

import { choose, styles, direct } from '../illustration-pv/scripts/direct.mjs';
import { selectSamples } from '../illustration-pv/assets/studio/tools/plan.mjs';
test('the edit and shot preview follow the scene, including long holds and short cuts', () => {
  const rows = [
    ['summer', 7, 420],
    ['pond', 6, 450],
    ['rain', 5, 480],
    ['snow', 4, 500],
    ['speed', 9, 288],
    ['neon', 8, 366],
    ['quiet', 5, 375],
  ];
  for (const [style, n, frames] of rows) {
    const { pv } = direct({ flags: { style } });
    const next = validate(pv);
    assert.equal(next.layout.length, n);
    assert.equal(next.length, frames);
    const board = selectSamples(pv, next);
    assert.equal(new Set(board).size, 12);
    for (const [i, start] of next.boundaries.slice(0, -1).entries())
      assert(board.some((f) => f >= start && f < next.boundaries[i + 1]));
    assert.equal(validate(direct({ flags: { style, seconds: '11.3' } }).pv).length, 339);
  }
  assert.equal(
    styles.rain.shots.some((x) => x.effects.includes('rain')),
    true,
  );
  assert.equal(
    styles.snow.shots.some((x) => x.effects.includes('rain')),
    false,
  );
});
test('semantic input overrides palette and manual settings take priority', () => {
  const scan = {
    stats: { cool: 0.6, night: 0.57, blue: 0.5, gold: 0.12 },
    palette: [],
    focus: [0.6, 0.4],
    detail: [0.5, 0.6],
    motion: [0.9, 0.5],
  };
  assert.equal(choose(scan.stats).style, 'rain');
  assert.equal(choose(scan.stats, ['积雪']).style, 'snow');
  assert.equal(choose({}).style, 'quiet');
  const { pv } = direct({
    flags: { style: 'pond', focus: '0.4,0.27' },
    scan,
    brief: { tags: ['雪'], omitEffects: ['petals'] },
  });
  assert.equal(pv.style, 'pond');
  assert.deepEqual(pv.focus, [0.4, 0.27]);
  assert.deepEqual(pv.motion, scan.motion);
  assert(!pv.shots.some((s) => s.effects.includes('petals')));
  assert.throws(() => validate({ ...pv, beats: [2] }));
  assert.throws(() => validate({ ...pv, zones: { window: [0.7, 0.6, 0.45, 0.5] } }));
  assert.throws(() =>
    validate({ ...pv, shots: pv.shots.map((s) => ({ ...s, transition: 'invalid' })) }),
  );
  assert.throws(() => direct({ flags: { style: 'outside' } }));
});
test('dry run inspects actual pixels without writing a project or inferring from filenames', (t) => {
  const tmp = mkdtempSync(join(tmpdir(), 'pv-scan-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const dst = join(tmp, 'untouched');
  for (const [color, want] of [
    ['0xff7711', 'summer'],
    ['0x808080', 'quiet'],
  ]) {
    const png = join(tmp, 'snow.png');
    const result = spawnSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'lavfi',
        '-i',
        'color=c=' + color + ':s=144x128',
        '-frames:v',
        '1',
        png,
      ],
      { windowsHide: true },
    );
    assert.equal(result.status, 0);
    const check = call('illustration-pv/scripts/create.mjs', dst, '--input', png, '--plan-only');
    assert.equal(check.status, 0, check.stderr);
    assert.equal(JSON.parse(check.stdout).pv.style, want);
    assert.equal(existsSync(dst), false);
  }
});
