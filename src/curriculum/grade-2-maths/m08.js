import { as, pick, together, written } from './practice.js';

const workshop = (kind, task) => as('fraction-workshop', { kind, ...task });
const align = (...strips) => workshop('overlay', { strips });
const order = (cards, reverse = false) => workshop('order', { cards, reverse });
const train = (start, step, count) => {
  const stops = Array.from({ length: count }, (_, i) => start + (i + 1) * step);
  const end = stops.at(-1);
  return workshop('train', { start, step, stops, options: [...new Set([start + step - 1, ...stops, Math.min(end + 1, 40)])] });
};
const labelStop = whole => workshop('train', {
  start: whole * 4, stops: [whole * 4 + 2], options: [1, 2, 3, 4].map(quarter => whole * 4 + quarter), alias: `${whole} and 2/4`,
});
const matchingCounts = total => together(
  written('Share the counters in halves. How many counters are in one half?', `${total} counters`, total / 2,
    'Split the counters into two equal groups.', { fractionStrips: [{ fraction: [1, 2] }] }),
  written('Now share the same counters in quarters. How many counters are in two quarters?', `${total} counters`, total / 2,
    'Split into four equal groups and add two groups.', { fractionStrips: [{ fraction: [2, 4] }] }),
);
const explainWhole = pick('Why do these strips show the same amount?', '1/2 = 2/4', 'The wholes are the same size and the shaded ends line up.',
  ['The wholes are the same size and the shaded ends line up.', 'Every strip with two shaded parts shows the same amount.'],
  'Check the length of each whole and where the shading ends.');
const completeThird = written('How many sixths line up with one third? Write the missing top number.', '1/3 = □/6', 2,
  'Split each third in two. One third covers two of the smaller parts.', { fractionStrips: [{ fraction: [1, 3] }, { fraction: [0, 6] }] });
const completeHalf = written('How many eighths line up with one half? Write the missing top number.', '1/2 = □/8', 4,
  'If a whole has eight equal parts, four parts reach halfway.', { fractionStrips: [{ fraction: [1, 2] }, { fraction: [0, 8] }] });
const compareThirdQuarter = {
  ...pick('Why is one third bigger than one quarter here?', '', 'The same whole is cut into fewer pieces, so each third is bigger.',
    ['The same whole is cut into fewer pieces, so each third is bigger.', 'A piece is bigger whenever the bottom number is bigger.'],
    'Look at how much space one piece covers on each equal strip.'),
  fractionStrips: [{ fraction: [1, 3], label: '1/3' }, { fraction: [1, 4], label: '1/4' }],
};
const half = [1, 2];
const third = [1, 3];
const quarter = [1, 4];
const two = [2, 4];
const three = [3, 4];

export const m08 = [
  {
    id: 'G2-M08-L01', unitId: 'M08', short: 'Match one half and two quarters', title: 'Same Share Strips', type: 'math-practice',
    art: ['🎀', '🟧', '✂️'],
    intro: 'Line up two ribbons. See whether one half ends in the same place as two quarters.',
    model: 'Start with two strips of the same length. Two quarters cover exactly the same length as one half. Fractions that name the same amount are called equivalent fractions.',
    guided: [align(half, two), matchingCounts(12), matchingCounts(16)],
    check: [align(two, half), matchingCounts(20), explainWhole],
    retry: [align(half, two), matchingCounts(24), explainWhole],
  },
  {
    id: 'G2-M08-L02', unitId: 'M08', short: 'Match other equal fractions', title: 'Fraction Match Lab', type: 'math-practice',
    art: ['🔍', '🎀', '🟨'],
    intro: 'Line up strips cut into different numbers of parts. Find the ones whose shaded ends match.',
    model: 'One half, two quarters and four eighths all reach the middle of the same whole. One third also covers the same amount as two sixths or three ninths.',
    guided: [align(two, [4, 8]), align(third, [2, 6]), align([2, 6], [3, 9])],
    check: [align([4, 8], half), align([3, 9], third), align([2, 8], half), completeThird],
    retry: [align(half, [4, 8]), align(third, [2, 6]), align([2, 9], third), completeHalf],
  },
  {
    id: 'G2-M08-L03', unitId: 'M08', short: 'Arrange fractions by size', title: 'Ribbon Length Race', type: 'math-practice',
    art: ['🎀', '🏁', '🏅'],
    intro: 'Race the shaded parts along a track. The ribbons start the same length, so compare only the shaded parts.',
    model: 'If equal ribbons are cut into four, three and two equal parts, one quarter is the shortest and one half is the longest. Two quarters and one half tie.',
    guided: [order([half, quarter, third]), order([two, quarter, three, half], true)],
    check: [order([three, quarter, third, half]), order([third, two, half, three, quarter], true), compareThirdQuarter],
    retry: [order([half, third, three, quarter], true), order([two, third, quarter, half]), compareThirdQuarter],
  },
  {
    id: 'G2-M08-L04', unitId: 'M08', short: 'Count in halves and quarters to ten', title: 'Fraction Train', type: 'math-practice',
    art: ['🚂', '🚉', '🎟️'],
    intro: 'Drive a train along a number line. Pass quarter stops, half stops and whole-number stations.',
    model: 'The quarter stops from one are 1¼, 1½, 1¾ and 2. A half is two quarters, so 1½ and 1 and 2/4 are two names for the same stop.',
    guided: [train(4, 1, 4), train(14, 1, 4), train(32, 2, 3), labelStop(1)],
    check: [train(31, 1, 4), train(34, 2, 3), labelStop(9)],
    retry: [train(35, 1, 4), train(30, 2, 3), labelStop(8)],
  },
];
