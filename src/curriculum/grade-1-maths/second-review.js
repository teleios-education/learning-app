import { ask, arrangeNumbers } from './review-questions.js';

const near = n => [n - 1, n, n + 1];
const copies = (icon, n) => Array(n).fill(icon);
const scene = (prompt, answer, hint, picture, choices = near(answer)) =>
  ({ ...ask(prompt, answer, hint, choices), scene: picture });

function jumps(start, step) {
  const values = Array.from({length:5}, (_,i) => start + i * step);
  const answer = values[2];
  const size = Math.abs(step);
  const jump = {2:'twos',5:'fives',10:'tens'}[size];
  const direction = step > 0 ? 'on' : 'back';
  return scene(`Count ${direction} in ${jump}. Which number is missing?`,
    answer, `Start at ${values[1]}. Count ${direction} ${size} to reach ${answer}.`,
    { path: values.map((n,i) => i === 2 ? '?' : n) }, near(answer));
}

function compareFruit([pears, apples]) {
  const answer = pears === apples ? 'Same number' : pears < apples ? 'Pears' : 'Apples';
  return scene('Which group has fewer pieces of fruit?', answer,
    `Match one pear with one apple. There are ${pears} pears and ${apples} apples.`,
    { rows: [copies('🍐',pears), copies('🍎',apples)] }, ['Apples','Pears','Same number']);
}

function spell([number, word, letters]) {
  return { ...ask(`Spell the number ${number}. Tap the letters in order.`, word,
    `Say the letters slowly. ${[...word].join(', ')}.`), letters: [...letters] };
}

function sign([a,b]) {
  const relation = a === b ? 'equal to' : a > b ? 'more than' : 'less than';
  return scene(`Which sign goes between ${a} and ${b}?`, a === b ? '=' : a > b ? '>' : '<',
    `${a} is ${relation} ${b}. ${a === b ? 'Use the equals sign.' : 'The open end faces the bigger number.'}`,
    { path:[a,'?',b] }, ['<','=','>']);
}

function race([raceFrom, place, answer, options]) {
  return { ...ask(`Start at the flag on the ${raceFrom}. Which toy is ${place}?`, answer,
    `Count from the flag. The toy next to it is first. The ${answer.toLowerCase()} is ${place}.`, options), raceFrom };
}

function pattern([first,second,repeat]) {
  const icons = { Star:'⭐', Apple:'🍎', Ball:'⚽' };
  const unit = [first,second,repeat];
  return scene('Repeat the top row. Which picture goes in the box with the question mark?', repeat,
    `The group repeats. Say it again. ${unit.join(', ')}.`,
    { rows:[unit.map(x => icons[x]), [icons[first], icons[second], '?']] }, Object.keys(icons));
}

export const secondReview = {
  id:'G1-Q02', units:['M03','M04'], title:'Review numbers and patterns',
  description:'Build numbers, count in jumps and spot patterns.',
  rounds:['Numbers to 20','Tens and ones','Pairs and jumps','Maths detectives'],
  icons:['🚌','🏘️','🧦','🔍'],
  slots:[
    // M03 – make teens, count back, read, compare and order.
    [2,3,4,5].map(n => scene(`There are 10 children on the bus. ${n} more get on. How many are on the bus now?`,
      10+n, `Start at 10. Count on ${n} more to reach ${10+n}.`, { bus:n })),
    [17,18,19,20].map(n => scene(`Which number comes just before ${n}?`, n-1,
      `Count back one step from ${n} to ${n-1}.`, {path:[n-2,'?',n]})),
    [[12,'twelve','two','twenty'],[15,'fifteen','five','fourteen'],[18,'eighteen','eight','eighty'],[19,'nineteen','nine','ninety']]
      .map(([n,word,a,b]) => ask(`Which word matches ${n}?`, word, `The number ${n} is ${word}.`, [a,word,b])),
    [[7,5],[6,8],[6,6]].map(compareFruit),
    [[16,20,14],[18,8,13],[15,20,11]].map(arrangeNumbers),

    // Write a number word, then work with larger numbers.
    [[7,'seven','evnes'],[13,'thirteen','hetinert'],[20,'twenty','yetntw']].map(spell),
    [[24,40,34],[32,23,30],[38,28,18]].map(arrangeNumbers),
    [30,40,50,70].map(n => ask(`What is one less than ${n}?`,n-1,
      `Count back one step. The number just before ${n} is ${n-1}.`,[n-10,n-1,n+1])),
    [[27,10],[37,-10],[34,10],[46,-10]].map(([n,step]) => ask(
      `What is 10 ${step > 0 ? 'more' : 'less'} than ${n}?`, n+step,
      `${step > 0 ? 'Add' : 'Take away'} one bundle of 10. Keep the ${n%10} loose sticks.`,[n-10,n+10,n+Math.sign(step)])),
    [23,34,42].map(n => scene('Each bundle holds 10 sticks. How many sticks are there altogether?',n,
      `Count the bundles in tens to ${n-n%10}. Then count ${n%10} loose sticks.`,
      {bundles:Math.floor(n/10),sticks:n%10},[n,n%10,n-10])),

    // Pair objects and complete three different counting paths.
    [7,8,9,10].map(n => scene(`Here are ${n} socks. Is ${n} odd or even?`, n%2 ? 'Odd':'Even',
      n%2 ? 'One sock has no partner. The number is odd.' : 'Every sock has a partner. The number is even.',
      { pairs:n, icon:'🧦' }, ['Odd','Even'])),
    [4,5,6].map(n => scene(`There are ${n} pairs of shoes. How many shoes are there altogether?`, n*2,
      `Count in twos. ${Array.from({length:n},(_,i) => (i+1)*2).join(', ')}.`,
      { pairs:n*2, icon:'👟' }, [n,n*2,n*2+2])),
    [10,15,20].map(n => jumps(n,5)),
    [60,70,90].map(n => jumps(n,-10)),
    [8,12,16].map(n => jumps(n,2)),

    // Cross 100, record a number, compare, find a position and repeat a pattern.
    [[99,100,101],[101,100,99],[98,99,100],[102,101,100]].map(([a,b,c]) =>
      scene(`Count ${a<b?'on':'back'} in ones from ${a}. Which number comes next?`, b,
        `Say the numbers in order. ${a}, ${b}, ${c}.`, {path:[a,'?',c]},[b-2,b,b+2])),
    [[36,'thirty-six'],[70,'seventy'],[99,'ninety-nine'],[100,'one hundred']].map(([n,word]) =>
      ask(`Write ${word} in digits. Type the number in the box.`, n, `We write ${word} as ${n}.`)),
    [[18,21],[32,23],[24,24],[40,39]].map(sign),
    [['right','third','Frog',['Fox','Frog','Lion']],['left','fourth','Dog',['Dog','Fox','Chick']],
      ['left','tenth','Panda',['Bear','Panda','Lion']],['right','second','Lion',['Rabbit','Lion','Panda']]].map(race),
    [['Star','Ball','Ball'],['Apple','Star','Apple'],['Ball','Apple','Star']].map(pattern),
  ],
};
