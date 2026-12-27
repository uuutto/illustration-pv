import React from 'react';
import { AbsoluteFill } from 'remotion';
import { W, H, c, box, noise, clamp, Glow } from './Canvas';
import config from '../pv.json';
export type Crop = { left: number; top: number; w: number; h: number };
export type Cut = {
  id: string;
  target: string;
  zoom: number[];
  transition: string;
  effects: string[];
  text?: string;
};
export type View = { f: number; u: number; rect: Crop; cut: Cut };
export const pv = config as typeof config & {
  style: string;
  intensity: number;
  zones: Record<string, number[]>;
  shots: Cut[];
};
export const track = (rect: Crop, pt: number[]) => [
  pt[0] * rect.w + rect.left,
  pt[1] * rect.h + rect.top,
];
const mod = (x: number, m: number) => ((x % m) + m) % m;
export function Weather({ f, u, rect, cut }: View) {
  const has = (name: string) => cut.effects.includes(name);
  const k = pv.intensity;
  if (!k || !cut.effects.length) return null;
  const protect = pv.zones.protect;
  const [sx, sy] = track(
    rect,
    protect ? [protect[0] + protect[2] / 2, protect[1] + protect[3] / 2] : pv.focus,
  );
  const pw = protect ? protect[2] * rect.w * 0.75 : Math.min(480, rect.w * 0.138),
    ph = protect ? protect[3] * rect.h * 0.76 : Math.min(412, rect.h * 0.14);
  const avoid =
    'radial-gradient(ellipse ' +
    pw +
    'px ' +
    ph +
    'px at ' +
    sx +
    'px ' +
    sy +
    'px,transparent 0%,#0001 50%,black 100%)';
  const rain = has('rain'),
    snow = has('snow'),
    petals = has('petals');
  const [lx, ly] = track(rect, pv.zones.lamp ?? pv.motion);
  const s = f / 30;
  const [wx, wy] = track(rect, pv.zones.water ?? pv.motion);
  const mask = pv.zones.window;
  const clipPath = mask
    ? 'inset(' +
      (rect.top + rect.h * mask[1]) +
      'px ' +
      (W - rect.left - rect.w * (mask[0] + mask[2])) +
      'px ' +
      (H - rect.top - rect.h * (mask[1] + mask[3])) +
      'px ' +
      (rect.left + rect.w * mask[0]) +
      'px)'
    : undefined;
  const steam = has('steam') && pv.zones.steam,
    breath = has('breath') && pv.zones.breath;
  const origin = steam || breath;
  const [cx, cy] = track(rect, origin || [0, 0]);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden', opacity: Math.min(1, k) }}>
      {has('glow') && (
        <Glow x={lx + 30 * Math.sin(0.77 * s)} y={ly} v={0.28 + 0.09 * Math.sin(s * 1.4)} />
      )}
      <AbsoluteFill style={{ maskImage: avoid }}>
        <AbsoluteFill style={{ clipPath }}>
          {rain && (
            <svg width={W} height={H} viewBox="0 0 1920 1080">
              {Array.from({ length: Math.round(238 * k) }, (_, i) => {
                const d = noise(i + 70),
                  speed = 490 + d * 1250;
                const x = mod(2150 * noise(i + 11) - s * speed * 0.102, 2120) - 100,
                  y = mod(noise(i + 52) * 1220 + s * speed, 1220) - 77;
                const l = 11 + d * d * 51;
                return (
                  <path
                    key={i}
                    d={'M' + x + ' ' + y + 'l' + -l * 0.108 + ' ' + l}
                    stroke={i % 7 ? '#abd9ff' : '#fff6ce'}
                    strokeWidth={0.58 + d * 1.53}
                    strokeLinecap="round"
                    opacity={0.12 + noise(i + 87) * 0.26}
                  />
                );
              })}
              {Array.from({ length: 46 }, (_, i) => {
                const q = noise(774 + i),
                  y =
                    mod(1220 * noise(i + 232) + s * (13 + q * 78) + 28 * Math.sin(s * 1.5 + i), 1260) -
                    82;
                const x = noise(i + 443) * 1932 + Math.cos(y * 0.021 + i) * 2;
                const size = 1.2 + 4 * noise(218 + i);
                return (
                  <g key={i} transform={'translate(' + x + ' ' + y + ')'} opacity={0.47 * q + 0.12}>
                    <path
                      d={'M0 0 q-2 -21 2 ' + (-20 - 65 * q)}
                      fill="none"
                      stroke="#aed9ff"
                      strokeWidth={size / 2}
                      opacity=".27"
                    />
                    <ellipse rx={size} ry={size * 1.6} fill="#061c34" stroke="#93b9d6" strokeWidth={1} />
                    <circle cy={size * 0.7} cx={-0.32 * size} r={size * 0.5} fill="white" />
                  </g>
                );
              })}
            </svg>
          )}
          {has('bokeh') &&
            Array.from({ length: 21 }, (_, i) => {
              const x = mod(2120 * noise(i + 199) + Math.cos(s * 0.4 + i) * 39, 2120) - 85;
              const y = H * (0.22 + noise(i + 181) * 0.6) + Math.sin(i + s * 0.35) * 16;
              const size = 17 + noise(i + 307) * 118;
              const tone = i % 3 ? c.sun : c.sky;
              return (
                <div
                  key={i}
                  style={{
                    ...box(x, y, size, size),
                    borderRadius: '50%',
                    background:
                      'radial-gradient(closest-side,' + tone + '3a,' + tone + '99 83%,transparent)',
                    mixBlendMode: 'screen',
                    filter: 'blur(6px)',
                    opacity: 0.22 + 0.17 * Math.sin(i * 9 + s * 0.89),
                  }}
                />
              );
            })}
        </AbsoluteFill>
        {has('mist') && (
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(ellipse 86% 30% at ' +
                (38 + 36 * Math.sin(s * 0.39)) +
                '% 67%, #dbedff24, transparent),linear-gradient(8deg,#a3bcdd33,transparent 44%)',
            }}
          />
        )}
        {(snow || has('motes') || has('fireflies') || has('dust')) && (
          <svg width={W} height={H}>
            {Array.from({ length: Math.round(k * (snow ? 187 : has('dust') ? 82 : 45)) }, (_, i) => {
              const d = noise(i + 131),
                float = has('fireflies'),
                dust = has('dust'),
                bloom = float && i % 3 === 0;
              const x =
                mod(
                  noise(500 + i) * 2080 +
                    (dust ? -568 : snow ? -34 : 24) * s * (0.42 + 1.7 * d) +
                    Math.cos(i + s * 0.9) * 45,
                  2080,
                ) - 80;
              const y =
                mod(
                  noise(77 + i) * 1230 +
                    (snow ? 1 : -0.24) * (54 + 140 * d) * s +
                    17 * Math.sin(i + s * 1.6),
                  1230,
                ) - 75;
              const size = snow ? 1.5 + Math.pow(d, 5) * 8.7 : 1.6 + 3.7 * d;
              const light = 0.6 + 0.38 * Math.cos(i + 2.4 * s),
                color = snow ? '#f9fcff' : float ? '#fff49f' : i % 2 ? c.sun : c.paper;
              return (
                <g key={i} opacity={light * (snow ? 0.88 : 0.8)}>
                  {bloom && (
                    <circle cx={x} cy={y} r={size * 3.4} fill={color} style={{ filter: 'blur(10px)' }} />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={size}
                    fill={color}
                    style={{ filter: snow && d > 0.87 ? 'blur(3.2px)' : undefined }}
                  />
                </g>
              );
            })}
          </svg>
        )}
        {has('ripples') && pv.zones.water && (
          <svg width={W} height={H}>
            {Array.from({ length: 8 }, (_, i) => {
              const a = mod(s * 0.41 + 0.21 * (i % 2) + noise(185 + Math.floor(i / 2)), 1);
              const x = wx + (noise(76 + Math.floor(i / 2)) - 0.5) * rect.w * 0.54,
                y = wy + (noise(303 + Math.floor(i / 2)) - 0.5) * Math.min(0.11 * rect.h, 220);
              return (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx={a * rect.w * 0.084}
                  ry={a * rect.w * 0.012}
                  strokeWidth={1.6 + 0.7 * (1 - a)}
                  fill="none"
                  stroke={c.paper}
                  opacity={Math.sin(a * Math.PI) * 0.63}
                />
              );
            })}
          </svg>
        )}
        {petals &&
          Array.from({ length: 12 }, (_, i) => {
            const p = mod(s * 0.12 + noise(i + 83), 1),
              x = p * 2330 - 230,
              y = noise(i + 25) * 1210 - 50 + Math.sin(p * 11 + 2 * i) * 135;
            const size = 9 + 27 * noise(i + 559);
            return (
              <div
                key={i}
                style={{
                  ...box(x, y, size * 1.77, size),
                  opacity: 0.85,
                  filter: 'blur(' + (i % 3 === 0 ? 2 : 0.4) + 'px)',
                  background: i % 2 ? '#fff4c2' : '#ffdbba',
                  borderRadius: '100% 0 100% 0',
                  transform:
                    'rotate(' + (i * 41 + p * 560) + 'deg) scaleY(' + Math.sin(i + 18 * p) + ')',
                }}
              />
            );
          })}
      </AbsoluteFill>
      {origin && (
        <svg width={W} height={H}>
          <g
            transform={
              'translate(' +
              cx +
              ' ' +
              cy +
              ') scale(' +
              Math.min(1.9, rect.w / W) +
              ') rotate(' +
              (breath ? -58 : 0) +
              ')'
            }
          >
            {Array.from({ length: steam ? 6 : 3 }, (_, i) => {
              const a = mod(s * (steam ? 0.31 : 0.49) + i * 0.166, 1),
                d = Math.sin(3.9 * s + i) * 9;
              return (
                <path
                  key={i}
                  d={
                    'M' + (i * 6 - 15 + d * 0.4) + ' ' + -a * 108 + 'q' + (d + 24) + ' -24 3 -51 t9 -53'
                  }
                  stroke={steam ? '#e5ecff' : 'white'}
                  strokeWidth={6 + 11 * a}
                  opacity={Math.sin(a * Math.PI) * (steam ? 0.21 : 0.14)}
                  strokeLinecap="round"
                  fill="none"
                  style={{ filter: 'blur(' + (5 + 6 * a) + 'px)' }}
                />
              );
            })}
          </g>
        </svg>
      )}
      {has('streak') && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, maskImage: avoid }}>
          {Array.from({ length: 37 }, (_, i) => {
            const p = mod(s * (0.77 + noise(i) * 1.49) + noise(i + 401), 1),
              x = 2520 - p * 3730;
            const y =
              (i % 2 ? 1 - 0.24 * noise(i + 56) : 0.24 * noise(i + 56)) * H + 0.085 * (W / 2 - x);
            const l = 92 + 780 * noise(i + 82);
            return (
              <path
                key={i}
                d={
                  'M' +
                  x +
                  ' ' +
                  y +
                  'l' +
                  l +
                  ' ' +
                  -l * 0.085 +
                  'l' +
                  -l * 0.28 +
                  ' ' +
                  (l * 0.0238 + noise(i + 12) * 5) +
                  'Z'
                }
                opacity={0.26 + 0.53 * noise(i + 30)}
                fill={i % 3 ? c.paper : c.accent}
              />
            );
          })}
        </svg>
      )}
      {has('lines') && (
        <>
          <AbsoluteFill
            style={{
              background:
                'repeating-linear-gradient(transparent,transparent 4px,#07213640 5px,#0003 6px)',
            }}
          />
          <div
            style={{
              ...box(0, mod(s * 0.39, 1) * 1250 - 98, W, 69),
              mixBlendMode: 'screen',
              background: 'linear-gradient(transparent,' + c.sky + '39)',
              borderBottom: '2px solid ' + c.sky + '99',
            }}
          />
        </>
      )}
      {has('glitch') && (
        <AbsoluteFill style={{ opacity: clamp(Math.cos(9 * s) * 3) * 0.64, mixBlendMode: 'screen' }}>
          {Array.from({ length: 10 }, (_, i) => {
            const n = i + Math.floor(f / 3) * 80;
            return (
              <div
                key={i}
                style={{
                  ...box(
                    1920 * noise(n + 20) - 156,
                    1080 * noise(n + 1),
                    625 * noise(n + 33),
                    3 + 9 * noise(n + 50),
                  ),
                  background: i % 2 ? c.sky : c.accent,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
