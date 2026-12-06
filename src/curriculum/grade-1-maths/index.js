import { units } from './units.js';
import { digitStrokes, shapeTiles, toys } from './visuals.js';
import { unitQuizzes } from './quizzes.js';
import { m01 } from './m01.js';
import { m02 } from './m02.js';
import { m03 } from './m03.js';
import { m04 } from './m04.js';
import { m05 } from './m05.js';
import { m06 } from './m06.js';
import { m07 } from './m07.js';
import { m08 } from './m08.js';

export const lessons = [...m01, ...m02, ...m03, ...m04, ...m05, ...m06, ...m07, ...m08];

export const gradeOneMaths = {
  id: 'grade-1-maths',
  grade: 1,
  subject: 'Maths',
  completionTitle: 'You’re a Number Explorer!',
  units,
  lessons,
  quizzes: unitQuizzes,
  visuals: { digitStrokes, shapeTiles, toys },
};
