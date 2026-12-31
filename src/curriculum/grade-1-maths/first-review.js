import { ask, arrangeNumbers } from './review-questions.js';

const words = 'zero one two three four five six seven eight nine ten'.split(' ');
const near = n => [n - 1, n, n + 1];
const picture = (prompt, answer, hint, scene, options = near(answer)) =>
  ({ ...ask(prompt, answer, hint, options), scene });
const group = (icon, size) => Array(size).fill(icon);
const trace = numeral => ({ numeral });
const name = n => ask(`Which word matches ${n}?`, words[n], `We write ${n} as ${words[n]}.`, (n === 5 ? [3,4,5] : near(n)).map(i => words[i]));
const read = n => ask(`Which number matches ${words[n]}?`, n, `The word ${words[n]} means ${n}.`, n === 10 ? [8,9,10] : near(n));
const split = (total, seen) => picture(
  `There are ${total} shells. Some are under the cup. How many are under the cup?`,
  total - seen, `Start at ${seen}. Count on to ${total}. You need ${total - seen} more.`,
  { rows: [[...group('🐚', seen), '🥤']] });
const frame = (n, fill) => picture(
  fill ? 'The tray holds 10 eggs. How many more eggs will fit?' : 'How many eggs are in the tray?',
  fill ? 10 - n : n, fill ? `Count the empty spaces. There are ${10 - n}.` : `The top row has 5 eggs. Count on ${n-5} more.`,
  { frame: n });

export const firstReview = {
  id: 'G1-Q01', units: ['M01', 'M02'], title: 'Review numbers to 12',
  rounds: ['Count and match', 'Numbers to 5', 'Numbers to 10', 'Bundles and more'],
  slots: [
    // Sort, count, match, compare and pair.
    [3,4,5].map(n => picture([
      'How many pieces of fruit are in the basket?', 'How many pieces of fruit are on the picnic blanket?',
      'How many pieces of fruit are ready for a snack?'][n-3], n,
      'Touch each fruit once as you count.', { picnic: n, rows: [['🍎','🍌','🍐','🍓','🍊'].slice(0,n)] }, [3,4,5])),
    [[0,1,0,1],[1,0,1],[0,0,1,0,1]].map(cards => picture(
      'How many toy cars can you see?', cards.filter(i => !i).length,
      'Count only the cars. Leave out the bears.', { rows: [cards.map(i => i ? '🧸' : '🚗')] })),
    [1,2,4,5].map(n => picture('Which number matches the pictures?', n,
      'Say one number for each star.', { rows: [group('⭐',n)] }, n === 5 ? [3,4,5] : near(n))),
    [[3,5],[4,2],[3,3]].map(([a,b]) => picture('Which group has more?', a === b ? 'Same number' : a > b ? 'Apples' : 'Pears',
      `Match the fruit in pairs. There are ${a} apples and ${b} pears.`,
      { rows: [group('🍎',a),group('🍐',b)] }, ['Apples','Pears','Same number'])),
    [[4,3],[5,3],[3,3]].map(([a,b]) => picture('Each bear needs one ball. How many bears will be left without a ball?', a-b,
      `There are ${a} bears and ${b} balls. Match each ball to a bear.`,
      { rows: [group('🧸',a),group('⚽',b)] }, [0,1,2])),

    // Write, order, read and find parts of small groups.
    [2,3,5].map(trace),
    [[4,1,5],[3,0,2],[5,4,2]].map(list => arrangeNumbers(list)),
    [1,2,3,4,5].map(name),
    [3,4,5].map(n => split(n,2)),
    ['All the birds fly away. The nest is empty. How many birds are in the nest?',
      'All the pears are eaten. Which number shows how many are left?',
      'The garage has one toy car. It drives out. How many cars are inside now?']
      .map(prompt => ask(prompt,0,'Zero means none are left.',[0,1,2])),

    // Count beyond five, complete ten, read, write and split.
    [6,7,8,9].map(n => frame(n,false)),
    [6,7,8,9].map(n => frame(n,true)),
    [6,7,8,9,10].map(read),
    [6,8,9,10].map(trace),
    [7,8,9,10].map(n => split(n,4)),

    // Order, sort, bundle, then use tens and ones in both directions.
    [[9,6,8],[8,7,6],[9,7,8]].map(list => arrangeNumbers(list)),
    [[6,8],[9,6],[7,9]].map(([a,b]) => picture('Which colour has fewer boxes?', a < b ? 'Blue' : 'Red',
      `Count each colour. There are ${a} blue parcels and ${b} red boxes.`,
      { rows: [group('🟦',a),group('🟥',b)] }, ['Blue','Red','Same number'])),
    ['sticks','straws','pencils'].map(noun => ask(`One bundle holds 10 ${noun}. How many bundles can you make with 10 ${noun}?`,
      1, `All 10 ${noun} go in one bundle.`, [0,1,10])),
    [0,1,2].map(n => picture('One bundle holds 10 sticks. How many sticks are here altogether?', 10+n,
      `Start at 10. ${n ? 'Count on ' + n + ' more.' : 'There are no loose sticks.'}`, { sticks:n }, [10,11,12])),
    [0,1,2].map(n => picture(`You need ${10+n} sticks. You have a bundle of 10. How many loose sticks do you need?`,
      n, n ? `Count from 10 to ${10+n}. You need ${n} more.` : 'The bundle already has all 10 sticks.', { sticks:0 }, [0,1,2])),
  ],
};
