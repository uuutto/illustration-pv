import { listen } from './scan.mjs';
import { names } from '../assets/studio/tools/plan.mjs';
const preset = (bpm, title, subtitle, opening, answer, stamp, print, palette, music, list) => ({
  bpm,
  title,
  subtitle,
  opening,
  answer,
  stamp,
  print,
  music,
  palette: Object.fromEntries(
    ['ink', 'paper', 'accent', 'sun', 'sky'].map((k, i) => [k, '#' + palette.split(' ')[i]]),
  ),
  beats: list.map((row) => row[1]),
  shots: list.map(
    ([id, _, target = 'focus', zoom = [1, 1], transition = 'cut', effects = '', text = '']) => ({
      id,
      target,
      zoom,
      transition,
      effects: effects.split(' ').filter(Boolean),
      text,
    }),
  ),
});
export const styles = {
  summer: preset(
    120,
    '风的回声',
    'ECHOES OF WIND',
    '風が吹いた。',
    '君が振り向いた。',
    '夏',
    'GLANCE',
    '102e3b fff7e6 f55227 ffb11a 0b8ca4',
    '明快的吉他、钢琴与鼓，换景前留一拍过门。',
    names.map((s, i) => [s, [7, 1, 4, 4, 4, 4, 4][i]]),
  ),
  rain: preset(
    75,
    '雨落灯下',
    'AFTER RAIN',
    '雨落在窗上。',
    '灯还亮着。',
    '雨',
    'RAINFALL',
    '0a172b fff0cd e3925d f9c184 5798bb',
    '近距离钢琴和轻鼓刷，收束在一枚带混响的和弦。',
    [
      ['establish', 4, 'motion', [1.04, 1.24], 'fade', 'rain bokeh', 'opening'],
      ['close', 4, 'detail', [1.89, 2.18], 'dissolve', 'bokeh steam'],
      ['travel', 4, 'motion', [1.47, 1.64], 'dissolve', 'rain glow', 'answer'],
      ['portrait', 4, 'focus', [1.32, 1.85], 'dissolve', 'rain bokeh'],
      ['finale', 4, 'focus', [1.35, 1.15], 'dissolve', 'rain glow'],
    ],
  ),
  pond: preset(
    80,
    '水面来风',
    'A PASSING BREEZE',
    '风从水面来。',
    '微光落在身旁。',
    '风',
    'RIPPLE',
    '123834 fdf6d6 dba451 f4da8a 73b6a1',
    '清亮的木吉他和木管，轻拨弦与自然停顿。',
    [
      ['establish', 4, 'motion', [1.02, 1.12], 'fade', 'glow motes', 'opening'],
      ['water', 3, 'motion', [1.3, 1.68], 'dissolve', 'ripples fireflies'],
      ['travel', 3, 'detail', [1.48, 1.21], 'veil', 'petals glow'],
      ['portrait', 4, 'focus', [1.25, 1.62], 'dissolve', 'motes petals', 'answer'],
      ['water', 2, 'motion', [1.38, 1.19], 'veil', 'fireflies ripples'],
      ['finale', 4, 'focus', [1.2, 1.08], 'dissolve', 'fireflies petals glow'],
    ],
  ),
  snow: preset(
    72,
    '薄暮初雪',
    'FIRST SNOW',
    '雪落得很轻。',
    '脚步慢了下来。',
    '雪',
    'DUSK',
    '112036 e8f5ff d9a78d ffd5a9 98bdcf',
    '低音弦乐与少量钟琴，长音之间留出空间。',
    [
      ['establish', 6, 'motion', [1.04, 1.2], 'fade', 'snow mist', 'opening'],
      ['portrait', 5, 'focus', [1.34, 1.88], 'dissolve', 'snow breath'],
      ['travel', 5, 'detail', [1.45, 1.12], 'dissolve', 'mist snow glow', 'answer'],
      ['finale', 4, 'focus', [1.24, 1.06], 'veil', 'snow'],
    ],
  ),
  speed: preset(
    150,
    '越过风线',
    'OFF THE LINE',
    '风向已定。',
    '现在，出发。',
    '速',
    'OVERTAKE',
    '0e1722 fffcea efff43 ffa532 50d8f3',
    '干净的鼓和切分低音，短促吉他重音，最后一拍定格。',
    [
      ['ignite', 3, 'focus', [1.6, 1.17], 'cut', 'streak', 'opening'],
      ['punch', 1, 'detail', [1.8, 2.4], 'slash', 'dust'],
      ['punch', 1, 'motion', [1.62, 2.02], 'cut', 'streak'],
      ['bank', 3, 'focus', [1.17, 1.75], 'slash', 'streak dust'],
      ['split', 4, 'motion', [1.25, 1.42], 'flash', 'streak', 'answer'],
      ['punch', 2, 'detail', [2.08, 1.3], 'cut', 'dust'],
      ['bank', 3, 'motion', [1.13, 1.85], 'slash', 'streak'],
      ['poster', 3, 'focus', [1.56, 1.12], 'cut', 'dust'],
      ['finale', 4, 'focus', [1.25, 1.15], 'slash', 'streak'],
    ],
  ),
  neon: preset(
    128,
    '夜色信号',
    'NIGHT SIGNAL',
    '城市还没睡。',
    '信号穿过夜色。',
    '夜',
    'SIGNAL',
    '0a0b20 f2f1ff fd568c c798ff 4df2ff',
    '电子合成器、短促低音与切分鼓，过门留一个空拍。',
    [
      ['scan', 4, 'motion', [1.08, 1.26], 'fade', 'lines bokeh', 'opening'],
      ['punch', 2, 'detail', [1.48, 2.1], 'signal', 'glitch'],
      ['portrait', 4, 'focus', [1.7, 1.23], 'signal', 'lines glow'],
      ['split', 4, 'motion', [1.44, 1.2], 'slash', 'glitch', 'answer'],
      ['scan', 3, 'detail', [1.3, 1.8], 'cut', 'lines bokeh'],
      ['bank', 2, 'motion', [1.25, 1.47], 'signal', 'streak'],
      ['poster', 3, 'focus', [1.5, 1.2], 'signal', 'lines'],
      ['finale', 4, 'focus', [1.27, 1.12], 'signal', 'lines glow'],
    ],
  ),
  quiet: preset(
    96,
    '光的片刻',
    'STILL LIGHT',
    '光停了一会。',
    '这一刻很安静。',
    '光',
    'LIGHT',
    '182331 fbf4e4 e6ae82 ffcc92 83a8bc',
    '温和的钢琴和吉他，旋律克制。',
    [
      ['establish', 5, 'focus', [1.02, 1.16], 'fade', 'motes', 'opening'],
      ['close', 3, 'detail', [1.45, 1.86], 'dissolve', 'glow'],
      ['travel', 4, 'motion', [1.21, 1.17], 'dissolve', 'motes', 'answer'],
      ['portrait', 4, 'focus', [1.24, 1.55], 'dissolve', 'glow'],
      ['finale', 4, 'focus', [1.16, 1.06], 'dissolve', 'motes'],
    ],
  ),
};
export function choose(stats, tags = []) {
  const labels = tags.join(' ').toLowerCase();
  const vocab = {
    speed: /赛道|赛车|竞速|冲刺|racing|sprint|motorsport/,
    snow: /雪|冬日|snow|blizzard/,
    neon: /霓虹|赛博|故障|neon|cyberpunk/,
    rain: /雨|水滴|rain|drizzle/,
    pond: /荷塘|池塘|水面|涟漪|lotus|pond|lily/,
    summer: /盛夏|夏日|活泼|summer|pop art/,
    quiet: /平静|暮海|安静|quiet|calm/,
  };
  for (const [style, test] of Object.entries(vocab))
    if (test.test(labels)) return { style, origin: 'tags', reason: '采用看图后给出的场景标签。' };
  if (!stats) return { style: 'summer', origin: 'demo', reason: '保留示例原始节奏。' };
  const s = stats;
  const rules = [
    [
      'neon',
      s.night > 0.34 && s.pink > 0.021 && s.blue + s.cyan > 0.11,
      '暗部占比较大，洋红与蓝青发光区同时出现。',
    ],
    [
      'speed',
      (s.lemon > 0.008 && s.edge > 0.065 && s.black > 0.18) || (s.energy > 0.078 && s.edge > 0.11),
      '高反差亮色与深色硬边，或画面变化强。',
    ],
    [
      'pond',
      s.light > 0.38 && s.green > 0.075 && s.muted > 0.45,
      '自然绿色和低饱和亮面，适合轻柔的水岸运镜。',
    ],
    [
      'snow',
      s.muted > 0.75 &&
        s.cool > 0.15 &&
        s.pale > 0.08 &&
        s.top > s.light + 0.04 &&
        (s.edge > 0.045 || s.light > 0.68),
      '偏冷、低饱和且上方明亮，适合冬日氛围。',
    ],
    [
      'rain',
      s.night > 0.37 && s.cool > 0.28 && s.blue > 0.12 && s.gold > 0.018,
      '暗蓝背景和暖色点光，适合窗边夜景。',
    ],
    [
      'summer',
      s.light > 0.37 && s.chroma > 0.165 && s.gold + s.cyan > 0.12,
      '明亮且色彩对比鲜明，适合暖色快切。',
    ],
  ];
  const ok = rules.find(([_, v]) => v);
  return ok
    ? { style: ok[0], reason: ok[2], origin: 'pixels' }
    : { style: 'quiet', reason: '特征不够明确，使用中性慢镜头。', origin: 'fallback' };
}

