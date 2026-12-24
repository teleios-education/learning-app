import { compareGroups, clips } from './teen-labels.js';
import { speech as journey } from './teen-journey.js';
import { lines as partsWords } from './parts-words.js';
import { speech as depotSpeech } from './depot-shop.js';
import { speech } from './ten-studio.js';
import { ask, countCards, missing, orderNumbers, then, withPicture } from './review-questions.js';

const toys = [['Toy car', '🚗'], ['Teddy', '🧸']];
const snacks = [['Apple', '🍎'], ['Banana', '🍌'], ['Pear', '🍐']];
const parcels = [['Red parcel', '🟥'], ['Blue parcel', '🟦']];
const ones = 'Count one object for each number you say.';
const count = (rows, cards, prompt, answer, hint = ones) => countCards(ask(prompt, answer, hint), rows, cards);
const sortedToys = cards => {
  const [first, second] = toys;
  const amount = cards.filter(card => card === 0).length;
  return then(count(toys, cards, `Which toys go together? Count the ${first[0].toLowerCase()} pictures. How many are there?`, amount),
    count(toys, cards, `How many ${second[0].toLowerCase()} pictures are there?`, cards.length - amount));
};
const match = (kind, n) => countCards(
  ask('Which number matches the pictures?', n, 'Count the pictures, then choose the number you said last.', [n - 1, n, n + 1]),
  snacks, Array(n).fill(kind),
);
const frame = (n, target) => withPicture(
  ask(`The tray holds ${target}. How many more counters will fill it?`, target - n, 'Count the empty spaces.'),
  'counterFrame', { filled: n, size: target },
);
const orderParcels = (red, blue) => {
  const cards = Array.from({ length: Math.max(red, blue) }, (_, i) =>
    [...(i < red ? [0] : []), ...(i < blue ? [1] : [])]).flat();
  return countCards(ask('Sort the parcels by colour. Which colour has fewer parcels?', red < blue ? 'Red' : 'Blue',
    'Count the red parcels, then count the blue parcels.', ['Red', 'Blue', 'Both have the same number']), parcels, cards);
};
const bundle = n => ask(`There is one bundle of ten sticks and ${n} loose sticks. Which digits belong in the tens and ones columns?`,
  `1 ten and ${n} ones`, 'Count the bundles in the tens column and the loose sticks in the ones column.',
  [`1 ten and ${n} ones`, `${n} tens and 1 one`, `0 tens and ${n} ones`]);
const compare = (a, b, type) => withPicture(ask(`Compare the two groups. The Apples row has …`,
  type, 'Match one apple to one pear. See whether either row has pictures left over.',
  ['More than the Pears row', 'Fewer than the Pears row', 'The same number as the Pears row']),
  'dataFigure', { kind: 'pictures', rows: [['Apples', '🍎', a], ['Pears', '🍐', b]] });
const neighbour = (n, step) => ask(`What is one ${step === 1 ? 'more' : 'less'} than ${n}?`, n + step, 'Move one space on the number line.');
const pairs = (n, object) => ask(`There are ${n} pairs of ${object}. There are two in each pair. How many ${object} altogether?`,
  n * 2, 'Point to each pair as you count in twos.');

