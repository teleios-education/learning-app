import { compute, pick, together, written } from './practice.js';
import { divide, groupBuild, inverseHint, model, multiply, pack, share, sharingHint, writeFact } from './group-questions.js';

const meaning = (total, size, mode, item = 'snacks') => {
  const answer = total / size;
  const plateLabel = `${answer} ${item} on each plate`;
  const bagLabel = `${answer} bags of ${size}`;
  return together(
    writeFact('Write the division sentence for the groups you made.', total, '÷', size, answer, sharingHint),
    pick(`What does the ${answer} tell you here?`, `${total} ÷ ${size} = ${answer}`,
      mode === 'share' ? plateLabel : bagLabel, [bagLabel, plateLabel], sharingHint),
  );
};
const inverse = (groups, size) => together(
  compute(`${groups} × ${size} = ${groups*size}. ${groups*size} ÷ ${size} = □`, groups, inverseHint),
  divide(groups*size,groups),
);
const checkWith = (groups, size) => pick('Check with multiplication. Tap the fact that fits.',
  `${groups*size} ÷ ${size} = ${groups}`, `${groups} × ${size} = ${groups*size}`,
  [`${groups*size} × ${size} = ${groups*size*size}`, `${groups} × ${size} = ${groups*size}`, `${groups} + ${size} = ${groups+size}`], inverseHint);
const orderMatters = (total, size) => pick('Explain what changes when you swap the two numbers.',
  `${total} ÷ ${size} and ${size} ÷ ${total}`, `You can make groups of ${size} from ${total}. There are too few to make a full group of ${total} from ${size}.`,
  ['Swapping keeps the number of groups the same.', `You can make groups of ${size} from ${total}. There are too few to make a full group of ${total} from ${size}.`],
  'Start with the first number. Can you make a whole group as large as the second number?');
const pour = (total, cups) => model('pour', { total, size:cups, step:5, unit:'ml', icon:'🫗' });
const juiceFact = (total, cups) => together(
  writeFact('Write the division sentence for the juice you shared.', total, '÷', cups, total/cups, sharingHint),
  pick('What does your answer tell you?', `${total} ÷ ${cups} = ${total/cups}`, `${total/cups} ml in each cup`,
    [`${total/cups} cups`, `${total/cups} ml in each cup`], 'The number of cups was given. Find how much is in each one.'),
);
const ticketFact = (total, size) => together(
  written(`There are ${total} tickets. Put ${size} into every envelope. Work out how many envelopes you need.`,
    '', total/size, `Think of a multiplication fact with ${size} in each group.`),
  writeFact('Write the division sentence for the tickets.', total, '÷', size, total/size, sharingHint),
  pick('What does your answer count?', `${total} ÷ ${size} = ${total/size}`, 'Envelopes',
    ['Envelopes', 'Tickets in each envelope'], sharingHint),
);

export const m06 = [
  {
    id: 'G2-M06-L01', unitId: 'M06', short: 'Share equally and make equal groups', title: 'Snack Share', type: 'math-practice',
    art: ['🍓', '🍽️', '🛍️'],
    intro: 'Share snacks among children, then pack the same snacks into equal bags. Watch what the answer counts each time.',
    model: '20 snacks shared by five children give four snacks each. 20 packed in bags of five fills four bags. Both are 20 ÷ 5 = 4, and the 4 counts something different in each story.',
    guided: [share(16,4), meaning(16,4,'share'), pack(12,2), meaning(12,2,'pack')],
    check: [share(30,5), meaning(30,5,'share'), pack(30,5), meaning(30,5,'pack')],
    retry: [share(20,4), meaning(20,4,'share'), pack(20,4), meaning(20,4,'pack')],
  },
  {
    id: 'G2-M06-L02', unitId: 'M06', short: 'Use division facts for two', title: 'Pair Up', type: 'math-practice',
    art: ['🧦', '🔑', '🔢'],
    intro: 'Match division facts to their multiplication facts. Put socks in pairs, or make two equal shares.',
    model: '8 × 2 = 16. Make pairs of socks to find 16 ÷ 2 = 8. Share 16 socks between eight toys to find 16 ÷ 8 = 2.',
    guided: [pack(10,2,'pairs','socks','🧦'), share(16,2,'socks','🧦'), inverse(8,2),
      divide(2,2), divide(12,2), divide(22,2)],
    check: [divide(18,2), divide(24,2), writeFact('Write a division fact linked to 7 × 2 = 14. Divide by 7 to find how many were in each group.',14,'÷',7,2,inverseHint)],
    retry: [divide(16,2), divide(22,2), writeFact('Write a division fact linked to 6 × 2 = 12. Divide by 6 to find how many were in each group.',12,'÷',6,2,inverseHint)],
  },
  {
    id: 'G2-M06-L03', unitId: 'M06', short: 'Use division facts for five and ten', title: 'Bakery Fact Doors', type: 'math-practice',
    art: ['🥐', '🚪', '🗝️'],
    intro: 'Use the multiplication fact on each bakery door to unlock its matching division facts.',
    model: '4 × 5 = 20, so 20 ÷ 5 = 4 and 20 ÷ 4 = 5. From 40, you can make eight groups of five or four groups of ten.',
    guided: [inverse(4,5), together(divide(40,5), divide(40,10)), together(divide(55,5), divide(100,10))],
    check: [divide(45,5), divide(70,10), divide(60,5), divide(120,10), compute('□ × 10 = 70',7,inverseHint)],
    retry: [divide(35,5), divide(90,10), divide(55,5), divide(110,10), compute('□ × 10 = 80',8,inverseHint)],
  },
  {
    id: 'G2-M06-L04', unitId: 'M06', short: 'Check division and explain its order', title: 'Which Number Goes First?', type: 'math-practice',
    art: ['🔄', '📦', '🔎'],
    intro: 'Check which number goes first in division. Use multiplication to see if the answer fits.',
    model: '12 ÷ 2 = 6 means six groups of two. Swap 12 and 2, and the question asks for groups of twelve from just two counters. Multiplication can swap factors and keep the total.',
    guided: [pack(12,2,'bags','counters','🔵'), orderMatters(12,2), together(divide(20,5), checkWith(4,5), multiply(4,5), multiply(5,4))],
    check: [together(divide(30,5), checkWith(6,5)), orderMatters(30,5)],
    retry: [together(divide(40,5), checkWith(8,5)), orderMatters(40,5)],
  },
  {
    id: 'G2-M06-L05', unitId: 'M06', short: 'Divide tickets and measured amounts', title: 'Juice and Tickets', type: 'math-practice',
    art: ['🧃', '🎟️', '📏'],
    intro: 'Share juice and pack tickets for the picnic. Check that each share has the same amount.',
    model: 'Half of a 40 cm ribbon is 20 cm because 40 ÷ 2 = 20. Put 20 tickets in groups of five and you fill four envelopes because 20 ÷ 5 = 4.',
    guided: [
      written('Split a 40 cm ribbon into two equal lengths. At which mark would you cut it?', '40 cm ÷ 2',20,
        'Both parts should have the same length.', {ribbons:[40]}),
      written('Check the two pieces. How long is each half?', 'A half is one of two equal parts.',20,
        'Each piece is half as long as the original ribbon.', {ribbons:[40,20,20]}),
      pour(30,3), juiceFact(30,3), groupBuild(4,5,'rows','tickets','🎟️'),
    ],
    check: [ticketFact(40,5), pour(50,2), juiceFact(50,2)],
    retry: [ticketFact(35,5), pour(40,2), juiceFact(40,2)],
  },
];
