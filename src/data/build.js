import { shuffle } from '../util.js';

function withShuffledOptions(q) {
  const options = shuffle(q.options);
  return { ...q, options, answerIdx: options.findIndex((o) => o.ok) };
}

// Identifies a question by its content, so saved reviews survive reordering a lesson.
function questionKey(lessonId, q) {
  const answer = q.kind === 'choice' ? q.options.find((o) => o.ok).text : q.answer.join(' ');
  return [lessonId, q.promptKey, q.stem?.text ?? '', q.stem?.gap ?? '', answer].join('|');
}

// Every question in a lesson, tagged with its lesson and review key.
export const lessonQuestions = (lesson) => lesson.questions.map((q) => ({ ...q, lessonId: lesson.id, key: questionKey(lesson.id, q) }));

// Builds a fresh, randomised run from tagged questions.
export function buildQuestions(questions) {
  return shuffle(questions).map((q, i) => {
    const base = q.kind === 'choice' ? withShuffledOptions(q) : { ...q, words: shuffle(q.answer) };
    return { ...base, qid: `${q.lessonId}-${i}-${Math.random().toString(36).slice(2, 6)}` };
  });
}
