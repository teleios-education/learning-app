import { as, compute, path, pick, together, written } from './practice.js';

const gates = (a, b, labels) => ({ gates: true, pair: [a, b], labels });
const shelf = (numbers, reverse = false, writeOrder = false) => ({ numbers, reverse, writeOrder });
const hops = (stops, step, scene = '') => path(stops, { step, scene });
const lift = (stops, options = {}) => path(stops, { step: 10, ...options });
const missing = (display, number, step) => as('math-practice', compute(display, number, `Make each jump exactly ${step} spaces.`));
const explain = (display, correct, options, hint) => as('math-practice', pick('Explain how you know. Tap the reason that fits.', display, correct, options, hint));
const build = target => as('place-value-lab', { kind: 'build', target });
const expanded = (target, hundreds, tens, ones) => together(
  written('Write the number as hundreds plus tens plus ones.', `${target} = □ + □ + □`,
    `${hundreds}+${tens}+${ones}`, 'Name the value of each place. Keep a zero for any empty place.', { blocks: target }),
  compute(`The tens digit in ${target} is worth □`, tens, 'A tens digit tells you how many tens there are.'),
);
const traceRoute = [
  ['1–9', [1, 3, 5, 6], [7, 9], [8, 2]],
  ['10–99', [13, 30, 42, 18, 60], [24, 73], [26, 71]],
  ['100–199', [104, 140, 123, 108, 170], [106, 164], [109, 162]],
  ['Crossing to 200', [196, 197, 198, 155], [199, 200], [189, 200]],
].flatMap(([band, examples, check, alternate], i) => [
  ...examples.map((number, j) => ({ number, setStart: j === 0, write: j === examples.length - 1,
    label: `Set ${i + 1} of 4 · ${band} · ${j + 1} of ${examples.length}` })),
  ...check.map((number, j) => ({ number, alternate: alternate[j], write: true, label: `Check ${i + 1} of 4 · ${band}` })),
]);

