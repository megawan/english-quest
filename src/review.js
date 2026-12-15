import { ALL_LESSONS } from './data/levels.js';
import { lessonQuestions } from './data/build.js';
import { daysFromToday, todayStr } from './util.js';

// Days to wait before each review. A question is dropped once it passes the last one.
const INTERVALS = [1, 3, 7, 14];
export const REVIEW_SIZE = 15;

// Reviews cover every level, whichever one is selected.
const QUESTIONS = new Map(ALL_LESSONS.flatMap(lessonQuestions).map((q) => [q.key, q]));

const schedule = (step) => ({ step, due: daysFromToday(INTERVALS[step]) });

// A wrong answer (in a lesson or a review) starts the question over.
// Only a correct answer in a review moves it forward.
export function applyAnswer(reviews, { key, ok, inReview }) {
  if (!ok) return { ...reviews, [key]: schedule(0) };
  if (!inReview || !reviews[key]) return reviews;
  const step = reviews[key].step + 1;
  if (step < INTERVALS.length) return { ...reviews, [key]: schedule(step) };
  const { [key]: _mastered, ...rest } = reviews;
  return rest;
}

// Scheduled questions, oldest first. Skips questions that were since edited or removed.
export function scheduledQuestions(reviews) {
  return Object.keys(reviews)
    .filter((key) => QUESTIONS.has(key))
    .sort((a, b) => reviews[a].due.localeCompare(reviews[b].due))
    .map((key) => ({ ...QUESTIONS.get(key), due: reviews[key].due }));
}

export const dueQuestions = (reviews) => scheduledQuestions(reviews).filter((q) => q.due <= todayStr());
