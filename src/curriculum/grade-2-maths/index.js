import { m01 } from './m01.js';

export const gradeTwoMaths = {
  id: 'grade-2-maths',
  grade: 2,
  subject: 'Maths',
  lessons: m01,
  units: [
    { id: 'M01', title: 'Counting and place value', celebration: 'You counted to 200 and showed numbers in different ways!' },
    { id: 'M02', title: 'Number order and counting steps' },
  ],
  homeGuide: [
    'Make paper seeds and put ten in each envelope. Count across 99 to 100 and across 199 to 200. Swap ten envelopes for a hundred card.',
    'Write number words on pretend envelopes and match them to numeral cards. Swap roles and write a new address.',
    'Give your child 34 with bundles and loose counters. Ask them to trade one ten, show that they still have 34, then take away six.',
    'Stretch a string across a table. Mark 0, 50 and 100. Ask your child to place 72 near the right spot, then check it with a closer scale.',
  ],
};
