import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Composition,
  Html5Audio,
  delayRender,
  continueRender,
  cancelRender,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Directed } from './Direction';
import { fps, validate, classic } from '../tools/plan.mjs';
import pv from '../pv.json';
import media from '../media.json';
import { W, H, c, clamp } from './Canvas';
import { shots } from './Shots';
import './style.css';

const { length, boundaries } = validate(pv);
function Film() {
  const f = useCurrentFrame();
  const [ready] = useState(() => delayRender('Project fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load(
        '900 75px "Noto Serif SC"',
        pv.title + pv.stamp + pv.opening + pv.answer + pv.subtitle,
      ),
      document.fonts.load('italic 900 225px "Barlow Condensed"', pv.print),
      document.fonts.load('600 26px "IBM Plex Mono"', pv.subtitle + ' PV 01'),
    ])
      .then(() => continueRender(ready))
      .catch(cancelRender);
  }, [ready]);
  const i = boundaries.findIndex((b: number) => f < b) - 1;
  const Shot = shots[i];
  return (
    <AbsoluteFill style={{ background: c.ink, overflow: 'hidden' }}>
      {classic(pv) ? (
        <Shot f={f} u={(f - boundaries[i]) / (boundaries[i + 1] - boundaries[i])} />
      ) : (
        <Directed f={f} index={i} bounds={boundaries} />
      )}
      {media.music && pv.volume > 0 ? (
        <Html5Audio
          src={staticFile('music.wav')}
          volume={(n) => pv.volume * clamp(n / 2) * clamp((length - 1 - n) / 13)}
        />
      ) : null}
    </AbsoluteFill>
  );
}
registerRoot(() => (
  <Composition
    id="IllustrationPV"
    width={W}
    height={H}
    fps={fps}
    component={Film}
    durationInFrames={length}
  />
));
