import { as, pick, together, written } from './practice.js';
import { share } from './group-questions.js';

export const fractionNames = { '1/2': 'one half', '1/3': 'one third', '1/4': 'one quarter', '2/4': 'two quarters', '3/4': 'three quarters' };
const symbols = { '1/2': '½', '1/3': '⅓', '1/4': '¼', '3/4': '¾' };
const shape = ([taken, parts], grid = false) => as('fraction-workshop', { kind: 'shade', taken, parts, grid, name: fractionNames[`${taken}/${parts}`] });
const notation = (fraction, grid = false) => {
  const answer = fraction.join('/');
  return written('Write the fraction shaded in the picture. Use a slash, like 1/5.', '', answer,
    'Write the number shaded first. Then write how many equal parts are in the whole.', {
      fractionStrips: [{ fraction, grid }], also: [symbols[answer]].filter(Boolean),
    });
};
const amount = ([taken, parts], total, unit, story) => {
  const answer = total * taken / parts;
  return written(story, '', answer,
    `Split ${total} into ${parts} equal parts. ${taken === 1 ? 'Find the amount in one part.' : `Add ${taken} of those parts together.`}`,
    { fractionStrips: [{ fraction: [taken, parts], label: `Whole: ${total} ${unit}` }], success: `${fractionNames[`${taken}/${parts}`]} of ${total} ${unit} is ${answer} ${unit}.` });
};
const ribbon = (f, n) => amount(f, n, 'cm', `Cut ${fractionNames[f.join('/')]} of a ${n} cm ribbon. How many centimetres long is the piece?`);
const drink = (f, n) => amount(f, n, 'ml', `Pour ${fractionNames[f.join('/')]} of ${n} ml of juice into a cup. How many millilitres go in the cup?`);
const seeds = (f, n, item = 'seeds') => amount(f, n, item, `Take ${fractionNames[f.join('/')]} of ${n} ${item}. How many do you take?`);
const equalCut = (parts, answer) => ({
  ...pick('Which cut makes equal pieces? Tap the matching letter.', '', answer, ['A', 'B'], 'Look at the size of every piece. A fair cut makes them all the same size.'),
  fractionStrips: ['A', 'B'].map(label => ({ fraction: [0, parts], label, unequal: label !== answer })),
});
const halfEquation = total => written('Write the completed fraction sentence. Use 1/2 for one half.', `1/2 of ${total} = □`, `1/2 of ${total}=${total / 2}`,
  'Write 1/2 of the whole number, an equals sign, then the amount in one share.', { also: [`½ of ${total}=${total / 2}`] });
const unitFraction = fraction => pick(`Is ${fraction} a unit fraction or a fraction showing several parts?`, '', fraction.startsWith('1/') ? 'Unit fraction' : 'Several parts',
  ['Unit fraction', 'Several parts'], 'A unit fraction names one equal part. Its top number is 1.');

const half = [1, 2];
const third = [1, 3];
const quarter = [1, 4];
const two = [2, 4];
const three = [3, 4];

