import { ask, countCards, missing, then, withPicture } from './review-questions.js';

const ducks = [['Duck', '🦆'], ['Frog', '🐸']];
const fruit = [['Apple', '🍎'], ['Pear', '🍐'], ['Banana', '🍌']];
const join = (a, b) => countCards(ask('The ducks and frogs join the parade. How many animals are there altogether?',
  a + b, 'Count both groups.'), ducks, [...Array(a).fill(0), ...Array(b).fill(1)]);
const make = (target, n) => withPicture(ask(`You have ${n} counters. How many more make ${target}?`,
  target - n, 'Count the empty spaces in the frame.'), 'counterFrame', { filled: n, size: target });
const trays = (a, b, c) => withPicture(ask('How many pieces of fruit are on the three trays altogether?',
  a + b + c, 'Count two groups first, then add the last group.'), 'dataFigure',
  { kind: 'pictures', rows: fruit.map(([label, icon], i) => [`${label} tray`, icon, [a, b, c][i]]) });
const sentence = (a, b, op) => {
  const maths = op === '+' ? a + b : a - b;
  const story = op === '+' ? `${a} children are on a bus. ${b} more get on.` : `${a} children are on a bus. ${b} get off.`;
  const answer = `${a} ${op} ${b} = ${maths}`;
  return ask(`${story} Which number sentence matches the story?`, answer,
    'Use + when the group grows and − when people leave.',
    [`${a} + ${b} = ${a + b}`, `${a} − ${b} = ${a - b}`, `${b} + ${b} = ${b * 2}`]);
};
const remove = (a, b, thing) => ask(`There are ${a} ${thing}. You take away ${b}. How many are left?`, a - b,
  'Move the ones you take away to one side. Count what is left.');
const family = (a, b) => ask(`${a} + ${b} = ${a + b}. Which take-away sentence uses the same three numbers?`,
  `${a + b} − ${a} = ${b}`, 'Start with the whole. Take away one part to find the other.',
  [`${a + b} − ${a} = ${b}`, `${a + b} − ${b} = ${b}`, `${a + b} − ${a} = ${a}`]);
const difference = (a, b, things) => then(
  ask(`Ada has ${a} ${things}. Tobi has ${b}. How many more does Ada have?`, a - b, 'Match the groups in pairs and count what is left over.'),
  ask('How can you check your answer?', `Add ${a - b} to ${b}. It makes ${a}.`, 'The difference and the smaller number make the bigger number.',
    [`Add ${a - b} to ${b}. It makes ${a}.`, `Add ${a} and ${b} together.`]),
);
const doubles = n => withPicture(ask('There are the same number of rolls in each row. How many rolls altogether?',
  n * 2, 'Double means two equal groups.'), 'rows', [2, n]);
const share = (n, people, items) => ask(`Share ${n} ${items} equally among ${people} children. How many does each child get?`,
  n / people, 'Give one to each child in turn until they are all shared. Count one share.');
const rows = (n, size) => withPicture(
  ask('How many rolls are on the tray altogether?', n * size, 'Count rows, then count the rolls in each row.'), 'rows', [n, size]);
const pack = (n, size, items) => ask(`Put ${n} ${items} into bags. Each bag holds ${size}. How many bags will you fill?`,
  n / size, 'Make equal groups and count the groups.');
const shaded = (parts, grid) => withPicture(
  ask('What does the shaded part show?', parts === 2 ? 'One half' : 'One quarter',
    'All the parts must be equal. Count the equal parts in the whole.', ['One half', 'One quarter', 'The whole']),
  'fractionStrips', [{ fraction: [1, parts], grid }],
);
const fraction = (n, parts, item) => ask(`How many ${item} are ${parts === 2 ? 'half' : 'one quarter'} of ${n} ${item}?`,
  n / parts, `Split the whole into ${parts} equal shares. Count one share.`);
const length = (a, b, places) => ask(`${places[0]} is ${a} blocks long. ${places[1]} is ${b} blocks long. Which is shorter?`,
  a < b ? places[0] : places[1], 'Use the same size blocks for both and compare the counts.', [places[0], places[1], 'They are the same length']);
