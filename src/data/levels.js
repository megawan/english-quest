import { TRACKS as B1 } from './b1.js';
import { TRACKS as B2 } from './b2.js';

const tagged = (lessons, level) => lessons.map((l) => ({ ...l, level }));

// One track per category, easier (B1) lessons first. The B1 track of category `x` has the id `b1-x`.
export const TRACKS = B2.map((track) => ({
  ...track,
  lessons: [...tagged(B1.find((t) => t.id === `b1-${track.id}`)?.lessons ?? [], 'B1'), ...tagged(track.lessons, 'B2')],
}));

export const ALL_LESSONS = TRACKS.flatMap((t) => t.lessons);
export const getLesson = (id) => ALL_LESSONS.find((l) => l.id === id);
