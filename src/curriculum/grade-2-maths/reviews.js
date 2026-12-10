import { patternDataReview } from './pattern-data-review.js';
import { timeShapesReview } from './time-shapes-review.js';
import { measurementReview } from './measurement-review.js';
import { moneyReview } from './money-review.js';
import { fractionReview } from './fraction-review.js';

const question = (prompt, answer, hint, options) => ({ prompt, answer, hint, options });
const compute = (statement, answer, hint) => question(`Find the missing number. ${statement}`, answer, hint);
const trace = numeral => ({ numeral });
const numberWord = (numeral, answer) => question(`Write ${numeral} in words.`, answer, 'Say the number slowly. Write the tens word first when it has one.');
const compare = (left, right, answer) => question(`Compare ${left} and ${right}. Tap the sign that goes between them.`,
  answer, 'Compare hundreds, then tens and ones. Equal amounts use =.', ['<', '=', '>']);
const order = (numbers, reverse) => question(`Write ${numbers.join(', ')} in order from ${reverse ? 'biggest to smallest' : 'smallest to biggest'}. Separate the numbers with commas.`,
  [...numbers].sort((a,b) => reverse ? b-a : a-b).join(','), 'Compare the hundreds first, then the tens and ones.');
const place = (digit, number, value) => question(`What is the ${digit} worth in ${number}?`, value, 'Find the digit’s place before writing its value.');
const position = (target, correct, options) => question(`Estimate where ${target} belongs on a line marked 0, 50 and 100.`,
  correct, 'Find the closest landmark and decide which side of it to use.', options);
const total = (a,b,operation = '+') => compute(`${a} ${operation} ${b} = □`, operation === '+' ? a+b : a-b,
  operation === '+' ? 'Add ones with ones and tens with tens.' : 'Take away from the first number and check whether you need to trade one ten.');
const unknown = (display, answer, equation, others) => ({
  ...compute(display, answer, 'Find the whole and the part that you know.'),
  followUp: question('Which calculation checks the missing number?', equation, 'Try the inverse operation.', others),
});
const rowsFact = (rows, size) => ({
  ...question('Which number sentence matches the rolls on the tray?', `${rows} × ${size} = ${rows*size}`, 'Count the rows, then count how many are in each.',
    [`${rows} × ${size} = ${rows*size}`, `${rows} + ${size} = ${rows+size}`, `${rows} × ${size} = ${rows*size-size}`]),
  rows: [rows,size],
});
const parity = (pairs, extra) => ({
  ...question(`There are ${pairs} pairs of socks${extra ? ' and one extra sock' : ''}. How many socks are there altogether?`,
    pairs*2+extra, 'Count two for each pair, then add any sock left over.'),
  followUp: question('Is the total odd or even?', extra ? 'Odd' : 'Even', 'Check if every sock has a partner.', ['Odd','Even']),
});
const link = (groups, size) => ({
  ...compute(`${groups} × ${size} = □`, groups*size, 'Think in equal bundles.'),
  followUp: question(`How do ${groups} × 5 and ${groups} × 10 compare?`, 'The ten-times answer is twice the five-times answer.',
    'Each group of ten is twice as big as a group of five.', ['The ten-times answer is twice the five-times answer.', 'The answers are the same.']),
});
const turn = (rows, size) => ({
  ...question('Think of a quarter turn. Which tray would have the same rolls after you turn it?', `${size} rows of ${rows}`,
    'The number of rows and the number in each row swap places.', [`${size} rows of ${rows}`, `${size} rows of ${size}`, `${rows} rows of ${rows}`]),
  rows: [rows,size],
});
const picnicOrder = (tables, cups) => question(`Each of ${tables} tables needs ${cups} cups. You have ${(tables-1)*cups} cups. How many cups should there be altogether?`,
  tables*cups, 'The order is short by one group. Count the same number for every table.');
const packStory = (total, size, item) => question(`Pack ${total} ${item} into bags with ${size} in each. How many bags will you fill?`,
  `${total/size} bags`, 'Count the bags. The number in each bag was already given.', [`${total/size} bags`, `${total/size} ${item} per bag`, `${size} bags`]);
const shareStory = (total, size, item) => question(`Share ${total} ${item} equally among ${size} toys. What does each toy get?`,
  `${total/size} ${item}`, 'Count what one toy has. The number of toys was already given.', [`${total/size} ${item}`, `${total/size} toys`, `${size} ${item}`]);
const inverseFact = (groups, size) => question(`Which multiplication checks ${groups*size} ÷ ${size} = ${groups}?`,
  `${groups} × ${size} = ${groups*size}`, 'Put the number of groups and the amount in each together.',
  [`${groups} × ${size} = ${groups*size}`, `${groups*size} × ${size} = ${groups*size*size}`, `${groups} + ${size} = ${groups+size}`]);
const measuredShare = (total, unit, portions, material) =>
  question(`Share ${total} ${unit} of ${material} into ${portions} equal parts. How many ${unit} are in each part?`,
    total/portions, 'Split the total into equal parts, then find the amount in one part.');