const coins = (code, a, b) => {
  const unit = code === 'gb' ? 'p' : 'naira';
  const display = n => code === 'gb' ? `${n}p` : `₦${n}`;
  return withPicture(ask(`Look at the two play coins. What is their total in ${unit === 'p' ? 'pence' : unit}?`,
    a + b, 'Read the value on each coin, then add the values.'),
    'moneyCards', [a, b].map(value => ({ code, value: display(value) })));
};
const shape = (name, answer, choices, angle = 0) => withPicture(
  ask('What is the name of this shape?', answer, 'Look at the sides, corners or surfaces.', choices),
  'shapeFigure', { shape: name, angle },
);

export const operationsReviews = [
  {
    id: 'G1-Q03', units: ['M05', 'M06'], title: 'Review adding and taking away',
    slots: [
      [join(3, 1), join(2, 2), join(4, 3), join(5, 3),
        ask('Four riders are on a bus. Five more get on. How many riders are on the bus now?', 9, 'Start at 4 and count on 5 more.')],
      [make(5, 2), make(10, 4), make(10, 7), make(10, 3),
        ask('Start at 6. Count on 3. Where do you land?', 9, 'Move one space for each jump.')],
      [trays(1, 3, 4), trays(0, 9, 9), trays(3, 2, 5),
        ask('Which two numbers in 3 + 5 + 7 make 10?', '3 and 7', 'Start at 3. Count on to 10.', ['3 and 5','5 and 7','3 and 7']),
        ask('You have 8 eggs in a box that holds 10. How many more will fit?', 2, 'Count on from 8 to 10.')],
      [missing('3 + 2 = 4 + □', 1, 'Make 5 on both sides. How many more does 4 need?'),
        sentence(4, 2, '+'), sentence(7, 3, '−'), sentence(8, 2, '−'),
        ask('You have 8 gems and find 7 more. How many gems do you have now?', 15, 'Take 2 from the 7 to make 10. Add the rest.')],
      [ask('Four birds are in a tree. Six more join them. Which sum tells the story?', '4 + 6', 'The two groups join.', ['6 − 4','4 + 6','4 + 4']),
        missing('16 + 12 = □', 28, 'Add tens to tens and ones to ones.'),
        missing('10 + 30 = □', 40, 'Add one ten and three tens.'),
        missing('21 + 17 = □', 38, 'Add tens to tens and ones to ones.')],
      [ask('What is 16 − 0?', 16, 'Take away nothing. All 16 stay.'),
        remove(7, 3, 'crackers'), remove(9, 4, 'buttons'), remove(6, 2, 'pears'),
        ask('There were 9 buns. Four were eaten. How many buns are left?', 5, 'Take away 4. Count the buns that are still there.'),
        ask('Start at 10. Jump back 3 spaces. Where do you land?', 7, 'Your first jump lands on 9. Count back two more spaces.')],
      [ask('There are 15 rocks. Move 8 away. How many are left?', 7, 'Take away 5 to get to 10. Then take away 3 more.'),
        ask('Ada has 9 beads. Tom has 5. How many more beads does Ada have?', 4, 'Pair each of Tom’s beads with one of Ada’s. Count the extra beads.'),
        missing('17 − 6 = □', 11, 'Start at 17 and count back six.'),
        missing('16 − 7 = □', 9, 'Count back to ten first, then take away the rest.'),
        missing('19 − 10 = □', 9, 'Take away one whole ten.')],
      [ask('If 8 + 4 = 12, what is 12 − 8?', 4, 'Start with all 12 and take away the 8.'),
        ask('There are 12 balls. You see 8. How many are hidden?', 4, 'Count on from 8 to 12.'),
        family(8, 12), family(4, 9), family(3, 7)],
      [ask('Some birds landed. Three flew away and 8 stayed. How many landed at first?', 11, 'Put the 3 birds back with the 8 that stayed.'),
        ask('Five birds sit on a roof. Two fly away. Which sign shows what happened?', 'Minus −', 'The group gets smaller.', ['Plus +', 'Minus −']),
        missing('6 + □ = 9', 3, 'Count on from six until you reach nine.'),
        missing('9 − □ = 5', 4, 'How many steps go back from nine to five?'),
        missing('7 = □ − 9', 16, 'Add back the nine that was taken away.')],
      [ask('A shop had 17 buns. It sold 9. How many are left?', 8, 'Take away 7 to reach 10. Then take away 2 more.'),
        ask('What goes with 14 to make 20?', 6, 'Start with 20 and take away 14.'),
        difference(11, 5, 'shells'), difference(12, 8, 'stickers'), difference(9, 6, 'grapes')],
    ],
  },
  {
    id: 'G1-Q04', units: ['M07', 'M08'], title: 'Review equal groups, fractions and everyday maths',
    slots: [
      [doubles(2), doubles(3), doubles(5),
        ask('Three plates have 1, 3 and 2 pears. How many pears must move to make the plates equal?', 1,
          'Move a pear from the fullest plate to the plate with the fewest.'),
        ask('There are 3 bags with 5 limes in each. How many limes in all?', 15, 'Count in fives. Touch one bag for each five.')],
      [rows(2, 5), rows(3, 4), rows(4, 2),
        ask('Four bikes have 2 wheels each. How many wheels in all?', 8, 'Count two wheels for each bike.')],
      [share(10, 2, 'berries'), share(9, 3, 'crackers'), share(12, 3, 'grapes'),
        ask('I pack 10 beads, 2 in each bag. I get 5. What does the 5 count?', 'Full bags',
          'Put 2 beads in each bag. Count the bags.', ['Full bags', 'Beads in one bag', 'All the beads'])],
      [pack(10, 2, 'biscuits'), pack(12, 3, 'marbles'),
        ask('Do 3 bags of 4 hold all 12 apples?', 'Yes, exactly',
          'Count 4 apples for each bag.', ['Yes, exactly', 'No, some are left', 'No, I need more apples']),
        ask('Share 12 seeds equally among 4 pots. What do you need to find?', 'Seeds in one pot',
          'We already know how many pots and how many seeds we have.', ['Seeds in one pot', 'Number of pots', 'All the seeds'])],
      [fraction(10, 2, 'counters'), fraction(8, 2, 'blocks'), shaded(2, false)],
      [fraction(8, 4, 'berries'), shaded(4, true), shaded(4, false)],
      [length(3, 5, ['Bear ribbon', 'Rabbit ribbon']), length(6, 4, ['Fox path', 'Duck path']),
        length(2, 5, ['Red strip', 'Blue strip']),
        ask('Which comes first in Ada’s day, breakfast or supper?', 'Breakfast',
          'Think about what Ada eats when she wakes up.', ['Breakfast', 'Supper'])],
      [ask('The red jug holds 6 equal scoops. The green jug holds 4. Which holds more?', 'Red jug',
        'Compare how many scoops fill each jug.', ['Red jug', 'Green jug', 'Both jugs hold the same amount']),
        ask('On a balance, the book pan is lower than the sock pan. Which is heavier?', 'Book',
          'The heavier object makes its pan go lower.', ['Book', 'Sock', 'Both weigh the same']),
        ask('A bucket holds 5 equal cups. A bowl holds 3. Which holds less?', 'Bowl',
          'Compare the number of cups needed.', ['Bucket', 'Bowl', 'Both hold the same amount']),
        ask('The robot faces up the map. It turns a quarter turn to the right. Which way does it face?',
          'Right', 'Point up. Turn your finger one corner to the right.', ['Down', 'Right', 'Left'])],
      [coins('gb', 1, 2), coins('gb', 5, 2), coins('ng', 1, 2), coins('ng', 2, 2)],
      [ask('What solid shape is a ball?', 'Sphere', 'A ball is round all over. It has no flat faces.', ['Circle', 'Sphere', 'Cylinder']),
        shape('circle', 'Circle', ['Circle', 'Square', 'Triangle']), shape('cube', 'Cube', ['Cylinder', 'Sphere', 'Cube']),
        shape('triangle', 'Triangle', ['Triangle', 'Circle', 'Rectangle'], -20)],
    ],
  },
];
