import { compute, pick, together, written } from './practice.js';
import { groupingHint, groupBuild, model, multiply, writeFact } from './group-questions.js';

const repeat = (size, rows) => written('Write the repeated addition for all the rows.', '', `${Array(rows).fill(size).join('+')}=${size*rows}`,
  'Write one addend for each row, then write the total after the equals sign.', { rows: Array(rows).fill(size) });
const bakeryFact = (rows, size) => writeFact('Write a multiplication sentence. Put the number of rows first.',
  rows, '×', size, rows * size, groupingHint);
const pair = total => model('pair', { total, icon:'🧦', item:'socks' });
const clock = size => model('clock', { size });
const rotate = (rows, size) => model('rotate', { rows, size, icon:'🥐' });
const facts = factor => ({ factTable: factor });

const unequal = (rows, size, shortRow) => ({
  ...pick('One row has a different number of rolls. Which row needs another roll?', '', `Row ${shortRow + 1}`,
    rows.map((_, i) => `Row ${i + 1}`), `Compare each row with ${size} rolls.`),
  rows,
});
const doubleLink = n => together(multiply(n,5), multiply(n,10),
  pick('Explain how the totals are related.', `${n} × 5 and ${n} × 10`, 'Each group of ten is twice a group of five.',
    ['Each group of ten is twice a group of five.', 'There are twice as many groups of ten.'], 'The number of groups stays the same.'));
const turnedFacts = (rows, size) => together(bakeryFact(rows,size), writeFact('Write the new multiplication sentence after turning the tray.',
  size, '×', rows, rows * size, groupingHint),
  pick('Explain why the total stayed the same.', '', 'The rolls changed direction. None were added or taken away.',
    ['The turn doubled the number of rolls.', 'The rolls changed direction. None were added or taken away.'], 'Notice that every roll is still there.'));
const picnicFact = (tables, cups) => writeFact('Write the multiplication sentence for the picnic. Put the number of tables first.',
  tables, '×', cups, tables * cups, groupingHint);

export const m05 = [
  {
    id: 'G2-M05-L01', unitId: 'M05', short: 'Multiply equal groups', title: 'Bakery Trays', type: 'math-practice',
    art: ['🥐', '🧺', '🍞'],
    intro: 'The bakery needs rolls in equal rows. Fill the tray and write the order in two ways.',
    model: 'Three rows of five rolls give 5 + 5 + 5 = 15. We can write the same groups as 3 × 5 = 15. The first number tells how many rows, and the second tells how many in each row.',
    guided: [groupBuild(3,5), together(repeat(5,3), bakeryFact(3,5)), multiply(3,5,facts(5))],
    check: [groupBuild(4,5), together(repeat(5,4), bakeryFact(4,5)), unequal([5,4,5,5],5,1)],
    retry: [groupBuild(5,4), together(repeat(4,5), bakeryFact(5,4)), unequal([3,3,2,3],3,2)],
  },
  {
    id: 'G2-M05-L02', unitId: 'M05', short: 'Multiply by two and spot odd and even', title: 'Sock Station', type: 'math-practice',
    art: ['🧦', '🧸', '🧺'],
    intro: 'Pack pairs of socks for the toys. Look for an extra sock that cannot find a partner.',
    model: 'Four toys need two socks each. That is 4 × 2 = 8. Eight is even because every sock has a partner. With nine socks, one has no partner, so nine is odd.',
    guided: [groupBuild(4,2,'pairs','socks','🧦'), pair(9), multiply(6,2,facts(2)), multiply(10,2,facts(2))],
    check: [multiply(7,2), multiply(12,2), pair(19), pair(24)],
    retry: [multiply(8,2), multiply(11,2), pair(17), pair(22)],
  },
  {
    id: 'G2-M05-L03', unitId: 'M05', short: 'Multiply by five and ten', title: 'Bundle and Clock Market', type: 'math-practice',
    art: ['🕰️', '📦', '🔢'],
    intro: 'Pack bundles for the market. Then count in fives around the clock to find how long you have before the market opens.',
    model: 'Six groups of five make 30 and six groups of ten make 60. Each group of ten is twice as big. Six five-minute jumps on a clock take 30 minutes.',
    guided: [clock(6), groupBuild(6,10,'bundles','seeds','🌱'), doubleLink(6), clock(12), multiply(8,5,facts(5)), multiply(12,10,facts(10))],
    check: [multiply(7,5), multiply(8,10), multiply(12,5), doubleLink(9), clock(7)],
    retry: [multiply(6,5), multiply(9,10), multiply(11,5), doubleLink(8), clock(9)],
  },
  {
    id: 'G2-M05-L04', unitId: 'M05', short: 'Swap the factors', title: 'Turn the Tray', type: 'math-practice',
    art: ['🥐', '↪️', '🔢'],
    intro: 'Turn a tray of rolls and see what happens to the rows and the total.',
    model: 'Two rows with five rolls in each make ten. Turn the tray a quarter turn. Now there are five rows with two in each. 2 × 5 and 5 × 2 both make ten.',
    guided: [rotate(2,5), rotate(4,2), turnedFacts(4,2)],
    check: [rotate(5,4), turnedFacts(5,4)],
    retry: [rotate(3,5), turnedFacts(3,5)],
  },
  {
    id: 'G2-M05-L05', unitId: 'M05', short: 'Check a picnic multiplication order', title: 'Picnic Order Check', type: 'math-practice',
    art: ['🧺', '🥤', '🍓'],
    intro: 'Set out enough snacks and cups for the picnic. Check the order before the guests arrive.',
    model: 'Four bags for the picnic need five pieces of fruit each. 5 + 5 + 5 + 5 = 20, so 4 × 5 = 20. Every bag needs the same amount.',
    guided: [groupBuild(6,2,'bags','pieces of fruit','🍓'), groupBuild(3,10,'boxes','snacks','🍇'), groupBuild(4,3,'packs','snacks','🍇')],
    check: [
      groupBuild(6,5,'tables','cups','🥤',5), picnicFact(6,5),
      together(repeat(3,4), compute('12 snacks in packs of 3 makes □ packs.',4,'Count in threes until you reach 12.')),
    ],
    retry: [
      groupBuild(7,5,'tables','cups','🥤',6), picnicFact(7,5),
      together(repeat(3,5), compute('15 snacks in packs of 3 makes □ packs.',5,'Count in threes until you reach 15.')),
    ],
  },
];