export const gradeTwoReviews = [
  {
    id: 'G2-Q01', units: ['M01', 'M02'], title: 'Review counting and place value',
    slots: [
      [compute('197, 198, □, 200',199,'Count up one at a time.'), compute('98, 99, □, 101',100,'What comes right after 99?'), compute('196, □, 198, 199',197,'Count up one at a time.')],
      [numberWord(62,'sixty-two'), numberWord(16,'sixteen'), numberWord(80,'eighty'), numberWord(102,'one hundred and two'), numberWord(0,'zero')],
      [place(8,83,80), place(4,64,4), place(7,70,70)],
      [compute('52 = 40 + □',12,'Trade one ten for ten ones.'), compute('43 = 30 + □',13,'Trade one ten for ten ones.'), compute('74 = 50 + □',24,'Trade two tens and add the loose ones.')],
      [
        position(72,'Just above 70',['Just below 50','Just above 70','Just above 90']),
        position(18,'Just below 20',['Just above 50','Just below 20','Just below 100']),
        position(93,'Just above 90',['Just above 90','Just above 50','Just below 20']),
      ],
      [compare('4 tens',40,'='), compare(78,87,'<'), compare(100,99,'>')],
      [order([106,160,116],true), order([191,119,109],false), order([3,103,30],true)],
      [trace(8), trace(39), trace(109), trace(200), trace(154), trace(76)],
      [compute('12, 9, □, 3, 0',6,'Each jump goes back by three.'), compute('0, 2, □, 6, 8',4,'Each jump goes forward by two.'), compute('0, 5, 10, □, 20',15,'Each jump goes forward by five.')],
      [compute('83, 73, □, 53',63,'Keep the ones digit the same.'), compute('7, 17, □, 37',27,'Count forward by ten.'), compute('92, □, 72, 62',82,'Count backward by ten.')],
    ],
  },
  {
    id: 'G2-Q02', units: ['M03', 'M04'], title: 'Review addition and subtraction',
    slots: [
      [compute('4 + 6 = 10. 40 + 60 = □',100,'Use four tens and six tens.'), compute('3 + 5 = 8. 30 + 50 = □',80,'Use three tens and five tens.'), compute('2 + 7 = 9. 20 + 70 = □',90,'Use two tens and seven tens.')],
      [total(58,4), total(42,30), total(66,7)],
      [total(42,16), total(31,27), total(67,21)],
      [total(38,25), total(47,15), total(28,55)],
      [compute('6 + 8 + 4 = □',18,'Put 6 and 4 together first.'), compute('7 + 4 + 3 = □',14,'Put 7 and 3 together first.'), compute('2 + 5 + 8 = □',15,'Put 2 and 8 together first.')],
      [total(213,142), total(302,165), total(121,243)],
      [compute('8 − 3 = 5. 80 − 30 = □',50,'Use tens instead of ones.'), compute('9 − 2 = 7. □ = 90 − 20',70,'Use tens instead of ones.'), compute('7 − 4 = 3. 70 − 40 = □',30,'Use tens instead of ones.')],
      [total(71,36,'−'), total(86,24,'−'), total(83,27,'−'), total(75,21,'−')],
      [
        unknown('52 = 17 + ★',35,'52 − 17 = 35',['52 − 17 = 35','52 + 17 = 69']),
        unknown('□ − 19 = 24',43,'24 + 19 = 43',['24 − 19 = 5','24 + 19 = 43']),
        unknown('35 − △ = 17',18,'17 + 18 = 35',['17 + 18 = 35','35 + 17 = 52']),
      ],
      [
        question('A 62 cm ribbon and a 38 cm ribbon are on a table. How many centimetres longer is the first ribbon?',24,'Find the difference between the two lengths.'),
        question('There were 65 jars. A shopper bought 28. How many are left?',37,'Take 28 away from 65.'),
        question('There are 34 apples and 19 pears. How many pieces of fruit altogether?',53,'Join the two groups.'),
      ],
    ],
  },
  {
    id: 'G2-Q03', units: ['M05', 'M06'], title: 'Review multiplication and division',
    slots: [
      [rowsFact(4,5), rowsFact(3,4), rowsFact(5,2)],
      [parity(9,0), parity(8,1), parity(12,0)],
      [link(8,10), link(12,5), link(7,5), link(11,10)],
      [turn(5,4), turn(3,5), turn(4,2)],
      [picnicOrder(6,5), picnicOrder(9,2), picnicOrder(4,10), picnicOrder(7,3)],
      [packStory(30,5,'snacks'), shareStory(20,5,'tickets'), packStory(45,5,'rolls'), shareStory(24,4,'berries')],
      [compute('18 ÷ 2 = □',9,'Think of the two times table.'), compute('14 ÷ 2 = □',7,'Think of the two times table.'), compute('24 ÷ 2 = □',12,'Think of the two times table.')],
      [compute('70 ÷ 10 = □',7,'How many tens are in 70?'), compute('45 ÷ 5 = □',9,'Count in fives to reach 45.'), compute('120 ÷ 10 = □',12,'How many tens are in 120?')],
      [inverseFact(6,5), inverseFact(7,2), inverseFact(8,10)],
      [measuredShare(50,'ml',2,'juice'), measuredShare(45,'cm',3,'ribbon'), measuredShare(40,'ml',2,'water')],
    ],
  },
  fractionReview,
  moneyReview,
  measurementReview,
  timeShapesReview,
  patternDataReview,
];
