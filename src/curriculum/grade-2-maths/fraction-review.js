import { fractionNames } from './m07.js';

const question = (prompt, answer, hint, options) => ({ prompt, answer, hint, options });
const model = (item, ...fractionStrips) => ({ ...item, fractionStrips });
const shaded = (fraction, grid, options) => model(
  question('What fraction of the shape is shaded?', fraction.join('/'), 'Count the shaded parts and the equal parts in the whole.', options),
  { fraction, grid },
);
const fractionOf = (numerator, denominator, whole, description, unit) => question(
  `Find ${fractionNames[`${numerator}/${denominator}`]} of ${whole} ${description}. How many ${unit} is that?`,
  whole / denominator * numerator,
  `Split ${whole} into ${denominator} equal parts, then ${numerator === 1 ? 'read the amount in one part' : `add ${numerator} parts`}.`,
);
const threeQuarters = (whole, description, unit, correctUnit) => ({
  ...fractionOf(3, 4, whole, description, unit),
  followUp: question('Which is a unit fraction?', correctUnit, 'Its top number is 1, so it names one part.', ['3/4', '2/4', correctUnit]),
});
const sameAmount = whole => ({
  ...model(question(`One half and two quarters of ${whole} counters give the same number. How many counters is that?`,
    whole / 2, 'Find a half by sharing the whole between two equal groups.'), { fraction: [1, 2] }, { fraction: [2, 4] }),
  followUp: question('Why do these strips show the same amount?', 'The whole strips match and the shaded ends line up.',
    'Compare the whole lengths and the shaded endpoints.', ['The whole strips match and the shaded ends line up.', 'The strips have the same number of pieces.']),
});
const equivalent = (shown, missing, options) => model(question(
  `Which fraction shows the same amount as ${shown.join('/')} on a strip of the same length?`,
  missing.join('/'), 'Find the choice that reaches the same place on the strip.', options),
  { fraction: shown, label: shown.join('/') },
);
const ordered = (cards, sorted, reverse, falseOrder) => model(
  question(`Which list goes from ${reverse ? 'biggest to smallest' : 'smallest to biggest'}?`,
    sorted, 'Compare the length of the shaded parts on the equal strips.', [falseOrder, sorted]),
  ...cards.map(fraction => ({ fraction, label: fraction.join('/') })),
);
const nextStop = (sequence, step, answer, options) => question(
  `Count forward in ${step}. ${sequence} Which stop comes next?`, answer,
  `Move one ${step === 'halves' ? 'half' : 'quarter'} past the last stop.`, options);
const sameStop = whole => question(`Which stop is at the same place as ${whole} and 2/4?`, `${whole}½`,
  'Two quarters make one half.', [`${whole}¼`, `${whole}¾`, `${whole}½`]);

export const fractionReview = {
  id: 'G2-Q04',
  units: ['M07', 'M08'],
  title: 'Review fractions',
  slots: [
    [fractionOf(1, 2, 14, 'cm of ribbon', 'centimetres'), fractionOf(1, 2, 16, 'ml of juice', 'millilitres'),
      shaded([1, 2], false, ['1/3', '1/2', '1/4'])],
    [fractionOf(1, 3, 21, 'seeds', 'seeds'), fractionOf(1, 3, 15, 'cm of ribbon', 'centimetres'),
      shaded([1, 3], false, ['1/3', '1/2', '1/4'])],
    [fractionOf(1, 4, 24, 'seeds', 'seeds'), fractionOf(1, 4, 12, 'ml of water', 'millilitres'),
      shaded([1, 4], true, ['2/4', '1/3', '1/4'])],
    [fractionOf(2, 4, 20, 'cm of ribbon', 'centimetres'), fractionOf(2, 4, 16, 'ml of juice', 'millilitres'),
      shaded([2, 4], true, ['2/4', '3/4', '1/4'])],
    [threeQuarters(12, 'counters', 'counters', '1/3'), threeQuarters(16, 'cm of ribbon', 'centimetres', '1/4'),
      threeQuarters(20, 'ml of juice', 'millilitres', '1/2')],
    [sameAmount(20), sameAmount(12), sameAmount(24)],
    [equivalent([1, 3], [2, 6], ['1/6', '2/6', '3/6']), equivalent([1, 3], [3, 9], ['2/9', '3/9', '4/9']),
      equivalent([1, 2], [4, 8], ['2/8', '3/8', '4/8'])],
    [ordered([[1, 2], [1, 4], [1, 3]], '1/4, 1/3, 1/2', false, '1/2, 1/3, 1/4'),
      ordered([[1, 4], [3, 4], [1, 2]], '3/4, 1/2, 1/4', true, '1/4, 1/2, 3/4'),
      ordered([[3, 4], [2, 4], [1, 3]], '1/3, 2/4, 3/4', false, '2/4, 1/3, 3/4')],
    [nextStop('7¾, 8, 8¼.', 'quarters', '8½', ['8¾', '8½', '9']), nextStop('8½, 9, 9½.', 'halves', '10', ['9¾', '10', '9']),
      nextStop('4½, 4¾, 5.', 'quarters', '5¼', ['5¼', '5½', '6'])],
    [sameStop(9), sameStop(6), sameStop(3)],
  ],
};
