import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../App.jsx';
import { speak, hasSpeech } from '../speech.js';
import { shuffle } from '../util.js';
import Icon from './Icon.jsx';

export const ROUND_SIZE = 20;

// One round of self-graded cards. Cards marked "still learning" go to the back until every card is known.
export default function Flashcards({ words, onExit }) {
  const { t, state } = useApp();
  const reduceMotion = useReducedMotion();
  const deal = () => shuffle(words).slice(0, ROUND_SIZE);
  const [queue, setQueue] = useState(deal);
  const [total, setTotal] = useState(queue.length);
  const [flipped, setFlipped] = useState(false);
  const [turn, setTurn] = useState(0);
  const card = queue[0];
  const canSpeak = state.profile.voice && hasSpeech();

  const grade = (known) => {
    setQueue(([first, ...rest]) => (known ? rest : [...rest, first]));
    setFlipped(false);
    setTurn((n) => n + 1);
  };

  const restart = () => {
    const next = deal();
    setQueue(next);
    setTotal(next.length);
    setFlipped(false);
    setTurn((n) => n + 1);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!card || !flipped) return undefined;
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1') grade(false);
      else if (e.key === '2') grade(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, flipped]);

  if (!card) {
    return (
      <div className="flashcards center">
        <span className="track-ico"><Icon name="check" size={22} strokeWidth={3} /></span>
        <h1>{t('cardsDone')}</h1>
        <p className="muted">{total} {t('cardsKnown')}</p>
        <div className="guide-actions">
          <button type="button" className="btn primary big" autoFocus onClick={restart}><Icon name="rotate" size={18} /> {t('cardsAgain')}</button>
          <button type="button" className="btn ghost" onClick={onExit}>{t('cardsExit')}</button>
        </div>
      </div>
    );
  }

  const known = total - queue.length;

  return (
    <div className="flashcards">
      <div className="row-between">
        <button type="button" className="chip" onClick={onExit}><Icon name="x" size={14} /> {t('cardsExit')}</button>
        <span className="muted small">{known}/{total} {t('cardsKnown')}</span>
      </div>
      <div className="bar slim" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={known}>
        <div className="bar-fill" style={{ width: `${(known / total) * 100}%` }} />
      </div>

      <div aria-live="polite">
        <motion.button
          key={`${turn}-${flipped}`}
          type="button"
          className="panel fc-card"
          autoFocus
          initial={reduceMotion ? false : { rotateY: -90 }}
          animate={{ rotateY: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setFlipped((v) => !v)}
        >
          {flipped ? (
            <>
              <span className="eyebrow">{card.term}</span>
              <span className="fc-text">{card.text}</span>
              <span className="muted"><em>{card.example}</em></span>
            </>
          ) : (
            <>
              <span className="fc-term">{card.term}</span>
              <span className="muted tiny">{t('cardFlip')}</span>
            </>
          )}
        </motion.button>
      </div>

      {canSpeak && (
        <button type="button" className="chip" onClick={() => speak(flipped ? card.example : card.term)}>
          <Icon name="volume" size={14} /> {t('listen')}
        </button>
      )}

      {flipped && (
        <div className="fc-grade">
          <button type="button" className="btn danger-outline" onClick={() => grade(false)}>{t('cardAgain')} (1)</button>
          <button type="button" className="btn primary" onClick={() => grade(true)}>{t('cardGot')} (2)</button>
        </div>
      )}
    </div>
  );
}
