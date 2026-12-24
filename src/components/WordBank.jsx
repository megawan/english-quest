import React, { useMemo, useState } from 'react';
import { useApp } from '../App.jsx';
import { TRACKS } from '../data/levels.js';
import { WORDS } from '../data/words.js';
import { speak, hasSpeech } from '../speech.js';
import Icon from './Icon.jsx';
import Flashcards, { ROUND_SIZE } from './Flashcards.jsx';

export default function WordBank() {
  const { t, state, toggleSaved, openLesson } = useApp();
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [studying, setStudying] = useState(false);
  const canSpeak = state.profile.voice && hasSpeech();
  const trackName = (id) => TRACKS.find((tr) => tr.id === id)?.title;

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return WORDS.filter(
      (w) =>
        (type === 'all' || w.trackId === type) &&
        (!savedOnly || state.saved[w.key]) &&
        (!needle || `${w.term} ${w.text} ${w.example}`.toLowerCase().includes(needle)),
    );
  }, [q, type, savedOnly, state.saved]);

  const savedCount = WORDS.filter((w) => state.saved[w.key]).length;

  if (studying) return <Flashcards words={list} onExit={() => setStudying(false)} />;

  return (
    <div className="wordbank">
      <header className="page-head">
        <div>
          <h1>{t('wordBank')}</h1>
          <p className="muted">{t('wordBankSub')}</p>
        </div>
      </header>

      <div className="wb-search">
        <Icon name="search" size={18} />
        <input className="text-input" type="search" value={q} placeholder={t('searchWords')} aria-label={t('searchWords')} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="wb-filters" role="group">
        <button className={`chip ${!savedOnly && type === 'all' ? 'on' : ''}`} onClick={() => { setType('all'); setSavedOnly(false); }}>{t('allTypes')}</button>
        <button className={`chip ${savedOnly ? 'on' : ''}`} onClick={() => setSavedOnly((v) => !v)}>
          <Icon name="bookmark" size={14} fill={savedOnly} /> {t('savedOnly')} ({savedCount})
        </button>
        {TRACKS.map((tr) => (
          <button key={tr.id} className={`chip ${type === tr.id ? 'on' : ''}`} onClick={() => setType(type === tr.id ? 'all' : tr.id)}>{tr.title}</button>
        ))}
      </div>

      <div className="row-between fc-start">
        <p className="muted tiny">{list.length} {t('words')}</p>
        <button type="button" className="chip on" disabled={list.length === 0} onClick={() => setStudying(true)}>
          <Icon name="play" size={14} fill /> {t('cardsStart')} ({Math.min(list.length, ROUND_SIZE)})
        </button>
      </div>

      {list.length === 0 ? (
        <p className="muted center">{savedOnly && !q ? t('noSaved') : t('noWords')}</p>
      ) : (
        <ul className="guide-points">
          {list.map((w) => {
            const on = !!state.saved[w.key];
            return (
              <li key={w.key} className="guide-point">
                <div className="point-head">
                  <strong>{w.term}</strong>
                  <button type="button" className={`bm-btn ${on ? 'on' : ''}`} aria-pressed={on} aria-label={on ? t('unsave') : t('save')} onClick={() => toggleSaved(w.key)}>
                    <Icon name="bookmark" size={18} fill={on} />
                  </button>
                </div>
                <p>{w.text}</p>
                <div className="guide-example">
                  <span className="ex-label">{t('example')}</span>
                  <span className="ex-text">{w.example}</span>
                  {canSpeak && (
                    <button type="button" className="ex-listen" aria-label={t('listen')} onClick={() => speak(w.example)}>
                      <Icon name="volume" size={16} />
                    </button>
                  )}
                </div>
                <p className="wb-meta tiny muted">{trackName(w.trackId)} · {t('fromLesson')} {w.lessonTitle}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
