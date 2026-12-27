import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  SceneImage,
  Backdrop,
  layered,
  W,
  H,
  c,
  box,
  clamp,
  smooth,
  ease,
  mono,
  serif,
  display,
  noise,
} from './Canvas';
import { pv, track, Weather, Cut, Crop } from './Weather';
import m from '../media.json';

const kinetic = pv.style === 'speed' || pv.style === 'neon';
const neon = pv.style === 'neon';
const point = (key: string) => (key === 'detail' ? pv.detail : key === 'motion' ? pv.motion : pv.focus);
function sizeFor(cut: Cut, u: number, f: number, src = point(cut.target), bounds = [0, W], aim = 0.5) {
  const { id } = cut;
  const p = id === 'punch' ? ease(u) : smooth(u);
  const zz = cut.zoom[0] * (1 - p) + cut.zoom[1] * p;
  const rush = id === 'bank',
    poster = id === 'poster',
    end = id === 'finale';
  const [l, r] = bounds,
    a = m.width / m.height;
  const w = Math.max(r - l, H * a) * zz * (rush ? 1.12 : 1);
  const h = w / a;
  let [tx, ty] = src;
  if (id === 'travel') {
    tx += (pv.focus[0] - src[0]) * smooth(u);
    ty += (pv.focus[1] - src[1]) * smooth(u);
  }
  const wide = end || poster;
  const right = pv.focus[0] > 0.49;
  const dx =
    (id === 'travel' || id === 'establish' ? (p - 0.5) * 0.16 : 0) +
    (rush ? 0.19 * (p - 0.5) : id === 'scan' ? 0.18 * (0.5 - p) : 0);
  const ax = (wide ? (right ? 0.723 : 0.278) : aim) + dx;
  const ay =
    id === 'water' ? 0.64 : id === 'establish' ? 0.495 : wide ? 0.395 : id === 'close' ? 0.583 : 0.455;
  const shake = rush || id === 'ignite' ? 6 * Math.sin(f * 1.57) : 0;
  const left = Math.max(r - w, Math.min(l, l + (r - l) * ax - tx * w + shake));
  const top = Math.max(H - h, Math.min(0, H * ay - ty * h + shake * 0.45));
  return { left, top, w, h };
}
function Plate({ f, rect, filter }: { f: number; rect: Crop; filter?: string }) {
  return (
    <div style={{ ...box(rect.left, rect.top, rect.w, rect.h), filter }}>
      <SceneImage f={f} />
    </div>
  );
}
function Copy({ u, cut, rect }: { u: number; cut: Cut; rect: Crop }) {
  const intro = cut.text === 'opening',
    end = cut.id === 'finale',
    poster = cut.id === 'poster';
  const copy = intro ? pv.opening : pv.answer;
  const subj = track(sizeFor(cut, 0.48, 0), pv.focus);
  const right = subj[0] > W * 0.47;
  const x = right ? 111 : 1132;
  const start = ease((u + 0.015) * 4);
  const opacity = start * (end || poster ? 1 : 1 - smooth((u - 0.76) / 0.24));
  if (poster)
    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <div
          style={{
            ...box(0, 0, W, H),
            background: 'linear-gradient(' + (right ? 90 : 270) + 'deg,' + c.ink + 'ed,transparent 73%)',
          }}
        />
        <div
          style={{
            ...box(right ? -37 : 1036, 158, 968, 760),
            overflow: 'hidden',
            color: c.accent,
            transform: 'rotate(-7deg) skewX(-7deg) translateX(' + (-61 + u * 86) + 'px)',
            font: 'italic 900 ' + Math.min(267, 1670 / pv.print.length) + 'px/.94 ' + display,
          }}
        >
          <span style={{ color: 'transparent', WebkitTextStroke: '3px ' + c.paper }}>{pv.print}</span>
          <br />
          {pv.print}
          <br />
          <span style={{ color: 'transparent', WebkitTextStroke: '3px ' + c.paper }}>{pv.print}</span>
        </div>
      </AbsoluteFill>
    );
  if (end) {
    const count = [...pv.title].length;
    const fs = Math.min(167, Math.floor(694 / count)),
      w = 715;
    return (
      <AbsoluteFill style={{ opacity: start }}>
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(' +
              (right ? 90 : 270) +
              'deg,' +
              c.ink +
              'ef,' +
              c.ink +
              'a5 31%,transparent 64%)',
          }}
        />
        {kinetic && (
          <div
            style={{
              ...box(right ? -188 : 1038, -100, 1042, 1360),
              background: c.ink,
              opacity: 0.84,
              transform: 'skewX(' + (neon ? 0 : -13) + 'deg)',
              borderRight: right ? '9px solid ' + c.accent : undefined,
              borderLeft: !right ? '9px solid ' + c.accent : undefined,
            }}
          />
        )}
        {kinetic && (
          <div
            style={{
              ...box(x - 42, 156, 778, 705),
              font: 'italic 900 288px/.83 ' + display,
              color: 'transparent',
              WebkitTextStroke: '2px ' + c.paper,
              opacity: 0.13,
              overflow: 'hidden',
            }}
          >
            {pv.print}
            <br />
            {pv.print}
            <br />
            {pv.print}
          </div>
        )}
        <div
          style={{
            ...box(x, 365, w, 442),
            color: c.paper,
            transform:
              'translate(' + (kinetic ? (1 - start) * -147 : 0) + 'px,' + (1 - start) * 29 + 'px)',
          }}
        >
          {kinetic ? (
            <div style={{ ...box(8, 0, 194, 15), background: c.accent, transform: 'skewX(-20deg)' }} />
          ) : (
            <div style={{ ...box(5, 0, 122 + u * 120, 3), background: c.sun }} />
          )}
          <div
            style={{
              ...box(0, 46, w, 234),
              font: '900 ' + fs + 'px/1.15 ' + serif,
              letterSpacing: kinetic ? -2 : 0.5,
              transform: kinetic ? 'skew(-7deg)' : 'none',
              textShadow: neon ? '5px 0 ' + c.accent + ', -5px 0 ' + c.sky : '0 3px 20px #0004',
            }}
          >
            {[...pv.title].map((v, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  opacity: ease((u + 0.02 - (i * 0.14) / count) * 6),
                  transform:
                    'translateY(' + (1 - ease((u + 0.02 - (i * 0.14) / count) * 5)) * 33 + 'px)',
                }}
              >
                {v}
              </span>
            ))}
          </div>
          <div
            style={{
              ...box(6, 85 + fs, w, 43),
              font: '600 ' + Math.min(30, 740 / pv.subtitle.length) + 'px ' + mono,
              letterSpacing: Math.min(7, 100 / pv.subtitle.length),
              color: kinetic ? c.accent : c.sun,
            }}
          >
            {pv.subtitle}
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  if (!cut.text) return null;
  if (kinetic)
    return (
      <div
        style={{
          ...box(86, 842, 1450, 120),
          transform: 'translateX(' + -112 * (1 - start) + 'px) skew(-8deg)',
          opacity,
        }}
      >
        <span
          style={{
            padding: '11px 30px 19px',
            background: c.accent,
            color: c.ink,
            font: '900 67px/1.4 ' + serif,
          }}
        >
          {copy}
        </span>
      </div>
    );
  const posX = right ? 166 : 1662,
    fs = Math.min(58, 530 / [...copy].length);
  return (
    <div
      style={{
        ...box(posX, 161, 90, 805),
        opacity,
        textShadow: '0 1px 8px #000e, 1px 4px 28px #001722dd',
        color: '#fffbef',
        textAlign: 'center',
        font: '900 ' + fs + 'px/1.18 ' + serif,
      }}
    >
      <div style={{ ...box(24, 0, 42, 3), background: c.paper }} />
      {[...copy].map((v, i) => (
        <div
          key={i}
          style={{ ...box(0, 41 + i * fs * 1.31, 90, fs * 1.3), opacity: ease((u - 0.021 * i) * 6) }}
        >
          {v}
        </div>
      ))}
    </div>
  );
}
function Split({ cut, u, f }: { cut: Cut; u: number; f: number }) {
  const pivot = 1010 + Math.sin(Math.PI * u) * 131;
  return (
    <AbsoluteFill style={{ background: c.ink }}>
      {[pv.focus, point(cut.target)].map((pt, i) => {
        const x = i ? pivot + 8 : 0,
          edge = i ? 2190 : pivot - 8;
        const rect = sizeFor(
          cut,
          i ? u : 1 - u,
          f,
          pt,
          [Math.max(0, x - 242), Math.min(W, edge)],
          i ? 0.53 : 0.48,
        );
        return (
          <AbsoluteFill
            key={i}
            style={{
              clipPath:
                'polygon(' +
                x +
                'px 0,' +
                edge +
                'px 0,' +
                (edge - 242) +
                'px 100%,' +
                (x - 242) +
                'px 100%)',
            }}
          >
            <Plate f={f} rect={rect} filter={i ? 'contrast(1.13) saturate(.52)' : 'none'} />
            {i === 1 && <AbsoluteFill style={{ background: c.sky + '44', mixBlendMode: 'color' }} />}
          </AbsoluteFill>
        );
      })}
      <div
        style={{
          ...box(pivot - 129, -40, 15, 1160),
          background: c.accent,
          transform: 'skewX(-12.63deg)',
        }}
      />
    </AbsoluteFill>
  );
}
function Stage({ cut, u, f }: { cut: Cut; u: number; f: number }) {
  const r = sizeFor(cut, u, f),
    { id } = cut;
  const blur = id === 'punch' || id === 'bank' ? (1 - ease(u * 3)) * 4 : 0;
  const filter =
    (id === 'poster'
      ? 'grayscale(.91) contrast(1.26)'
      : neon
        ? 'saturate(1.34) contrast(1.15)'
        : id === 'close'
          ? 'contrast(1.06)'
          : 'brightness(1)') + (blur ? ' blur(' + blur + 'px)' : '');
  const glitch = cut.effects.includes('glitch') && f % 21 < 4 && pv.intensity > 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: c.ink }}>
      {layered && <Backdrop f={f} />}
      {id === 'split' ? (
        <Split f={f} cut={cut} u={u} />
      ) : (
        <div
          style={{
            ...box(0, 0, W, H),
            transform: id === 'bank' ? 'scale(1.1) rotate(' + (0.5 - u) * 4 + 'deg)' : 'none',
          }}
        >
          <Plate f={f} rect={r} filter={filter} />
          {glitch &&
            [1, 2, 3].map((i) => (
              <AbsoluteFill
                key={i}
                style={{
                  clipPath: 'inset(' + (i * 21 + noise(f) * 5) + '% 0 ' + (90 - i * 21) + '% 0)',
                  transform: 'translateX(' + (i % 2 ? 35 : -38) + 'px)',
                }}
              >
                <Plate f={f} rect={r} filter="saturate(2.8) hue-rotate(40deg)" />
              </AbsoluteFill>
            ))}
        </div>
      )}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse farthest-corner at 50% 45%,transparent 33%,' +
            c.ink +
            '63 106%),linear-gradient(0deg,' +
            c.ink +
            '40,transparent 37%)',
        }}
      />
      {neon && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(114deg,' + c.accent + '70,transparent 46%,' + c.sky + '66)',
            mixBlendMode: 'screen',
          }}
        />
      )}
      <Weather f={f} u={u} rect={r} cut={cut} />
      <Copy u={u} cut={cut} rect={r} />
      {!kinetic &&
        [0, 1].map((i) => (
          <div key={i} style={{ ...box(0, i ? H - 38 : 0, W, 38), background: c.ink }} />
        ))}
    </AbsoluteFill>
  );
}
export function Directed({ f, index, bounds }: { f: number; index: number; bounds: number[] }) {
  const shot = pv.shots[index],
    t = shot.transition,
    n = f - bounds[index],
    len = bounds[index + 1] - bounds[index];
  const duration = Math.min(
    Math.floor(len * 0.44),
    t === 'dissolve' ? 23 : t === 'veil' ? 14 : t === 'fade' ? 16 : 8,
  );
  const p = smooth(n / Math.max(1, duration)),
    u = n / len;
  const overlap = index > 0 && p < 1 && ['dissolve', 'slash', 'signal'].includes(t);
  const X = 2500 * p - 170;
  return (
    <AbsoluteFill style={{ background: c.ink }}>
      {overlap && <Stage cut={pv.shots[index - 1]} f={f} u={1} />}
      <AbsoluteFill
        style={{
          opacity: t === 'dissolve' ? p : t === 'fade' ? 0.37 + 0.63 * p : 1,
          clipPath:
            t === 'slash' && p < 1
              ? 'polygon(0 0,' + X + 'px 0,' + (X - 370) + 'px 100%,0 100%)'
              : undefined,
          transform:
            t === 'signal' && p < 1 ? 'translateX(' + (1 - p) * Math.cos(n * 4) * 61 + 'px)' : 'none',
        }}
      >
        <Stage f={f} u={u} cut={shot} />
      </AbsoluteFill>
      {p < 1 && t === 'slash' && (
        <div
          style={{ ...box(X - 215, -50, 60, 1180), transform: 'skewX(-18.9deg)', background: c.accent }}
        />
      )}
      {p < 1 && ['flash', 'veil', 'signal'].includes(t) && (
        <AbsoluteFill
          style={{
            background: t === 'signal' ? c.sky : c.paper,
            opacity: (1 - p) * (t === 'signal' ? 0.33 : 0.66),
          }}
        />
      )}
    </AbsoluteFill>
  );
}
