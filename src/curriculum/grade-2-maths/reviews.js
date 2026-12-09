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
];
