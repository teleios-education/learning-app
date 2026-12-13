import { units } from './units.js';
import { digitStrokes, shapeTiles, toys } from './visuals.js';
import { m01 } from './m01.js';
import { m01Narration } from './m01-narration.js';
import { gradeOneNarrationIndex } from './narration-index.js';
import { m02 } from './m02.js';
import { m03 } from './m03.js';
import { m04 } from './m04.js';
import { m05 } from './m05.js';
import { m06 } from './m06.js';
import { m07 } from './m07.js';
import { m08 } from './m08.js';
import { m09 } from './m09.js';
import { m10 } from './m10.js';
import { m11 } from './m11.js';
import { m12 } from './m12.js';
import { m13 } from './m13.js';
import { m14 } from './m14.js';
import { m15 } from './m15.js';
import { m16 } from './m16.js';
import { countingReviews } from './counting-reviews.js';
import { operationsReviews } from './operations-reviews.js';
import { everydayReviews } from './everyday-reviews.js';
import { shapesDataReviews } from './shapes-data-reviews.js';
import { gradeOneRetryOrder } from './retry-order.js';

export const lessons = [...m01, ...m02, ...m03, ...m04, ...m05, ...m06, ...m07, ...m08, ...m09, ...m10, ...m11, ...m12, ...m13, ...m14, ...m15, ...m16];

export const gradeOneMaths = {
  id: 'grade-1-maths',
  grade: 1,
  subject: 'Maths',
  completionTitle: 'You’re a Number Explorer!',
  units,
  lessons,
  retryOrder: gradeOneRetryOrder,
  narration: {
    ...m01Narration,
    ...Object.fromEntries(Object.entries(gradeOneNarrationIndex).map(([prompt, id]) => [prompt, {
      cedar: `audio/grade-1-maths/${id}-cedar.m4a`,
      marin: `audio/grade-1-maths/${id}-marin.m4a`,
    }])),
  },
  quizzes: [...countingReviews, ...operationsReviews, ...everydayReviews, ...shapesDataReviews],
  visuals: { digitStrokes, shapeTiles, toys },
};
