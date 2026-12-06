import { missingStep, neighbour } from './number-paths.js';

export const m04 = [
  {
    id: 'M04-L012', title: 'Number Path Hops', short: 'Hop forwards and back', art: ['🐇', '🌿', '🥕'],
    intro: 'Help the rabbit hop home. Some trails count up and some count down.',
    model: 'Look at the first two stones. If the numbers get bigger, count forwards by one. If they get smaller, count backwards by one.',
    type: 'number-hops',
    guided: [
      missingStep([18, 19, null, 21, 22], 20, [21, 20, 19], 'Count forwards. Which stone comes after 19?'),
      missingStep([32, 31, null, 29, 28], 30, [30, 28, 32], 'Count backwards. Which stone comes after 31 on this trail?'),
    ],
    check: [
      missingStep([47, 48, 49, null, 51], 50, [48, 51, 50], 'The numbers are getting bigger. Fill the missing stone.'),
      missingStep([72, 71, null, 69, 68], 70, [71, 70, 69], 'The numbers are getting smaller. Fill the missing stone.'),
      missingStep([96, 97, 98, 99, null], 100, [100, 98, 99], 'Count forwards to the finish.'),
      missingStep([100, 99, null, 97, 96], 98, [97, 98, 99], 'Count backwards from 100.'),
    ],
    retry: [
      missingStep([57, 58, null, 60, 61], 59, [60, 59, 58], 'Count forwards by one.'),
      missingStep([82, 81, null, 79, 78], 80, [79, 81, 80], 'Count backwards by one.'),
      missingStep([97, 98, 99, null], 100, [99, 100, 98], 'Count forwards to the finish.'),
      missingStep([100, null, 98, 97, 96], 99, [98, 97, 99], 'Count backwards from 100.'),
    ],
  },
  {
    id: 'M04-L013', title: 'Neighbour Numbers', short: 'One more or less', art: ['🏡', '🏠', '🏡'],
    intro: 'Find the house one step before or one step after a number.',
    model: 'One more means take one step to the right. One less means take one step to the left.',
    type: 'number-neighbour',
    guided: [neighbour(12, 1, [12, 13, 14]), neighbour(18, -1, [17, 19, 18])],
    check: [neighbour(19, 1, [18, 20, 19]), neighbour(30, -1, [30, 31, 29]), neighbour(64, 1, [65, 63, 64]), neighbour(100, -1, [98, 99, 100])],
    retry: [neighbour(16, -1, [17, 16, 15]), neighbour(39, 1, [40, 38, 39]), neighbour(80, -1, [80, 79, 81]), neighbour(99, 1, [98, 100, 99])],
  },
  {
    id: 'M04-L014', title: 'Pair Patrol', short: 'Count in twos', art: ['🧦', '👟', '2'],
    intro: 'There are two shoes in each pair. Can you count all the shoes by pairs?',
    model: 'Touch the pairs in order and say two, four, six, eight. Each new pair adds two.',
    type: 'count-by',
    guided: [{ step: 2, groups: 3 }],
    check: [{ step: 2, groups: 4 }, { step: 2, groups: 5 }, { step: 2, groups: 8 }],
    retry: [{ step: 2, groups: 2 }, { step: 2, groups: 6 }, { step: 2, groups: 9 }],
  },
  {
    id: 'M04-L015', title: 'High-Five and Ten-Step', short: 'Count in fives and tens', art: ['🖐️', '🚀', '🔟'],
    intro: 'Power up a rocket by counting hands in fives and fuel packs in tens.',
    model: 'Each hand has five fingers. Each fuel pack holds ten dots. Count one group at a time.',
    type: 'count-by',
    guided: [{ step: 5, groups: 3 }, { step: 10, groups: 3 }],
    check: [{ step: 5, groups: 4 }, { step: 10, groups: 7 }, { step: 10, groups: 10 }],
    retry: [{ step: 5, groups: 5 }, { step: 10, groups: 8 }, { step: 10, groups: 10 }],
  },
  {
    id: 'M04-L016', title: 'Build a Number City', short: 'Build tens and ones', art: ['🏢', '🏠', '🏙️'],
    intro: 'Build a city with towers of ten and houses worth one.',
    model: 'A tower has ten floors. A house is one. Two towers and three houses make 23.',
    type: 'place-value',
    guided: [14, 23].map(count => ({ count })),
    check: [30, 46, 78, 100].map(count => ({ count })),
    retry: [20, 35, 92, 100].map(count => ({ count })),
  },
  {
    id: 'M04-L017', title: 'What Comes Next?', short: 'Fix the patterns', art: ['🟢', '🔶', '🌉'],
    intro: 'Fix the pattern bridge by choosing the missing shape or number.',
    model: 'Look for the part that repeats. On a number bridge, look at how much the numbers jump each time.',
    type: 'patterns',
    guided: [
      { tiles: ['circle', 'triangle', 'circle', 'triangle', null], shape: 'circle', options: ['triangle', 'circle', 'square'], rule: 'A circle then a triangle. Repeat!' },
      missingStep([2, 4, 6, null, 10], 8, [7, 8, 9], 'These numbers go up in twos. Fill the gap.'),
    ],
    check: [
      { tiles: ['square', 'circle', 'circle', 'square', 'circle', null], shape: 'circle', options: ['square', 'triangle', 'circle'], rule: 'A square then two circles. Repeat!' },
      missingStep([14, 16, 18, null, 22], 20, [19, 20, 21], 'How much does the number jump each time?'),
      missingStep([25, 30, null, 40, 45], 35, [35, 36, 34], 'Keep the number pattern going.'),
      missingStep([60, 70, 80, null, 100], 90, [85, 95, 90], 'Keep the number pattern going.'),
    ],
    retry: [
      { tiles: ['triangle', 'triangle', 'square', 'triangle', 'triangle', null], shape: 'square', options: ['circle', 'square', 'triangle'], rule: 'Two triangles then a square. Repeat!' },
      missingStep([24, 26, null, 30, 32], 28, [29, 27, 28], 'How much does the number jump each time?'),
      missingStep([45, 50, 55, null, 65], 60, [59, 60, 61], 'Keep the number pattern going.'),
      missingStep([50, 60, null, 80, 90], 70, [70, 75, 65], 'Keep the number pattern going.'),
    ],
  },
];
