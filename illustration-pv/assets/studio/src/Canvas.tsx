import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import pv from '../pv.json';
import media from '../media.json';
import { Coast } from './Coast';

export const W = 1920,
  H = 1080,
  tau = Math.PI * 2;
export const box = (
  left: number,
  top: number,
  width: number | string,
  height: number | string,
): React.CSSProperties => ({ position: 'absolute', left, top, width, height });
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const ease = (v: number) => 1 - (1 - clamp(v)) ** 3;
export const noise = (i: number) => {
  const a = Math.sin(731.035 * i + 512.07) * 18292.413;
  return a - Math.floor(a);
};
export const c = pv.palette;
export const layered = media.cutout || media.kind === 'demo';
export const serif = '"Noto Serif SC","Yu Mincho","SimSun",serif';
export const mono = '"IBM Plex Mono",monospace';
export const display = '"Barlow Condensed","Noto Serif SC",sans-serif';
type Lens = {
  f: number;
  point: number[];
  width: number;
  x?: number;
  y?: number;
  from?: number;
  to?: number;
  style?: React.CSSProperties;
};
export const SceneImage = ({ f }: { f: number }) => {
  if (media.kind === 'demo') return <Coast f={f} />;
  const i = Math.floor((f * media.rate) / 30) % media.count;
  const src =
    media.kind === 'still' ? 'still.png' : 'frames/' + String(i).padStart(5, '0') + '.' + media.kind;
  return <Img src={staticFile(src)} style={box(0, 0, '100%', '100%')} />;
};
// Every target uses the same canvas coordinate system. Clamp opaque crops to avoid exposing an edge.
export function Camera({ f, point, width, x = W / 2, y = H / 2, from = 0, to = W, style }: Lens) {
  const a = media.width / media.height;
  const w = layered ? width : Math.max(width, to - from, H * a);
  const h = w / a;
  const px = x - w * point[0],
    py = y - h * point[1];
  const left = layered
    ? Math.min(Math.max(px, to - w), Math.max(from, to - w))
    : Math.max(to - w, Math.min(from, px));
  const top = h >= H ? Math.max(H - h, Math.min(0, py)) : Math.max(0, Math.min(H - h, py));
  return (
    <div style={{ ...box(left, top, w, h), ...style }}>
      <SceneImage f={f} />
    </div>
  );
}
export function Backdrop({ f }: { f: number }) {
  const dx = 48 * Math.sin((f * tau) / 240),
    dy = 23 * Math.cos((f * tau) / 240);
  return (
    <AbsoluteFill
      style={{ background: 'linear-gradient(151deg,' + c.sun + ',' + c.paper + ' 43%,' + c.sky + ')' }}
    >
      <div style={{ ...box(-88 + dx, -270 + dy, 2096, 1650) }}>
        {media.plate ? (
          <Img
            src={staticFile('plate.png')}
            style={{ ...box(0, 0, '100%', '100%'), objectFit: 'cover' }}
          />
        ) : media.kind === 'demo' ? (
          <Coast sky f={f} />
        ) : null}
      </div>
    </AbsoluteFill>
  );
}
export function Disc({
  x,
  y,
  d,
  tone,
  border = 0,
}: {
  x: number;
  y: number;
  d: number;
  tone: string;
  border?: number;
}) {
  return (
    <div
      style={{
        ...box(x - d / 2, y - d / 2, d, d),
        borderRadius: '100%',
        background: border ? 'transparent' : tone,
        border: border ? border + 'px solid ' + tone : undefined,
      }}
    />
  );
}
export function Star({ x, y, s, r = 0 }: { x: number; y: number; s: number; r?: number }) {
  return (
    <div
      style={{
        ...box(x - s * 0.7, y - s, 1.4 * s, 2 * s),
        background: '#fffeee',
        transform: 'rotate(' + r + 'deg)',
        clipPath: 'polygon(50% 0%,57% 40%,100% 50%,57% 60%,50% 100%,43% 60%,0% 50%,43% 40%)',
      }}
    />
  );
}
export const Glow = ({ x, y, v = 1 }: { x: number; y: number; v?: number }) => (
  <AbsoluteFill
    style={{
      mixBlendMode: 'screen',
      opacity: v * Math.min(1, (pv as { intensity?: number }).intensity ?? 1),
    }}
  >
    <div
      style={{
        ...box(x - 822, y - 822, 1644, 1644),
        background: 'radial-gradient(closest-side,#fffee6bb,#ffc16980 30%,transparent)',
      }}
    />
    <div
      style={{
        ...box(x - 1740, y - 68, 3480, 136),
        background: 'radial-gradient(closest-side,#fff1bd9e,transparent)',
      }}
    />
  </AbsoluteFill>
);
export function Wind({ f, leaves = false }: { f: number; leaves?: boolean }) {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from(
        { length: Math.round((leaves ? 16 : 45) * ((pv as { intensity?: number }).intensity ?? 1)) },
        (_, i) => {
          const phase = (f / (leaves ? 115 : 256) + noise(i + 72)) % 1;
          const x = -230 + phase * 2400;
          const y = -230 + 1643 * noise(i + 12) - phase * 258 + 63 * Math.sin(phase * 6 + 3 * i);
          const a = phase * 300 + 343 * noise(i);
          const h = (leaves ? 22 : 3) * (1 + noise(33 + i) * 2.4);
          if (!leaves && i % 8 === 0)
            return <Star key={i} x={x} y={y} s={h * (1.6 + Math.sin(a / 15))} r={a} />;
          return (
            <div
              key={i}
              style={{
                ...box(x, y, leaves ? 2 * h : h, h),
                background: leaves ? [c.accent, c.paper, c.sun][i % 3] : c.paper,
                borderRadius: leaves ? '96% 0 96% 0' : '50%',
                opacity: 0.48 + 0.45 * Math.sin(phase * Math.PI),
                transform: 'rotate(' + a + 'deg) scaleY(' + (leaves ? Math.sin(0.03 * a) : 1) + ')',
                filter: leaves ? 'blur(2px)' : 'none',
              }}
            />
          );
        },
      )}
    </AbsoluteFill>
  );
}
