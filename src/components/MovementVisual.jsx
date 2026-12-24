import React, { useId } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Scene } from './PrepositionVisual.jsx';

// Animated pictures for prepositions of movement. A ball follows a dashed arrow around an object.
// The arrow alone tells the story, so with reduced motion the ball is simply left out.
// SVG's own animation keeps the ball on the drawn path, whatever its shape.

const LOOP = { dur: '3.6s', repeatCount: 'indefinite' };

function Mover({ id, path, radius, reduce }) {
  return (
    <>
      <path d={path} fill="none" stroke="var(--c)" strokeWidth="3" strokeDasharray="5 5" opacity="0.55" markerStart={`url(#${id}-dot)`} markerEnd={`url(#${id}-arrow)`} />
      {!reduce && (
        <circle r={radius[0]} fill="var(--c)" stroke="var(--surface)" strokeWidth="1.5">
          <animateMotion {...LOOP} path={path} calcMode="spline" keyPoints="0;0;1;1" keyTimes="0;0.12;0.75;1" keySplines="0 0 1 1;0.4 0 0.3 1;0 0 1 1" />
          <animate {...LOOP} attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.92;1" />
          {radius[0] !== radius[1] && <animate {...LOOP} attributeName="r" values={`${radius[0]};${radius[0]};${radius[1]};${radius[1]}`} keyTimes="0;0.12;0.75;1" />}
        </circle>
      )}
    </>
  );
}

const solid = { fill: 'var(--surface-2)', stroke: 'var(--muted)', strokeWidth: 2.5, strokeLinejoin: 'round' };
const hollow = { ...solid, fill: 'var(--line)' };

// A 40 x 40 box whose front face starts at (x, y).
function Box({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`} {...solid}>
      <path d="M0 0 L12 -11 H52 L40 0 Z" />
      <path d="M40 0 L52 -11 V29 L40 40 Z" />
      <rect width="40" height="40" />
    </g>
  );
}

// A box seen from the front with no front wall, so the inside is visible.
const OpenBox = () => (
  <g {...solid}>
    <rect x="50" y="24" width="64" height="64" />
    <rect x="66" y="36" width="32" height="32" {...hollow} />
    <path d="M50 24 L66 36 M114 24 L98 36 M50 88 L66 68 M114 88 L98 68" />
  </g>
);

const River = () => (
  <g fill="none" stroke="var(--water)" strokeWidth="3" strokeLinecap="round">
    <path d="M62 110 C50 80 110 50 98 12" strokeWidth="38" strokeLinecap="butt" opacity="0.25" />
    <path d="M52 106 C42 78 98 50 88 16" />
    <path d="M64 106 C54 78 110 50 100 16" />
    <path d="M76 106 C66 78 122 50 110 16" />
  </g>
);

const Stairs = () => <path d="M26 106 V88 H52 V70 H78 V52 H104 V34 H134 V106 Z" {...solid} />;

// `draw` places the ball between the layers of the object, so it can pass behind or inside it.
const SCENES = [
  { word: 'TO', rule: 'reach a place', path: 'M18 84 Q46 52 78 74', draw: (ball) => <><Box x={92} y={52} />{ball}</> },
  { word: 'FROM', rule: 'leave a place', path: 'M80 74 Q110 52 140 84', draw: (ball) => <><Box x={16} y={52} />{ball}</> },
  { word: 'OVER', rule: 'above, to the other side', path: 'M20 88 C34 2 126 2 140 88', draw: (ball) => <><Box x={54} y={60} />{ball}</> },
  { word: 'INTO', rule: 'go inside', path: 'M16 106 Q50 98 82 58', radius: [9, 6], draw: (ball) => <><OpenBox />{ball}</> },
  { word: 'OUT OF', rule: 'go outside', path: 'M82 58 Q108 98 144 106', radius: [6, 9], draw: (ball) => <><OpenBox />{ball}</> },
  { word: 'ONTO', rule: 'land on top', path: 'M18 98 C24 14 76 6 80 44', draw: (ball) => <><Box x={54} y={62} />{ball}</> },
  { word: 'OFF', rule: 'leave the top', path: 'M74 44 C78 6 130 14 138 98', draw: (ball) => <><Box x={48} y={62} />{ball}</> },
  {
    word: 'THROUGH',
    rule: 'in one side, out the other',
    path: 'M14 62 H146',
    draw: (ball) => (
      <g {...solid}>
        <path d="M106 40 L122 24 V72 L106 88 Z" {...hollow} />
        <g stroke="none">{ball}</g>
        <path d="M44 40 L60 24 H122 L106 40 Z" />
        <rect x="44" y="40" width="62" height="48" fillOpacity="0.55" />
      </g>
    ),
  },
  { word: 'PAST', rule: 'go by and continue', path: 'M14 98 H146', draw: (ball) => <><Box x={54} y={42} />{ball}</> },
  { word: 'ACROSS', rule: 'side to side', path: 'M16 62 H144', draw: (ball) => <><River />{ball}</> },
  { word: 'ALONG', rule: 'follow the line', path: 'M94 108 C86 82 140 56 132 16', draw: (ball) => <><River />{ball}</> },
  {
    word: 'AROUND',
    rule: 'in a circle',
    path: 'M36 80 A46 22 0 0 0 128 72 A46 22 0 0 0 42 62',
    // The front half of the circle is drawn again on top of the box.
    draw: (ball, id) => (
      <>
        {ball}
        <Box x={56} y={48} />
        <clipPath id={`${id}-front`}><rect y="72" width="160" height="48" /></clipPath>
        <g clipPath={`url(#${id}-front)`}>{ball}</g>
      </>
    ),
  },
  { word: 'UP', rule: 'to a higher place', path: 'M12 98 Q22 62 38 78 Q50 44 65 60 Q77 26 91 42 Q104 8 119 24', draw: (ball) => <><Stairs />{ball}</> },
  { word: 'DOWN', rule: 'to a lower place', path: 'M119 24 Q104 8 91 42 Q77 26 65 60 Q50 44 38 78 Q22 62 12 98', draw: (ball) => <><Stairs />{ball}</> },
  { word: 'AWAY FROM', rule: 'get farther', path: 'M78 78 L144 22', draw: (ball) => <><Box x={14} y={62} />{ball}</> },
];

function MovementScene({ word, rule, path, radius = [8, 8], draw, reduce }) {
  const id = useId();
  return (
    <Scene word={word} rule={rule} color="var(--accent)">
      <defs>
        <marker id={`${id}-dot`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="5" fill="var(--c)" />
        </marker>
        <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="var(--c)" />
        </marker>
      </defs>
      {draw(<Mover id={id} path={path} radius={radius} reduce={reduce} />, id)}
    </Scene>
  );
}

export default function MovementVisual() {
  const reduce = useReducedMotion();
  return (
    <section className="prep-visual" aria-label="Animated examples">
      <h2 className="guide-sub">{reduce ? 'Movement: follow the arrow' : 'Movement: watch the ball'}</h2>
      <div className="prep-scenes">
        {SCENES.map((s) => <MovementScene key={s.word} {...s} reduce={reduce} />)}
      </div>
    </section>
  );
}
