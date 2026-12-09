import { as, columns, compute, path, pick, subtractionHint as hint, together, written } from './practice.js';

const backtrack = stops => as('number-sequences', path(stops, {
  blocks: true, explain: 'Tap the next stop to move the van back.',
  hint: 'Try jumping back to the nearest ten first. Then jump back the rest of the way.',
}));
const difference = (a, b, clue = hint, model) => compute(`${a} − ${b} = □`, a - b, clue, model);
const compareSwapped = (a, b) => pick('Explain why swapping the numbers changes the subtraction.', `${a} − ${b} and ${b} − ${a}`,
  `You can take ${b} from ${a}, but there are too few to take ${a} from ${b}.`,
  ['Swapping keeps the answer the same.', `You can take ${b} from ${a}, but there are too few to take ${a} from ${b}.`],
  'Picture the starting group. Can you take more than it has?');
const inverse = (display, answer, wrong) => pick('Choose the number sentence that checks the answer.', display, answer, [wrong, answer],
  'To check subtraction, add back what was taken away. To check addition, subtract one part from the total.');
const missing = (display, answer, bar, verify) => together(
  compute(display, answer, 'Use the whole and the part you know to find the missing part.', { bar }),
  inverse(display.replace('□', answer).replace('★', answer).replace('△', answer), verify[0], verify[1]),
);
const mystery = (start, gain, total) => together(
  written(`You start with some stickers, get ${gain} more and end with ${total}. Write the number sentence. Use a ? for the starting amount.`,
    '', `□+${gain}=${total}`, 'The missing number comes first. Add what you got to reach the final amount.',
    { also:[`${total}=□+${gain}`, `?+${gain}=${total}`, `${total}=?+${gain}`], bar:[`Whole: ${total}`, 'Start: □', `Added: ${gain}`] }),
  compute(`□ + ${gain} = ${total}`, start, 'Take the known part away from the total.'),
  compute(`${start} + ${gain} = □`, total, 'Put your starting number into the box to check it.'),
);
const story = (prompt, a, b, operation, units, bars) => together(
  pick(prompt, '', operation, ['+', '−'], 'Ask whether the story joins amounts, takes one away or compares two amounts.'),
  written(prompt, `${a} ${operation} ${b} = □ ${units}`, operation === '+' ? a+b : a-b,
    operation === '+' ? 'Put the two groups together.' : 'Find how much is left or how far apart the two amounts are.',
    units === 'cm' ? { ribbons:[a,b] } : operation === '+' ? { groups:[a,b] } : { bar:bars }),
);
const twoChanges = (start, add, remove) => together(
  written(`The pantry has ${start} items. ${add} are added and ${remove} are taken away. Write the first number sentence.`,
    '', `${start}+${add}=${start+add}`, 'Start by adding what came into the pantry.'),
  written('Write the second number sentence to show how many items are left.', '', `${start+add}−${remove}=${start+add-remove}`,
    'Use the result of your first sentence as the new starting amount.'),
);