export const countingReviews = [
  {
    id: 'G1-Q01', units: ['M01', 'M02'], title: 'Review counting, sorting and zero',
    slots: [
      [sortedToys([0, 1, 0, 0]), sortedToys([1, 0, 1]), sortedToys([1, 0, 1, 0, 1])],
      [withPicture(ask('There are four cups and three lids. How many cups have no lid?', 1, 'Match each lid with one cup.', [0, 1, 2]),
        'dataFigure', { kind: 'pictures', rows: [['Cups', '🥤', 4], ['Lids', '⚪', 3]] }),
        count(snacks, [0, 1, 2, 0], 'How many pieces of fruit are on the picnic blanket?', 4),
        count(snacks, [2, 2, 0], 'How many pieces of fruit are in the basket?', 3),
        count(snacks, [1, 0, 1, 2, 0], 'How many pieces of fruit are ready for a snack?', 5)],
      [ask('Which word matches 4?', 'four', 'Say the number. Look for its first letter.', ['five', 'four', 'two']), match(0, 2), match(1, 4), match(2, 3), match(0, 5)],
      [ask('Five seats have 2 children sitting down. How many seats are free?', 3, 'Count on from two to five.', [2, 3, 5]),
        orderNumbers([4, 1, 5, 2, 3]), orderNumbers([5, 3, 2, 4]), orderNumbers([3, 5, 1, 4])],
      [ask(partsWords.partReview, 5, 'Count on from four to nine.', [4,5,6]), ask('Three eggs hatch. All the chicks leave. How many chicks stay?', 0, 'If they all leave, none stay.', [1, 0, 3]),
        ask('All the birds fly away. The nest is empty. How many birds are in the nest?', 0, 'Zero means none.', [0, 1, 2]),
        ask('All the pears are eaten. Which number shows how many are left?', 0, 'Zero means none.', [1, 2, 0]),
        ask('The garage has one toy car. It drives out. How many cars are inside now?', 0, 'An empty garage has no cars.', [2, 0, 1])],
      [ask(partsWords.nameReview, 8, 'Say the word. Look at the first letter.', [6,8,9]), ask('A full row has 5 seats. Three more seats are beside it. How many seats are there?', 8, 'Start at five and count on three more.', [7, 8, 9]),
        count(toys, Array(6).fill(0), 'How many toy cars are parked?', 6),
        count(toys, Array(8).fill(1), 'How many teddies are on the shelf?', 8),
        count(toys, Array(9).fill(0), 'How many toy cars are on the mat?', 9),
        count(toys, Array(7).fill(1), 'How many teddies are packed for the trip?', 7)],
      [withPicture(ask(speech.review, 4, 'Count the empty spaces.', [6, 4, 3]), 'counterFrame', { filled: 6, size: 10 }), frame(6, 10), frame(8, 10), frame(9, 10)],
      [{ numeral: 0 }, { numeral: 5 }, { numeral: 8 }, { numeral: 10 }],
      [ask(depotSpeech.reviewOrder, 6, 'Which number do you say first when you count?', [8, 6, 9]), orderParcels(6, 8), orderParcels(9, 6), orderParcels(7, 9)],
      [ask(depotSpeech.reviewShop, 12, 'Start at ten. Count on two more.', [2, 11, 12]), bundle(0), bundle(1), bundle(2)],
    ],
  },
  {
    id: 'G1-Q02', units: ['M03', 'M04'], title: 'Review number order, place value and counting steps',
    slots: [
      [ask(clips.review15, 'fifteen', 'Look for fif at the start and teen at the end.', ['five','fifteen','fourteen']),
        ask(journey.busReview, 14, 'Start at ten and count on four more.', [13,14,15]), ask('The bus starts with 10 passengers. It needs to leave with 12. How many more must get on?', 2, 'Count on from ten.'),
        ask('Ten books fill one shelf and 5 are on the next shelf. How many books are there?', 15, 'Count on five from ten.'),
        ask('There are 14 shells. Ten go in a bag. How many stay outside?', 4, 'Fourteen is one ten and extra ones.')],
      [ask(journey.trailReview, 18, 'Count back one step from nineteen.', [18,19,20]), missing('16, 17, □, 19, 20', 18, 'Count forwards in ones.'), missing('20, 19, □, 17', 18, 'Count backwards in ones.'),
        missing('17, 18, □, 20', 19, 'Count forwards in ones.')],
      [countCards(ask(compareGroups.speech['pair-fewer-q'], 'Apples', 'Pair each apple with a pear.', ['Apples','Pears','Equal']), [['Pear','🍐'],['Apple','🍎']], [0,1,0,1,0,1,0,1,0,1,0,0]),
        compare(4, 3, 'More than the Pears row'), compare(5, 5, 'The same number as the Pears row'),
        compare(4, 6, 'Fewer than the Pears row')],
      [orderNumbers([18, 8, 13]), orderNumbers([7, 19, 12]), orderNumbers([15, 20, 11])],
      [ask('Write 7 in words.', 'seven', 'Say the number slowly.'),
        ask('Write 13 in words.', 'thirteen', 'This teen number starts with “thir”.'),
        ask('Write 20 in words.', 'twenty', 'Two tens make this number.')],
      [ask('Which sign goes between 18 and 21?', '<', 'The wide end faces the bigger number.', ['<','=','>']),
        ask('Which is bigger, 32 or 23?', 32, 'Count the bundles of ten first.', [23,32]),
        ask('What comes after 100?', 101, 'Count one more than one hundred.', [99,101,110]),
        missing('98, 99, □, 101', 100, 'Count forward from 98.'),
        missing('101, 100, □, 98', 99, 'Count back from 100.'),
        missing('0, 1, □, 3, 4', 2, 'Say the numbers in order from zero.')],
      [withPicture(ask('Start at the flag on the right. Which toy is third?', 'Frog', 'Count from the flag. First, second, third.', ['Fox','Frog','Lion']), 'raceFrom', 'right'),
        neighbour(50, -1), ask('What is ten more than 27?', 37, 'Add one bundle of ten. Keep the seven loose sticks.', [28,37,47]),
        neighbour(19, 1), neighbour(34, -1), neighbour(79, 1), neighbour(12, -1)],
      [ask('Red, blue, blue repeats. What colour is the fifth bead?', 'Blue', 'The fourth bead starts the group again. What comes next?', ['Red','Blue']),
        pairs(3, 'socks'), pairs(5, 'shoes'), pairs(4, 'shoes'), ask('Seven socks make three pairs with one sock left over. Is 7 even or odd?', 'Odd', 'Does every sock have a partner?', ['Even', 'Odd'])],
      [missing('0, 5, 10, □, 20', 15, 'Add five for each jump.'),
        missing('10, 20, 30, □, 50', 40, 'Add ten and keep the ones digit the same.'),
        missing('15, 20, 25, □, 35', 30, 'Add five for each jump.'),
        missing('60, 50, □, 30', 40, 'Count back in tens.'),
        ask('There are 3 bundles of 10 sticks and 4 loose sticks. How many sticks are loose?', 4, 'Look for the sticks outside the bundles.', [3,4,34])],
      [{ numeral: 36 }, { numeral: 70 }, { numeral: 99 }, { numeral: 100 }, missing('8, 10, □, 14', 12, 'Each jump adds 2.')],
    ],
  },
];
