import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../App.jsx';
import { speak, hasSpeech } from '../speech.js';
import { playSound } from '../sound.js';
import { shuffle } from '../util.js';
import Icon from './Icon.jsx';

// Build-a-phrase game for adjective order: tap the adjectives in the order English says them.

const SLOTS = [
  { name: 'Opinion', ask: 'what you think', color: '#ec4899' },
  { name: 'Size', ask: 'how big', color: '#f59e0b' },
  { name: 'Age', ask: 'how old', color: '#10b981' },
  { name: 'Shape', ask: 'what shape', color: '#0ea5e9' },
  { name: 'Colour', ask: 'what colour', color: '#b45309' },
  { name: 'Origin', ask: 'where from', color: '#f97316' },
  { name: 'Material', ask: 'made of', color: '#8b5cf6' },
  { name: 'Purpose', ask: 'used for', color: '#14b8a6' },
];

// `words` maps a slot index to its adjective. Not every object needs every slot.
const ROUNDS = [
  { emoji: '🚗', noun: 'car', words: { 1: 'big', 2: 'old', 4: 'red' } },
  { emoji: '👜', noun: 'bag', words: { 0: 'lovely', 4: 'black', 5: 'Italian', 6: 'leather', 7: 'shopping' } },
  { emoji: '🍵', noun: 'table', words: { 0: 'beautiful', 1: 'small', 2: 'old', 3: 'round', 4: 'brown', 5: 'Japanese', 6: 'wooden', 7: 'tea' } },
];

const deal = (i) => shuffle(Object.keys(ROUNDS[i].words).map(Number));

export default function AdjectiveVisual() {
  const { state } = useApp();
  const reduce = useReducedMotion();
  const [round, setRound] = useState(0);
  const [bank, setBank] = useState(() => deal(0));
  const [placed, setPlaced] = useState(0);
  const [miss, setMiss] = useState(null);

  const { emoji, noun, words } = ROUNDS[round];
  const order = Object.keys(words).map(Number); // integer keys come out in ascending, which is the English order
  const done = placed === order.length;
  const used = order.slice(0, placed);
  const first = used.length ? words[used[0]] : noun;
  const phrase = `${/^[aeiou]/i.test(first) ? 'an' : 'a'} ${[...used.map((s) => words[s]), noun].join(' ')}`;

  const start = (i) => {
    setRound(i);
    setBank(deal(i));
    setPlaced(0);
    setMiss(null);
  };

  const pick = (slot) => {
    const next = order[placed];
    if (slot !== next) {
      setMiss(slot);
      if (state.profile.sound) playSound('wrong');
      return;
    }
    setMiss(null);
    setPlaced(placed + 1);
    if (state.profile.sound) playSound(placed + 1 === order.length ? 'correct' : 'tap');
  };

  let message = 'Tap the adjective that comes first.';
  if (miss !== null) message = `Not yet. ${SLOTS[order[placed]].name} comes before ${SLOTS[miss].name.toLowerCase()}.`;
  else if (done) message = 'That is the natural order. Say it aloud!';
  else if (placed) message = 'Good. What comes next?';

  return (
    <section className="prep-visual" aria-label="Adjective order game">
      <h2 className="guide-sub">The order</h2>
      <ol className="adj-slots">
        {SLOTS.map((s, i) => {
          const filled = used.includes(i);
          return (
            <li key={s.name} className={`adj-slot ${filled ? 'on' : ''} ${i in words ? '' : 'skip'}`} style={{ '--c': s.color }}>
              <span className="adj-num">{i + 1}</span>
              <b>{s.name}</b>
              <span className="adj-ask">{s.ask}</span>
              {filled && (
                <motion.span className="adj-word" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  {words[i]}
                </motion.span>
              )}
            </li>
          );
        })}
      </ol>

      <h2 className="guide-sub">Your turn: {noun} ({round + 1}/{ROUNDS.length})</h2>
      <div className="adj-play">
        <div className="adj-object" aria-hidden="true">{emoji}</div>
        <p className="adj-phrase">
          {phrase}
          {done && state.profile.voice && hasSpeech() && (
            <button type="button" className="ex-listen" aria-label="Listen" onClick={() => speak(phrase)}>
              <Icon name="volume" size={16} />
            </button>
          )}
        </p>
        <div className="tile-bank">
          {bank.filter((s) => !used.includes(s)).map((s) => (
            <motion.button
              key={`${round}-${s}`}
              type="button"
              className="tile"
              whileTap={{ scale: 0.94 }}
              animate={miss === s && !reduce ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
              onClick={() => pick(s)}
            >
              {words[s]}
            </motion.button>
          ))}
        </div>
        <p className={`adj-msg ${miss !== null ? 'bad' : ''}`} aria-live="polite">{message}</p>
        {done && (
          <button type="button" className="btn ghost" onClick={() => start((round + 1) % ROUNDS.length)}>
            {round + 1 < ROUNDS.length ? 'Next object' : 'Play again'} <Icon name="arrow" size={16} />
          </button>
        )}
      </div>
    </section>
  );
}