export const m04 = [
  {
    id: 'G2-M04-L01', unitId: 'M04', short: 'Subtract to 20 and use related facts', title: 'Fact Family Keys', type: 'math-practice',
    art: ['🗝️', '🔐', '🔢'], intro: 'Find the related maths facts that unlock each door.',
    model: '3 + 7 = 10, so 10 − 7 = 3 and 7 = 10 − 3. Count in tens instead of ones. 100 − 70 = 30 and 70 = 100 − 30.',
    guided: [difference(10,7, 'Think of the part that joins 7 to make 10.', {bar:['Whole: 10','Take away: 7','Left: □']}),
      compute('7 = 10 − □', 3, 'Which part joins 7 to make 10?'), difference(100,70), compute('70 = 100 − □', 30, 'Count each part as tens.')],
    check: [difference(13,6), compute('□ = 17 − 8', 9, 'The same amount belongs on both sides.'), together(difference(8,3), difference(80,30),
      pick('Explain how the facts are linked.', '8 − 3 and 80 − 30','Each one in the first fact becomes a ten.',
        ['Each one in the first fact becomes a ten.', 'Each number has one added.'], 'Compare 8 with 80, and 3 with 30.'))],
    retry: [difference(14,6), compute('□ = 16 − 7', 9, 'Count back from 16.'), together(difference(9,4), difference(90,40))],
  },
  {
    id: 'G2-M04-L02', unitId: 'M04', short: 'Subtract ones and tens', title: 'Backtrack Trail', type: 'math-practice',
    art: ['🚚', '⬅️', '📦'], intro: 'Move the van backwards to return parcels. Check how far it should go.',
    model: 'To subtract 6 from 52, jump back 2 to reach 50, then 4 to reach 46. To subtract 30, make three jumps of ten.',
    guided: [backtrack([64,60,57]), backtrack([64,54,44])],
    check: [backtrack([73,70,68]), difference(73,40), pick('Explain why the jumps are different.', '− 5 and − 40',
      '5 takes away ones. 40 takes away tens.', ['5 takes away ones. 40 takes away tens.', 'Both take away only ones.'], 'Look at the place of each digit.')],
    retry: [backtrack([82,80,76]), difference(82,30), pick('Explain why the jumps are different.', '− 6 and − 30',
      '6 takes away ones. 30 takes away tens.', ['Both take away only tens.', '6 takes away ones. 30 takes away tens.'], 'Look at the place of each digit.')],
  },
  {
    id: 'G2-M04-L03', unitId: 'M04', short: 'Subtract without an exchange', title: 'Return the Parcels', type: 'column-calculation',
    art: ['📦', '🚚', '↩️'], intro: 'Return some parcels and count the stock that stays in the warehouse.',
    model: 'For 65 − 23, take 3 from 5 ones to leave 2 ones. Take 2 from 6 tens to leave 4 tens. That makes 42.',
    guided: [columns(79,'−',36), as('math-practice', difference(57,24))],
    check: [columns(86,'−',24,true), as('math-practice', difference(68,32))],
    retry: [columns(87,'−',25,true), as('math-practice', difference(67,31))],
  },
  {
    id: 'G2-M04-L04', unitId: 'M04', short: 'Exchange a ten to subtract', title: 'Open a Ten', type: 'column-calculation',
    art: ['📦', '🔟', '➖'], intro: 'Trade one bundle for ten loose pieces so you have enough ones to take away.',
    model: 'In 62 − 27, two ones are too few to take away seven. Trade one ten to make five tens and twelve ones. Then subtract to get 35.',
    guided: [columns(54,'−',28), as('math-practice', difference(51,17, 'Count back to 50 first.'))],
    check: [columns(71,'−',36,true), as('math-practice', difference(63,17,'Take away ten, then count back seven.'))],
    retry: [columns(81,'−',47,true), as('math-practice', difference(62,16,'Take away ten, then count back six.'))],
  },
  {
    id: 'G2-M04-L05', unitId: 'M04', short: 'Use addition and subtraction to check', title: 'Reverse the Machine', type: 'math-practice',
    art: ['⚙️', '🔄', '🔎'], intro: 'The machine can add or take away. Check its answer by undoing what it did.',
    model: '15 − 6 = 9. Add back 6 to check that 9 + 6 = 15. With 9 − 4, swapping 9 and 4 changes what you start with and what you remove.',
    guided: [inverse('43 − 18 = 24?','24 + 18 = 42, so the answer is wrong.','24 − 18 = 6, so the answer is right.'), compareSwapped(9,4)],
    check: [
      inverse('64 − 29 = 35','35 + 29 = 64','35 − 29 = 6'),
      inverse('27 + 16 = 43','43 − 16 = 27','43 + 16 = 59'), compareSwapped(12,5),
    ],
    retry: [
      inverse('62 − 27 = 35','35 + 27 = 62','35 − 27 = 8'),
      inverse('25 + 18 = 43','43 − 18 = 25','43 + 18 = 61'), compareSwapped(13,6),
    ],
  },
  {
    id: 'G2-M04-L06', unitId: 'M04', short: 'Find missing numbers', title: 'Missing Number Case', type: 'math-practice',
    art: ['🔍', '⭐', '🧩'], intro: 'Find the number hiding behind the box, star or triangle. Check by putting it back into the number sentence.',
    model: 'For □ + 26 = 63, find 63 − 26 to get 37. Check by adding 37 and 26. In 14 = ★ + 6, the star stands for the number 8.',
    guided: [
      missing('54 − □ = 29',25,['Whole: 54','Taken: □','Left: 29'],['29 + 25 = 54','29 − 25 = 4']),
      missing('△ − 9 = 12',21,['Whole: △','Taken: 9','Left: 12'],['12 + 9 = 21','12 − 9 = 3']),
    ],
    check: [
      missing('□ − 18 = 27',45,['Whole: □','Taken: 18','Left: 27'],['27 + 18 = 45','27 − 18 = 9']),
      missing('42 = 15 + ★',27,['Whole: 42','Part: 15','Part: ★'],['42 − 15 = 27','42 + 15 = 57']),
      mystery(19,12,31),
    ],
    retry: [
      missing('□ − 17 = 26',43,['Whole: □','Taken: 17','Left: 26'],['26 + 17 = 43','26 − 17 = 9']),
      missing('53 = 18 + ★',35,['Whole: 53','Part: 18','Part: ★'],['53 − 18 = 35','53 + 18 = 71']),
      mystery(23,14,37),
    ],
  },
  {
    id: 'G2-M04-L07', unitId: 'M04', short: 'Solve everyday word problems', title: 'Pantry Problem Solver', type: 'math-practice',
    art: ['🛒', '🍎', '📏'], intro: 'Keep track of what comes into the pantry, what leaves and how two amounts compare.',
    model: 'Two ribbons are 45 cm and 28 cm long. Draw both bars and look at the extra part. The difference is 45 − 28 = 17 cm. The sum is the total when you join two groups.',
    guided: [
      story('There are 24 cups and 15 more arrive. How many are there altogether?',24,15,'+','cups',['Start: 24','Add: 15','Total: □']),
      story('A 45 cm ribbon is beside a 28 cm ribbon. How much longer is the first one?',45,28,'−','cm',['Longer: 45 cm','Shorter: 28 cm','Difference: □']),
      story('There are 36 apples and 12 are sold. How many are left?',36,12,'−','apples',['Whole: 36','Sold: 12','Left: □']),
    ],
    check: [
      story('A shelf has 32 small jars and 19 big jars. What is the sum?',32,19,'+','jars',['Small: 32','Big: 19','Total: □']),
      story('Find the difference in length between 62 cm of ribbon and 38 cm of ribbon.',62,38,'−','cm',['Longer: 62 cm','Shorter: 38 cm','Difference: □']),
      twoChanges(32,19,7),
    ],
    retry: [
      story('A shelf has 26 small jars and 18 big jars. What is the sum?',26,18,'+','jars',['Small: 26','Big: 18','Total: □']),
      story('Find the difference between 65 cm and 39 cm.',65,39,'−','cm',['Longer: 65 cm','Shorter: 39 cm','Difference: □']),
      twoChanges(38,17,8),
    ],
  },
];