export const m07 = [
  {
    id: 'G2-M07-L01', unitId: 'M07', short: 'Find one half', title: 'Fair Picnic', type: 'math-practice',
    art: ['🥪', '🧺', '🍹'],
    intro: 'Make fair shares at a picnic. Cut the sandwich, measure ribbon and share the juice.',
    model: 'Two parts make halves when they are the same size. One half is written 1/2. If you share six picnic snacks equally between two plates, one half is three snacks.',
    guided: [equalCut(2, 'A'), shape(half), share(6, 2), together(seeds(half, 6, 'snacks'), halfEquation(6)), ribbon(half, 10), drink(half, 8)],
    check: [equalCut(2, 'B'), shape(half), notation(half), ribbon(half, 14), together(seeds(half, 10, 'toy pieces'), halfEquation(10)), drink(half, 12)],
    retry: [equalCut(2, 'A'), shape(half), notation(half), ribbon(half, 18), together(seeds(half, 12, 'toy pieces'), halfEquation(12)), drink(half, 16)],
  },
  {
    id: 'G2-M07-L02', unitId: 'M07', short: 'Find one third', title: 'Three Equal Stops', type: 'math-practice',
    art: ['🎟️', '🚉', '🎀'],
    intro: 'Split the tickets, ribbon and juice into three equal shares for a trip.',
    model: 'One third, or 1/3, means one out of three equal parts. Three equal trays holding twelve tickets have four tickets each. Four tickets are one third of twelve.',
    guided: [equalCut(3, 'A'), shape(third), share(15, 3, 'tickets', '🎟️'), seeds(third, 15, 'tickets'), ribbon(third, 12), drink(third, 9)],
    check: [equalCut(3, 'B'), shape(third), notation(third), seeds(third, 21), ribbon(third, 15), drink(third, 18)],
    retry: [equalCut(3, 'A'), shape(third), notation(third), seeds(third, 24), ribbon(third, 18), drink(third, 12)],
  },
  {
    id: 'G2-M07-L03', unitId: 'M07', short: 'Find one quarter', title: 'Quarter the Garden', type: 'math-practice',
    art: ['🌱', '🌻', '💧'],
    intro: 'Give one of four equal garden beds some seeds. Use the same idea to mark a path and share water.',
    model: 'One quarter, or 1/4, means one part out of four equal parts. Share twenty seeds equally across four garden beds. Each bed gets five seeds.',
    guided: [equalCut(4, 'B'), shape(quarter, true), share(20, 4, 'seeds', '🌱'), seeds(quarter, 20), ribbon(quarter, 12), drink(quarter, 8)],
    check: [shape(quarter, true), notation(quarter, true), seeds(quarter, 24), ribbon(quarter, 16), drink(quarter, 12)],
    retry: [shape(quarter), notation(quarter), seeds(quarter, 28), ribbon(quarter, 20), drink(quarter, 16)],
  },
  {
    id: 'G2-M07-L04', unitId: 'M07', short: 'Find two quarters', title: 'Two of the Four', type: 'math-practice',
    art: ['🌱', '🪴', '🎀'],
    intro: 'Fill two of four seed trays. Count how much goes into those two shares together.',
    model: 'Two quarters, or 2/4, means two out of four equal parts. One quarter of sixteen seeds is four seeds. Two quarters are four plus four, or eight seeds.',
    guided: [shape(two, true), notation(two, true), seeds(two, 16), ribbon(two, 12), drink(two, 8)],
    check: [shape(two), notation(two), ribbon(two, 20), seeds(two, 12), drink(two, 16)],
    retry: [shape(two, true), notation(two, true), ribbon(two, 24), seeds(two, 20), drink(two, 12)],
  },
  {
    id: 'G2-M07-L05', unitId: 'M07', short: 'Find three quarters and name unit fractions', title: 'Three Quarter Picnic', type: 'math-practice',
    art: ['🍊', '🍒', '🍹'],
    intro: 'Pack three shares of the picnic food. Sort the fraction cards by how many parts they name.',
    model: 'Three quarters, or 3/4, means three out of four equal parts. A fraction that names one part, such as 1/2, is called a unit fraction. The top number tells you how many parts you take.',
    guided: [shape(three, true), notation(three, true), together(unitFraction('1/2'), unitFraction('3/4')), seeds(three, 8, 'cherries'), ribbon(three, 12), drink(three, 12)],
    check: [shape(three), notation(three), together(unitFraction('1/3'), unitFraction('2/4'), unitFraction('1/4')), ribbon(three, 16), seeds(three, 12, 'counters'), drink(three, 20)],
    retry: [shape(three, true), notation(three, true), together(unitFraction('1/4'), unitFraction('3/4')), ribbon(three, 20), seeds(three, 16, 'counters'), drink(three, 24)],
  },
];