export function direct({ flags, brief = {}, scan, music, offset = 0 }) {
  if (brief.tags && (!Array.isArray(brief.tags) || brief.tags.some((x) => typeof x !== 'string')))
    throw Error('tags must be an array of strings.');
  if (brief.shots && (!Array.isArray(brief.shots) || !Array.isArray(brief.beats)))
    throw Error('Give each custom shot a beat count.');
  const forced = flags.style ?? brief.style ?? 'auto';
  const choice =
    forced === 'auto'
      ? choose(scan?.stats, brief.tags ?? [])
      : { style: forced, origin: 'explicit', reason: '按指定的风格编排。' };
  if (!Object.hasOwn(styles, choice.style))
    throw Error('Unknown style. Choose auto or ' + Object.keys(styles).join(', '));
  const base = structuredClone(styles[choice.style]),
    p = base;
  const audio = music ? listen(music, offset, p.bpm) : null;
  const manual = flags.bpm ?? brief.bpm,
    near = audio?.reliable && Math.abs(audio.bpm - p.bpm) <= p.bpm * 0.27;
  const bpm = Number(manual ?? (near ? audio.bpm : p.bpm));
  const duration = flags.seconds ?? brief.seconds;
  const point = (name, fallback) =>
    flags[name] !== undefined
      ? flags[name].split(',').map((n) => (n.trim() ? Number(n) : NaN))
      : (brief[name] ?? scan?.[name] ?? fallback);
  const pv = {
    ...p,
    style: choice.style,
    bpm,
    volume: brief.volume ?? 0.9,
    focus: point('focus', [0.55, 0.28]),
    detail: point('detail', [0.49, 0.59]),
    motion: point('motion', [0.77, 0.68]),
    intensity: Number(flags.intensity ?? brief.intensity ?? 1),
    zones: brief.zones ?? {},
    palette: { ...p.palette, ...brief.palette },
  };
  if (scan && choice.style !== 'summer' && !brief.palette?.accent) {
    const color = scan.palette.find((hex) => {
      const rgb = hex
        .slice(1)
        .match(/../g)
        .map((z) => parseInt(z, 16));
      return Math.max(...rgb) > 159 && Math.max(...rgb) - Math.min(...rgb) > 62;
    });
    if (color && ['quiet', 'rain', 'pond', 'snow'].includes(choice.style)) pv.palette.accent = color;
  }
  if (flags.demo && choice.style === 'summer')
    Object.assign(pv, {
      title: '海风来信',
      subtitle: 'LETTERS FROM THE SEA',
      opening: '海风绕过灯塔。',
      answer: '带回远方的信。',
      stamp: '海',
      print: 'SEABREEZE',
    });
  for (const key of ['title', 'subtitle', 'opening', 'answer', 'stamp', 'print'])
    pv[key] = flags[key] ?? brief[key] ?? pv[key];
  if (brief.shots) pv.shots = brief.shots;
  if (brief.beats) pv.beats = brief.beats;
  const autoTrim =
    duration === undefined &&
    audio &&
    audio.seconds < (pv.beats.reduce((x, y) => x + y, 0) * 60) / bpm - 1 / 30 &&
    manual === undefined &&
    !brief.beats &&
    audio.seconds >= 6;
  if (duration !== undefined || autoTrim) {
    const secs = duration !== undefined ? Number(duration) : Math.floor(audio.seconds * 30) / 30;
    if (!(secs >= 4 && secs <= 60)) throw Error('Use an edit length in [4,60] seconds.');
    const ratio = (secs * bpm) / 60 / pv.beats.reduce((x, y) => x + y, 0);
    pv.beats = pv.beats.map((n) => +(n * ratio).toFixed(6));
  }
  if (
    brief.omitEffects &&
    (!Array.isArray(brief.omitEffects) || brief.omitEffects.some((k) => typeof k !== 'string'))
  )
    throw Error('omitEffects expects a list of effect names.');
  if (Array.isArray(brief.omitEffects))
    pv.shots = pv.shots.map((s) => ({
      ...s,
      effects: s.effects.filter((e) => !brief.omitEffects.includes(e)),
    }));
  const decision = {
    ...choice,
    tags: brief.tags ?? [],
    notes: brief.notes ?? '',
    analysis: scan,
    tempoSource: manual !== undefined ? 'explicit' : near ? 'audio' : 'style',
    bpm,
    autoTrim: Boolean(autoTrim),
    audio,
    music: p.music,
    subject: brief.subject ?? '保留输入中已有动作。',
    checks: ['复核主体与遮挡', '核对局部效果位置', '检查片尾与切点'],
  };
  return { pv, decision };
}