export const m02 = [
  {
    id: 'G2-M02-L01', unitId: 'M02', short: 'Compare with signs', title: 'Number Gates', type: 'compare-signs',
    art: ['🚪', '🔢', '🗝️'],
    intro: 'Compare the numbers on the gateposts to open each gate.',
    model: '49 is smaller than 52 because four tens are fewer than five tens. In 52 and 54, the tens match, so compare the ones. Four tens and 40 show the same amount.',
    guided: [gates(49, 52), gates(52, 54), gates(40, 40, ['4 tens', '40']), gates(0, 1)],
    check: [
      gates(37, 73),
      explain('37 < 73', 'Three tens are fewer than seven tens.', ['Seven ones are more than three ones.', 'Three tens are fewer than seven tens.'], 'Compare the tens before the ones.'),
      gates(100, 99), gates(0, 0), gates(40, 40, ['4 tens', '40']),
    ],
    retry: [gates(28, 82), gates(100, 98), gates(5, 5), gates(60, 60, ['6 tens', '60'])],
  },
  {
    id: 'G2-M02-L02', unitId: 'M02', short: 'Order to 200', title: 'Library Shelf', type: 'number-sequences',
    art: ['📚', '🏷️', '🔢'],
    intro: 'The library needs its shelf labels arranged so readers can find their books.',
    model: '96, 106 and 160 are in order from smallest to biggest. Read them back the other way to go from biggest to smallest. Compare hundreds first, then tens and ones.',
    guided: [shelf([160, 96, 106]), shelf([17, 107, 7, 170], true)],
    check: [shelf([160, 106, 200, 116], false, true), shelf([116, 200, 160, 106], true, true), shelf([90, 0, 100, 19])],
    retry: [shelf([143, 134, 200, 113], false, true), shelf([134, 113, 143, 200], true, true), shelf([80, 0, 100, 18])],
  },
  {
    id: 'G2-M02-L03', unitId: 'M02', short: 'Trace and write to 200', title: 'Number Sign Studio', type: 'sign-studio',
    art: ['✏️', '🔢', '🏷️'],
    intro: 'Make shop signs in four short sets. The studio saves the next sign so you can return later.',
    model: 'Say the number aloud. Start each digit at its green dot. Lift before the next stroke. For 5, go down and around first, then add the top dash. Hide the guide when you write from memory.',
    guided: [{ route: traceRoute }],
    check: [{ number: 57, write: true, label: 'Final check' }, { number: 175, write: true, label: 'Final check' }],
    retry: [{ number: 58, write: true, label: 'Another try' }, { number: 150, write: true, label: 'Another try' }],
  },
  {
    id: 'G2-M02-L04', unitId: 'M02', short: 'Count in 2s, 3s and 5s', title: 'Hopscotch Routes', type: 'number-sequences',
    art: ['🧦', '🛞', '✋'],
    intro: 'Find the stops on three hopscotch routes. Use pairs of socks, sets of three wheels and hands of five fingers.',
    model: 'Count 0, 2, 4, 6 for socks. Count 0, 3, 6, 9 for wheels and 0, 5, 10, 15 for fingers. Walk each route back to zero.',
    guided: [
      hops([0,2,4,6], 2, 'The socks come in pairs.'), hops([6,4,2,0], 2),
      hops([0,3,6,9], 3, 'Each toy needs three wheels.'), hops([9,6,3,0], 3),
      hops([0,5,10,15], 5, 'Each hand shows five fingers.'), hops([15,10,5,0], 5),
    ],
    check: [
      missing('0, 2, □, 6', 4, 2), missing('12, 9, □, 3, 0', 6, 3), missing('0, 5, □, 15, 20', 10, 5),
      hops([8,6,4,2,0], 2), hops([20,15,10,5,0], 5), hops([0,3,6,9,12], 3),
    ],
    retry: [
      missing('0, 2, 4, □, 8', 6, 2), missing('15, 12, □, 6, 3, 0', 9, 3), missing('0, 5, 10, □, 20', 15, 5),
      hops([10,8,6,4,2,0], 2), hops([25,20,15,10,5,0], 5), hops([0,3,6,9,12,15], 3),
    ],
  },
  {
    id: 'G2-M02-L05', unitId: 'M02', short: 'Count in tens from any start', title: 'Lift Controls', type: 'number-sequences',
    art: ['🔼', '🏢', '🔽'],
    intro: 'Move the lift up or down ten floors at a time to deliver the parcels.',
    model: 'From 34, jump to 44 and 54. Move back to 44 and 34. Just like 30, 40, 50, each jump is ten. The ones digit stays the same.',
    guided: [lift([7,17,27], {windowStart:1}), lift([68,58,48], {windowStart:41}), lift([96,106], {windowStart:71})],
    check: [
      lift([16,26,36,46], {write:true}), lift([93,83,73,63], {write:true}), lift([87,97,107], {write:true}),
      explain('87, 97, 107', 'Each move adds ten, so the ones stay at 7.', ['Each move adds ten, so the ones stay at 7.', 'Each move adds one, so the ones stay at 7.'], 'Count the difference between two floors.'),
    ],
    retry: [
      lift([14,24,34,44], {write:true}), lift([92,82,72,62], {write:true}), lift([85,95,105], {write:true}),
      explain('85, 95, 105', 'The jumps are tens. The ones stay at 5.', ['The jumps are ones. The ones stay at 5.', 'The jumps are tens. The ones stay at 5.'], 'Look at the last digit on each floor.'),
    ],
  },
  {
    id: 'G2-M02-L06', unitId: 'M02', short: 'Use hundreds, tens and ones', title: 'Warehouse Clues', type: 'math-practice',
    art: ['📦', '🏷️', '🚚'],
    intro: 'Pack the warehouse orders. Some have an empty place that needs a zero on the label.',
    model: '135 is 100 + 30 + 5. In 105 there are no tens. In 96, the 6 needs four more to reach the next ten. That takes 96 to 100.',
    guided: [build(163), build(136), expanded(105,100,0,5), compute('96 + □ = 100', 4, 'Use 6 + 4 = 10.')],
    check: [build(172), expanded(172,100,70,2), compute('194 + □ = 200', 6, 'If 4 + 6 makes ten, what happens to 194?')],
    retry: [build(184), expanded(184,100,80,4), compute('193 + □ = 200', 7, 'Use 3 + 7 = 10.')],
  },
];
