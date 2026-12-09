import { additionHint as hint, as, columns, compute, path, pick, together, written } from './practice.js';

const column = (a, b, showModel) => as('column-calculation', columns(a, '+', b, showModel));
const delivery = stops => as('number-sequences', path(stops, {
  blocks: true, explain: 'Tap the next stop to move the parcel van.',
  hint: 'Use a jump of ten for ten more. If you are adding ones, stop at the next ten before adding any leftover ones.',
}));
const sum = (a, b, clue = hint, model) => compute(`${a} + ${b} = □`, a + b, clue, model);
const make = (first, extra) => sum(first, extra, 'Fill the first tray up to ten. Then count the counters in the second tray.',
  { frame: [first, extra], move: extra });
const stepSize = (small, big) => pick('Explain why the van jumps are different. Tap the reason that fits.', `+ ${small} and + ${big}`,
  `${small} adds ones. ${big} adds tens.`, [`${small} adds ones. ${big} adds tens.`, 'Both cards add the same number of ones.'],
  'Check the digit in the tens place on each card.');
const grouping = (small, other, partner) => together(
  pick('Pick a pair to add first. Look for a pair that makes ten.', `${small} + ${other} + ${partner}`, `${small} + ${partner}`,
    [`${other} + ${partner}`, `${small} + ${partner}`, `${small} + ${other}`], 'Try each pair. Which adds up to exactly ten?'),
  compute(`${small} + ${other} + ${partner} = □`, small + other + partner, 'Add the leftover number to ten.'),
  compute(`${partner} + ${small} + ${other} = □`, small + other + partner, 'Add the first two numbers. The same three groups are still there.'),
);
const exchangeReason = pick('Explain why you traded the ones. Tap the reason that fits.', '10 ones = □',
  'Ten ones make one ten.', ['Ten ones make ten tens.', 'Ten ones make one ten.'],
  'A new bundle contains exactly ten loose ones.');

export const m03 = [
  {
    id: 'G2-M03-L01', unitId: 'M03', short: 'Add to 20 and use related facts', title: 'Ten-Frame Dash', type: 'math-practice',
    art: ['🍓', '🔟', '🧺'], intro: 'Fill the fruit trays. Use a full ten to find the total quickly.',
    model: 'Fill a tray with eight and add two to make ten. Three more makes 13. When 3 and 7 are counted as tens, 30 and 70 make 100.',
    guided: [make(8,5), make(7,6), make(11,9), sum(3,7), sum(30,70)],
    check: [sum(8,7), compute('13 + □ = 20', 7, 'Count up from 13 until you reach 20.'), sum(40,60, 'Four tens plus six tens makes ten tens.'),
      sum(20,50, 'Use 2 + 5. Count each unit as a ten.')],
    retry: [sum(9,6), compute('14 + □ = 20', 6, 'Count up from 14 until you reach 20.'), sum(30,70), sum(30,50)],
  },
  {
    id: 'G2-M03-L02', unitId: 'M03', short: 'Add ones and tens', title: 'Parcel Hops', type: 'math-practice',
    art: ['🚚', '📦', '🛣️'], intro: 'Use the parcel van to add ones or tens along the delivery route.',
    model: 'From 42, five ones takes you to 47 and five tens takes you to 92. To add 5 to 48, jump 2 to 50 and then 3 to 53.',
    guided: [delivery([36,39]), delivery([36,46,56,66]), delivery([57,60,63])],
    check: [delivery([58,60,62]), sum(58,30, 'Count on three tens from 58. Keep the 8 ones.'), stepSize(4,30)],
    retry: [delivery([67,70,72]), sum(67,20), stepSize(5,20)],
  },
  {
    id: 'G2-M03-L03', unitId: 'M03', short: 'Add two digits without a trade', title: 'Pack Separate Boxes', type: 'column-calculation',
    art: ['📦', '📦', '🧮'], intro: 'Combine two warehouse orders. Keep the tens together and the ones together.',
    model: 'For 24 + 13, line up ones with ones and tens with tens. Four ones and three ones make seven. Two tens and one ten make three tens. The total is 37.',
    guided: [columns(35,'+',22), as('math-practice', sum(41,28))],
    check: [columns(42,'+',16,true), as('math-practice', sum(34,25))],
    retry: [columns(32,'+',26,true), as('math-practice', sum(41,27))],
  },
  {
    id: 'G2-M03-L04', unitId: 'M03', short: 'Add and trade ten ones', title: 'Fill a New Box', type: 'column-calculation',
    art: ['📦', '🔟', '➕'], intro: 'Pack ten loose pieces into a new bundle when the ones column fills up.',
    model: 'For 27 + 16, seven ones and six ones make 13. Move ten ones into the tens column and leave three ones. There are four tens and three ones, so the sum is 43.',
    guided: [columns(36,'+',27), as('math-practice', sum(29,14,'Jump to 30 first, then add the rest.'))],
    check: [columns(38,'+',25,true), as('math-practice', together(sum(47,15), exchangeReason))],
    retry: [columns(39,'+',24,true), as('math-practice', together(sum(46,17), exchangeReason))],
  },
  {
    id: 'G2-M03-L05', unitId: 'M03', short: 'Rearrange and add three groups', title: 'Snack Swap', type: 'math-practice',
    art: ['🍎', '🥪', '🫐'], intro: 'Add the snacks on three picnic plates. Look for two plates that make ten first.',
    model: '8 + 2 and 2 + 8 both make 10. For 8 + 5 + 2, put 8 and 2 together first. Then add 5 to make 15.',
    guided: [together(sum(8,2, hint, {frame:[8,2]}), sum(2,8, hint, {frame:[2,8]})), grouping(3,6,7), grouping(4,5,6)],
    check: [together(sum(7,4), sum(4,7)), grouping(6,8,4)],
    retry: [together(sum(9,4), sum(4,9)), grouping(7,5,3)],
  },
  {
    id: 'G2-M03-L06', unitId: 'M03', short: 'Add three-digit numbers', title: 'Hundred Warehouse', type: 'column-calculation',
    art: ['🏬', '📦', '🔢'], intro: 'Join two warehouses’ stock. Put hundreds, tens and ones in the right columns.',
    model: 'For 142 + 123, line the digits up by place. Add the ones to get 5, the tens to get 6, and the hundreds to get 2. The total is 265.',
    guided: [columns(132,'+',214)],
    check: [columns(213,'+',142), column(306,152), as('math-practice',
      written('Explain what the zero in 306 shows.', '306', 'There are no tens.', 'The middle digit shows the number of tens.',
        {options:['There are no tens.', 'There are no ones.', 'There are no hundreds.']}))],
    retry: [columns(312,'+',143), columns(204,'+',132), as('math-practice',
      pick('Explain what the zero in 204 shows.', '204', 'There are no tens.', ['There are no hundreds.', 'There are no tens.'], 'Look at the middle digit.'))],
  },
];
