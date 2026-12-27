import React from 'react';
import plan from '../pv.json';
const mode = (plan as { style?: string }).style;
const twilight = mode === 'rain' || mode === 'neon',
  winter = mode === 'snow';
// A self-contained two-plane illustration. No network or image files are needed.
const navy = twilight ? '#081c38' : winter ? '#293f55' : '#10364b',
  sea = twilight ? '#154968' : winter ? '#6b899d' : '#0888a3',
  milk = twilight ? '#9eb5cb' : winter ? '#f1fbfd' : '#fff6db',
  red = mode === 'speed' ? '#f7d833' : mode === 'neon' ? '#fa4998' : '#fa5430',
  gold = '#ffb51c';
export function Coast({ f, sky = false }: { f: number; sky?: boolean }) {
  const t = (f * Math.PI) / 120;
  if (sky)
    return (
      <svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 1200 1600" width="100%" height="100%">
        <rect width="1200" height="1600" fill={twilight ? '#273e6b' : winter ? '#a7bdd0' : '#70ddd9'} />
        <path d="M0 0H1200V189L0 370Z" fill={twilight ? '#0d244e' : winter ? '#7794ae' : '#49c6d5'} />
        <circle
          cx={400 + 35 * Math.sin(t)}
          cy="430"
          r="331"
          fill={twilight ? '#ffdda0' : winter ? '#ffeac3' : '#ffbe35'}
        />
        <circle cx={400 + 35 * Math.sin(t)} cy="430" r="350" stroke={milk} fill="none" strokeWidth="3" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path
            key={i}
            d="M0 70 Q60 33 150 53 Q222 -49 345 35 Q414 18 506 53 L700 64Z"
            fill={milk}
            opacity={twilight ? 0.17 : 0.78 + 0.18 * Math.cos(i)}
            transform={
              'translate(' +
              (-410 + i * 154 + 67 * Math.sin(t + 3 * i)) +
              ' ' +
              (111 + i * 117) +
              ') scale(' +
              (i % 2 ? 1.15 : 0.66) +
              ')'
            }
          />
        ))}
        <path
          d="M0 844L195 760 270 786 454 717 696 765 893 715 1200 590V1050H0Z"
          fill={twilight ? '#264067' : winter ? '#eaf3fe' : '#469bb1'}
        />
        <path d="M0 850L150 811 357 864 539 840 720 918 901 821 1200 749V990H0Z" fill="#246b89" />
        <rect y="936" width="1200" height="664" fill={sea} />
        {Array.from({ length: 50 }, (_, i) => (
          <path
            key={i}
            d="M0 8 Q60 0 180 4 L120 11Z"
            fill={i % 3 ? '#a3f3e5' : milk}
            transform={
              'translate(' +
              (((i * 419) % 1270) - 90 + 24 * Math.sin(t * 3 + i)) +
              ' ' +
              (940 + i * 13) +
              ') scale(' +
              (0.63 + 0.35 * Math.sin(t * 4 + i)) +
              ',1)'
            }
          />
        ))}
      </svg>
    );
  const phase = 12 * Math.sin(t * 5);
  return (
    <svg width="100%" height="100%" viewBox="0 0 1200 1600">
      <path
        d="M0 1250L164 1153 326 1140 406 1019 574 959 760 974 866 1061 936 1282 1200 1354V1600H0Z"
        fill={navy}
      />
      <path
        d="M0 1250L163 1140 322 1124 369 1042 526 953 759 962 867 1063 613 1052 455 1195 480 1104 296 1192 179 1183Z"
        fill="#175d6e"
      />
      <path
        d="M270 1141L425 1004 547 955 768 960 850 1022 735 1018 608 1072 536 1056 466 1097Z"
        fill="#ec8636"
      />
      <g stroke={navy} strokeWidth="10" strokeLinejoin="round">
        <path fill={milk} d="M501 967L581 533H732L804 967Z" />
        <path fill="#87d6da" stroke="none" d="M666 535L729 535 798 961H665Z" />
        <path fill={red} stroke="none" d="M582 548H730L744 634H565ZM543 755H765L781 853H524Z" />
        <path fill="#b33934" stroke="none" d="M665 548H730L744 634H665ZM665 755H764L780 853H665Z" />
        <path d="M581 535H732L803 968H502Z" fill="none" />
        <path fill={milk} d="M497 501H805L757 554H548Z" />
        <path fill={red} d="M542 409L655 324 771 410Z" />
        <rect x="561" y="410" width="188" height="86" fill={gold} />
        <path fill="none" d="M618 410V501M693 410V501M649 318V202" />
        <path
          d={
            'M653 214 Q721 ' +
            (189 + phase) +
            ' 759 228T893 ' +
            (222 - phase) +
            ' L852 ' +
            (243 + phase) +
            ' L885 ' +
            (285 + phase) +
            ' Q832 ' +
            (294 + phase) +
            ' 763 266T653 282Z'
          }
          fill={red}
          strokeWidth="6"
        />
        <path d="M509 507V458H800V507M549 458V501M759 458V501" fill="none" strokeWidth="7" />
        <path d="M617 973V909 Q647 861 678 905V973" fill={navy} />
        <path d="M631 731V682Q649 655 668 682V731" fill={navy} />
      </g>
      <g fill={milk} stroke={navy} strokeWidth="8">
        <path d="M309 1058V918H496V1020L413 1048Z" />
        <path d="M275 919L395 848 527 921Z" fill={red} />
        <rect x="372" y="955" width="32" height="43" fill={sea} />
      </g>
      <path
        d={'M650 449L1200 ' + (245 + Math.sin(t) * 180) + 'V' + (505 + Math.sin(t) * 180) + 'Z'}
        fill="#fffabd"
        opacity={0.32 + 0.25 * Math.sin(t)}
      />
      <circle cx="655" cy="453" r={26 + 6 * Math.cos(t * 2)} fill={milk} />
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          fill={navy}
          d={
            'M0 0Q32 ' +
            -32 * Math.sin(i + 6 * t) +
            ' 60 13Q96 ' +
            -30 * Math.sin(i + 6 * t) +
            ' 124 -8Q85 3 62 26Q39 9 0 0'
          }
          transform={
            'translate(' +
            (143 + 154 * i + 70 * Math.sin(t + i)) +
            ' ' +
            (296 + 108 * Math.sin(i * 7.9 + t) + 83 * (i % 2)) +
            ') scale(' +
            (0.5 + 0.11 * i) +
            ')'
          }
        />
      ))}
      <g
        transform={
          'translate(' +
          (936 + 42 * Math.sin(t)) +
          ' ' +
          (1115 + 16 * Math.sin(3 * t)) +
          ') rotate(' +
          6 * Math.sin(2 * t) +
          ')'
        }
      >
        <path d="M-88 0H98L68 30H-54Z" fill={red} />
        <path d="M-14 -8H-80L-14 -184ZM0 -8H92L0 -149Z" fill={milk} />
        <path d="M-6 -190V0" stroke={navy} strokeWidth="5" />
      </g>
      {Array.from({ length: 23 }, (_, i) => (
        <path
          key={i}
          d="M-31 0Q-10 -20 12 -5Q28 5 37 -7Q19 22 -14 12Z"
          fill={i % 4 ? gold : milk}
          transform={
            'translate(' +
            (44 * i + 44) +
            ' ' +
            (1360 + 104 * Math.sin(1.9 * i) + 21 * Math.sin(t + i)) +
            ') rotate(' +
            (i * 39 + 31 * Math.sin(t * 2)) +
            ')'
          }
        />
      ))}
    </svg>
  );
}
