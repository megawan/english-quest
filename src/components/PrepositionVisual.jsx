import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Animated pictures for "on, in, at": a ball shows the idea of point / surface / inside,
// then a time funnel shows year -> day -> hour.

const loop = (reduce, times) => (reduce ? { duration: 0 } : { duration: 3, repeat: Infinity, repeatDelay: 0.8, ease: 'easeInOut', times });

export function Scene({ word, rule, color, children }) {
  return (
    <figure className="prep-scene" style={{ '--c': color }}>
      <svg viewBox="0 0 160 120" role="img" aria-label={`${word}: ${rule}`}>{children}</svg>
      <figcaption>
        <strong>{word}</strong> <span>{rule}</span>
      </figcaption>
    </figure>
  );
}

function AtScene({ reduce }) {
  return (
    <Scene word="AT" rule="a point" color="var(--good)">
      <line x1="12" y1="88" x2="148" y2="88" stroke="var(--line)" strokeWidth="4" strokeLinecap="round" />
      <motion.circle cx="108" cy="88" r="7" fill="none" stroke="var(--c)" strokeWidth="2" animate={reduce ? { opacity: 0.6 } : { r: [7, 7, 16], opacity: [0, 0.9, 0] }} transition={loop(reduce, [0, 0.55, 1])} />
      <circle cx="108" cy="88" r="5" fill="var(--c)" />
      <line x1="108" y1="88" x2="108" y2="50" stroke="var(--c)" strokeWidth="3" strokeLinecap="round" />
      <rect x="92" y="34" width="32" height="16" rx="4" fill="var(--c)" />
      <text x="108" y="46" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">STOP</text>
      <motion.circle r="8" cy="77" fill="var(--ink-2)" initial={{ cx: 108 }} animate={{ cx: reduce ? 108 : [20, 108, 108] }} transition={loop(reduce, [0, 0.55, 1])} />
    </Scene>
  );
}

function OnScene({ reduce }) {
  return (
    <Scene word="ON" rule="a surface" color="var(--amber)">
      <rect x="30" y="82" width="100" height="8" rx="3" fill="var(--c)" />
      <rect x="38" y="90" width="8" height="22" fill="var(--c)" />
      <rect x="114" y="90" width="8" height="22" fill="var(--c)" />
      <motion.circle cx="80" r="8" fill="var(--ink-2)" initial={{ cy: 74 }} animate={{ cy: reduce ? 74 : [12, 74, 66, 74, 74] }} transition={loop(reduce, [0, 0.4, 0.55, 0.7, 1])} />
    </Scene>
  );
}

function InScene({ reduce }) {
  return (
    <Scene word="IN" rule="inside a space" color="var(--accent)">
      <motion.circle cx="80" r="8" fill="var(--ink-2)" initial={{ cy: 84 }} animate={{ cy: reduce ? 84 : [12, 84, 84] }} transition={loop(reduce, [0, 0.45, 1])} />
      <path d="M44 56 L52 108 H108 L116 56" fill="var(--c)" fillOpacity="0.16" stroke="var(--c)" strokeWidth="4" strokeLinejoin="round" />
      <line x1="40" y1="56" x2="120" y2="56" stroke="var(--c)" strokeWidth="4" strokeLinecap="round" />
    </Scene>
  );
}

// Biggest to smallest: in 2026 -> on May 5th -> at 8 p.m.
const STEPS = [
  { word: 'IN', text: '2026', note: 'year, month, season', color: 'var(--accent)' },
  { word: 'ON', text: 'May 5th', note: 'day, date', color: 'var(--amber)' },
  { word: 'AT', text: '8 p.m.', note: 'exact time', color: 'var(--good)' },
];

function TimeFunnel({ reduce }) {
  const [step, setStep] = useState(reduce ? STEPS.length - 1 : 0);

  useEffect(() => {
    if (reduce) return undefined;
    const id = setInterval(() => setStep((s) => (s + 1) % (STEPS.length + 1)), 1300);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <div className="prep-funnel" aria-label="in 2026, on May 5th, at 8 p.m.">
      {STEPS.map((s, i) => {
        const lit = reduce || i <= step;
        return (
          <motion.div
            key={s.word}
            className="funnel-row"
            style={{ '--c': s.color, width: `${100 - i * 14}%` }}
            animate={{ opacity: lit ? 1 : 0.3, scale: step === i && !reduce ? 1.03 : 1 }}
            transition={{ duration: 0.35 }}
          >
            <b>{s.word}</b>
            <span className="funnel-text">{s.text}</span>
            <span className="funnel-note">{s.note}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function PrepositionVisual() {
  const reduce = useReducedMotion();
  return (
    <section className="prep-visual" aria-label="Animated examples">
      <h2 className="guide-sub">Place: watch the ball</h2>
      <div className="prep-scenes">
        <AtScene reduce={reduce} />
        <OnScene reduce={reduce} />
        <InScene reduce={reduce} />
      </div>
      <h2 className="guide-sub">Time: big to small</h2>
      <TimeFunnel reduce={reduce} />
    </section>
  );
}
