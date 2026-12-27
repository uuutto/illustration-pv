import React from 'react';
import { AbsoluteFill } from 'remotion';
import pv from '../pv.json';
import {
  Backdrop,
  Camera,
  Disc,
  Glow,
  Star,
  Wind,
  W,
  H,
  box,
  c,
  ease,
  layered,
  mono,
  display,
  serif,
  smooth,
} from './Canvas';
type Shot = { f: number; u: number };
function Words({ x, top, text, p }: { x: number; top: number; text: string; p: number }) {
  const pitch = Math.min(82, 746 / [...text].length);
  return (
    <div
      style={{
        ...box(x, top, 84, 820),
        textAlign: 'center',
        color: '#fffdf4',
        font: '900 ' + pitch * 0.76 + 'px/1.14 ' + serif,
        textShadow: '0 2px 12px #001326b3',
      }}
    >
      <div
        style={{
          ...box(-16, -45, 116, 3),
          background: '#fffef1',
          transform: 'scaleX(' + ease(p * 8) + ')',
        }}
      />
      {[...text].map((s, i) => {
        const t = ease((p - i * 0.032) / 0.2);
        return (
          <div
            key={i}
            style={{
              ...box(0, i * pitch, 84, pitch),
              opacity: t,
              transform: 'translateY(' + (1 - t) * 19 + 'px)',
            }}
          >
            {s}
          </div>
        );
      })}
    </div>
  );
}
function Bars({ height }: { height: number }) {
  return (
    <>
      {[0, 1].map((i) => (
        <div key={i} style={{ ...box(0, i ? H - height : 0, W, height), background: c.ink }} />
      ))}
    </>
  );
}
function Flash({ a }: { a: number }) {
  return <AbsoluteFill style={{ background: c.paper, opacity: a }} />;
}
function Intro({ f, u }: Shot) {
  const z = 1 - (1 - u) ** 1.6;
  const x = 1090 - z * 214,
    y = 598 - 131 * z;
  return (
    <AbsoluteFill>
      <Backdrop f={f} />
      <Camera f={f} point={pv.focus} x={x} y={y} width={4640 - 2220 * z} />
      <AbsoluteFill
        style={{
          background: 'linear-gradient(100deg,#ec762440,transparent 36%,transparent 61%,#03243d83)',
        }}
      />
      <Wind f={f} />
      <Glow x={-230 + 450 * u} y={550 - 456 * u} v={0.83 - 0.34 * z} />
      <div style={{ opacity: 1 - smooth((u - 0.82) / 0.18) }}>
        <Words
          x={1635}
          top={Math.min(270, 540 - [...pv.opening].length * 32)}
          text={pv.opening}
          p={u - 0.05}
        />
      </div>
      <Flash a={0.52 * (1 - smooth(u * 7))} />
      <Bars height={50 + 151 * (1 - ease(u * 2.4))} />
    </AbsoluteFill>
  );
}
function Accent({ f, u }: Shot) {
  const last = u >= 0.5,
    k = (u * 2) % 1;
  return (
    <AbsoluteFill style={{ background: last ? c.sky : c.sun }}>
      <Camera f={f} point={last ? pv.motion : pv.detail} width={(last ? 3760 : 4370) - 625 * k} />
      <AbsoluteFill style={{ background: last ? '#29bed558' : '#ff60332b', mixBlendMode: 'screen' }} />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            ...box(-458 + k * 2840 + i * 67, -320, i === 1 ? 28 : 6, 1720),
            background: c.paper,
            transform: 'skew(-21deg)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
}
function Horizon({ f, u }: Shot) {
  const z = ease(u),
    w = 1740 - 520 * z;
  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(155deg,' + c.ink + ',' + c.sky + ' 41%,#8de2cf 68%,' + c.paper + ')',
      }}
    >
      <Disc x={673 - z * 55} y={561 - z * 50} d={828 - z * 74} tone={c.paper} />
      <Disc x={673 - z * 55} y={561 - z * 50} d={882 - z * 74} tone={c.paper} border={2} />
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            ...box(75 + 80 * i + u * 110, 850 + 54 * i, 2020, 10 + (i % 2) * 6),
            opacity: 0.63,
            transform: 'rotate(-20deg)',
            transformOrigin: 'left center',
            background: c.paper,
          }}
        />
      ))}
      <div
        style={{
          ...box(328 + 87 * z, 327 - 104 * z, 488, 485),
          font: '900 345px/.99 ' + serif,
          color: c.sun,
          transform: 'rotate(-10deg)',
          opacity: 0.74,
        }}
      >
        {pv.stamp}
      </div>
      <div
        style={{
          ...box(0, 0, W, H),
          clipPath: layered ? undefined : 'polygon(53% 0,100% 0,100% 100%,39% 100%)',
        }}
      >
        <Camera f={f} from={730} point={pv.focus} width={w} x={1330} y={324} />
      </div>
      {!layered && (
        <div style={{ ...box(882, -61, 9, 1280), background: c.paper, transform: 'skew(-14deg)' }} />
      )}
      <Words x={111} top={159} text={pv.answer} p={u * 1.42} />
      <Wind f={f} />
      <Wind f={f + 11} leaves />
      <Glow x={1690 + 210 * z} y={1110} v={0.43} />
      <Flash a={0.8 * (1 - smooth(u * 7))} />
    </AbsoluteFill>
  );
}
function Panels({ f, u }: Shot) {
  return (
    <AbsoluteFill style={{ background: c.paper }}>
      {[pv.focus, pv.detail, pv.motion].map((point, i) => {
        const cuts = [
            [-313, 775],
            [785, 1400],
            [1410, 2280],
          ][i],
          z = ease((u - i * 0.229) / 0.344);
        const [x, end] = cuts,
          mid = [274, 940, 1560][i];
        const bg = [c.sun, c.ink, c.paper][i];
        const polygon =
          'polygon(' + x + 'px 0,' + end + 'px 0,' + (end - 310) + 'px 100%,' + (x - 310) + 'px 100%)';
        return (
          <AbsoluteFill key={i} style={{ clipPath: polygon, background: [c.accent, c.ink, c.sky][i] }}>
            <Star x={mid} y={H * 0.49} s={292} r={u * 120 + 45 * i} />
            <AbsoluteFill
              style={{
                transform: 'translateY(' + (1 - z) * (i === 1 ? 1120 : -1120) + 'px)',
                background: bg,
                overflow: 'hidden',
              }}
            >
              <Camera
                f={f}
                width={[3480 - 300 * z, 3120, 2740][i]}
                point={point}
                x={mid + 47 - 103 * u}
                y={i === 1 ? 646 - 105 * u : 548}
                from={layered ? 0 : Math.max(0, x - 310)}
                to={layered ? W : Math.min(W, end)}
              />
              <AbsoluteFill
                style={{
                  background: ['#ff754446', '#04659a73', '#ffce5c77'][i],
                  mixBlendMode: 'overlay',
                }}
              />
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            ...box(190 + i * 590, 930, 270, 5),
            background: c.paper,
            transform: 'scaleX(' + smooth(u * 5 - i) + ')',
          }}
        />
      ))}
      <Wind f={f} leaves />
      <div
        style={{
          ...box(-535 + smooth((u - 0.88) / 0.12) * 2860, -200, 370, 1690),
          background: c.sun,
          transform: 'skew(-19deg)',
        }}
      />
    </AbsoluteFill>
  );
}
function Print({ f, u }: Shot) {
  const z = ease(u),
    w = 1400 + 550 * z,
    X = 2630 * smooth((u - 0.134) / 0.6) - 188;
  const shot = { f, point: pv.focus, width: w, x: 1150 - z * 237, y: 334 + 12 * z };
  const mask = layered ? undefined : 'polygon(41% 0,100% 0,100% 100%,25% 100%)';
  return (
    <AbsoluteFill style={{ background: c.accent }}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(#90271066 1.6px,transparent 2px)',
          backgroundSize: '9px 9px',
        }}
      />
      <div
        style={{
          ...box(-84 + 144 * z, 5, 2340, H),
          font: 'italic 900 525px/.92 ' + display,
          letterSpacing: -9,
          color: c.paper,
          transform: 'rotate(-8deg) scaleX(1.46)',
          transformOrigin: 'left bottom',
        }}
      >
        {pv.print}
        <br />
        <span
          style={{ color: 'transparent', WebkitTextStroke: '3px ' + c.paper, marginLeft: 144 - z * 228 }}
        >
          {pv.print}
        </span>
      </div>
      <div style={{ ...box(-122, 847, 2240, 110), background: c.ink, transform: 'rotate(-11deg)' }} />
      <AbsoluteFill style={{ clipPath: mask }}>
        <Camera
          {...shot}
          style={{
            filter:
              'grayscale(1) contrast(1.17) brightness(1.1) sepia(.48) drop-shadow(-24px 13px 0 ' +
              c.paper +
              ')',
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: 'polygon(0 0,' + X + 'px 0,' + (X - 375) + 'px 100%,0 100%)' }}>
        <Backdrop f={f} />
        {!layered && <Camera {...shot} />}
        <Disc x={452 - 104 * z} y={444} d={766} tone={c.accent} />
        <Disc x={452 - 104 * z} y={444} d={719} tone={c.paper} border={3} />
        <div
          style={{
            ...box(149, 197, 404, 508),
            font: '900 365px/1.2 ' + serif,
            color: c.paper,
            transform: 'rotate(-10deg)',
          }}
        >
          {pv.stamp}
        </div>
        {layered && <Camera {...shot} />}
        <Glow x={1478} y={1142} v={0.67} />
      </AbsoluteFill>
      <div
        style={{
          ...box(X - 195, -152, 11, 1384),
          transform: 'skew(-19.14deg)',
          background: c.paper,
          boxShadow: '0 0 25px white',
        }}
      />
      <Wind f={f + 29} leaves />
    </AbsoluteFill>
  );
}
function Return({ f, u }: Shot) {
  const z = ease(u);
  return (
    <AbsoluteFill style={{ background: c.sun }}>
      <Camera f={f} point={pv.focus} width={2540 + 1850 * z} x={884 + 243 * z} y={637 - 93 * z} />
      <Glow x={1524 + 493 * z} y={-163} />
      <Glow x={-530 + 703 * z} y={940} v={0.7} />
      <Wind f={f} />
      <Bars height={68 * ease(8 * u)} />
      <Flash a={smooth((u - 0.82) / 0.18)} />
    </AbsoluteFill>
  );
}
function Title({ f, u }: Shot) {
  const chars = [...pv.title],
    tight = chars.length <= 4;
  const latin = /^[\x20-\x7E]+$/.test(pv.title);
  const per = latin ? chars.length : Math.ceil(chars.length / 2);
  const size = latin ? Math.min(193, 945 / per) : Math.min(tight ? 253 : 194, 652 / per);
  const z = ease(u);
  return (
    <AbsoluteFill style={{ background: c.paper }}>
      <Backdrop f={f + 3} />
      {!layered && <Camera f={f} point={pv.focus} width={1280 - 124 * z} x={1420} y={338} from={835} />}
      <div style={{ ...box(-481, -272, 1624, 1636), borderRadius: '50%', background: c.paper }} />
      <Disc x={341} y={526} d={1543} tone={'#fffdf2'} border={3} />
      <div style={{ ...box(105, 190, 722, 708), color: c.ink, borderBlock: '3px solid ' + c.ink }}>
        <div
          style={{
            ...box(0, 15, 620, 42),
            font: '600 ' + Math.min(27, 760 / [...pv.subtitle].length) + 'px ' + mono,
            letterSpacing: 3,
          }}
        >
          {pv.subtitle}
        </div>
        <div
          style={{
            ...box(577, 15, 144, 38),
            font: '600 24px ' + mono,
            textAlign: 'right',
            letterSpacing: 4,
          }}
        >
          FILM 01
        </div>
        <Disc x={535} y={229} d={316} tone={c.accent} />
        <Disc x={535} y={229} d={352} tone={c.accent} border={2} />
        <Star x={614} y={237} s={52 + 10 * Math.sin(6 * u)} r={15 * u} />
        {latin ? (
          <div
            style={{
              ...box(0, 340 - size * 0.55, 710, size * 1.32),
              font: '900 ' + size + 'px/1.12 ' + display,
              opacity: ease(4 * u),
            }}
          >
            {pv.title}
          </div>
        ) : (
          chars.map((s, i) => {
            const single = chars.length === 1;
            const col = i % per,
              row = Math.floor(i / per);
            const x = (tight ? 0 : 12) + 0.966 * size * col + (row ? (tight ? 133 : 57) : 0);
            const y = single ? 199 : 330 + (row ? 0 : -0.96 * size);
            const pop = ease((u + 0.056 - 0.022 * i) / 0.24);
            return (
              <div
                key={i}
                style={{
                  ...box(x, y + (1 - pop) * 77, size * 1.4, size * 1.3),
                  font: '900 ' + size + 'px/1.13 ' + serif,
                  opacity: pop,
                }}
              >
                {s}
              </div>
            );
          })
        )}
        <div
          style={{
            ...box(0, 630, 720, 52),
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            font: '600 23px ' + mono,
            letterSpacing: 6,
          }}
        >
          <div style={{ width: 51, height: 13, background: c.accent, transform: 'skew(-30deg)' }} />
          <div style={{ flex: 1, height: 2, background: c.ink }} /> ILLUSTRATION PV
        </div>
      </div>
      {layered && <Camera f={f} point={pv.focus} width={1185 - 68 * z} x={1350} y={311} from={830} />}
      <Wind f={f} />
      <Glow x={1816} y={56} v={0.45} />
      <Flash a={1 - smooth(6 * u)} />
    </AbsoluteFill>
  );
}
export const shots = [Intro, Accent, Horizon, Panels, Print, Return, Title];
