import { ask } from './review-questions.js';

const near = n => [n - 1, n, n + 1];
const group = (icon, n) => Array(n).fill(icon);
const picture = (prompt, answer, hint, scene, options = near(answer)) =>
  ({ ...ask(prompt, answer, hint, options), scene });
const equation = (text, answer, hint, options = near(answer)) =>
  ({ ...picture(`What number goes in the box? ${text}`, answer, hint, { equation:text }, options),
    heading:'What number goes in the box?' });

function parade([a,b]) {
  return picture('The ducks and frogs join the parade. How many animals are there altogether?',
    a+b, `Count ${a} ducks. Count on ${b} more for the frogs. That makes ${a+b} animals.`,
    { rows:[group('🦆',a),group('🐸',b)] });
}

function bus([a,b], boarding) {
  const change = boarding ? 'more get on' : 'get off';
  const hint = boarding ? 'More children get on, so add.' : 'Children get off, so take away.';
  const plus = `${a} + ${b} = ${a+b}`;
  const minus = `${a} − ${b} = ${a-b}`;
  return ask(`${a} children are on a bus. ${b} ${change}. Which number sentence matches the story?`,
    boarding ? plus : minus, hint, [plus, minus, `${b} + ${b} = ${2*b}`]);
}

function hops([start,steps], forward) {
  const direction = forward ? 'on' : 'back';
  const landings = Array.from({length:steps}, (_,i) => start + (forward ? 1 : -1)*(i+1));
  const answer = landings.at(-1);
  return picture(`Start at ${start}. Count ${direction} ${steps} steps. Where do you land?`, answer,
    `Say ${start} first. Now count ${direction}. ${landings.join(', ')}.`,
    { path:[start,...landings.slice(0,-1),'?'] });
}

function makeTen([a,b]) {
  return {
    ...ask(`There are ${a} apples. Tap “Move a pear” until you have 10 fruits on the tray.`,
      10-a, `${a} and ${10-a} make 10. That leaves ${a+b-10} pears outside the tray.`),
    transfer:{a,b},
  };
}

function trays(cards) {
  const pair = cards.filter(n => cards.some(other => other !== n && other+n === 10)).sort((a,b) => a-b);
  const rest = cards.find(n => !pair.includes(n));
  return {
    ...ask(`Three trays hold ${cards[0]}, ${cards[1]} and ${cards[2]} snacks. Tap the two numbers that make 10.`,
      pair.join(' and '), `${pair[0]} plus ${pair[1]} makes 10. Add the other ${rest} to get ${10+rest} snacks.`),
    cards,
  };
}

function difference([a,b]) {
  return picture(`Ada has ${a} beads. Tobi has ${b}. How many more beads does Ada have?`, a-b,
    `Match one bead from each row. Ada has ${a-b} left over.`,
    { rows:[group('🔵',a),group('🟠',b)], aligned:true });
}

function family([a,b]) {
  const total = a+b;
  return ask(`${a} + ${b} = ${total}. Which take-away sentence uses the same three numbers?`,
    `${total} − ${a} = ${b}`, `Start with ${total}. Take away ${a}. That leaves ${b}.`,
    [`${total} − ${a} = ${b}`, `${total} − ${a} = ${a}`, `${total} − ${b} = ${b}`]);
}

function shop([start,sold,offset]) {
  const left = start-sold;
  return ask(`The shop had ${start} buns. It sold ${sold}. Ada says ${left+offset} are left. How many are really left?`,
    left, `Add the ${sold} sold to the ${left} left. That makes ${start}, the number we started with.`, near(left));
}

export const thirdReview = {
  id:'G1-Q03', units:['M05','M06'], title:'Review adding and taking away',
  description:'Join groups, make ten and check the shopkeeper’s count.',
  rounds:['Add together','Make clever sums','Take away','Find the missing part'],
  icons:['🦆','🍎','🚀','🏪'],
  slots:[
    // Join groups, interpret a change, find a partner, count on and regroup.
    [[3,1],[2,2],[4,3],[5,3]].map(parade),
    [[4,2],[5,3],[6,4]].map(pair => bus(pair,true)),
    [3,4,7,9].map(n => picture(`You have ${n} counters. How many more make 10?`,10-n,
      `Count the empty spaces. ${n} and ${10-n} make 10.`,{frame:n,icon:'🟠'})),
    [[6,3],[6,2],[3,4],[8,2]].map(pair => hops(pair,true)),
    [[8,6],[9,4],[7,5]].map(makeTen),

    // Apply addition to 20, stories, three groups, equality and place value.
    [[8,7],[9,5],[12,8],[7,6]].map(([a,b]) => equation(`${a} + ${b} = □`,a+b,
      a < 10 ? `Give ${10-a} to ${a} to make 10. Add the last ${a+b-10}.` : 'Put 2 and 8 together to make 10. Two groups of 10 make 20.')),
    [[5,6],[6,7],[8,4]].map(([a,b]) => ask(`Zainab packs ${a} oranges. She packs ${b} more. How many oranges has she packed?`,
      a+b, `Join both groups. ${a} plus ${b} makes ${a+b}.`)),
    [[3,5,7],[6,4,2],[2,7,3],[8,3,2]].map(trays),
    [[3,2,4],[6,2,5],[5,4,7]].map(([a,b,c]) => equation(`${a} + ${b} = ${c} + □`,a+b-c,
      `Both sides need to make ${a+b}. Count on from ${c} to ${a+b}.`)),
    [[21,18],[23,15],[16,12],[21,17]].map(([a,b]) => equation(`${a} + ${b} = □`,a+b,
      `Add the tens to get ${a+b-(a+b)%10}. Add the ones to get ${(a+b)%10}. Now put them together.`,[a+b,a+b-10,a+b-1])),

    // Remove, count back, compare, cross ten and uncover a hidden part.
    [[9,4],[7,3],[8,2]].map(([a,b]) => picture(`${a} ducks swim in a pond. ${b} swim away. How many stay?`,a-b,
      `Leave out the ${b} ducks that swam away. Count the ducks that stayed.`,{rows:[group('🦆',a)],removed:b})),
    [[10,3],[9,4],[8,2]].map(pair => hops(pair,false)),
    [[9,5],[8,6],[7,4]].map(difference),
    [[15,8],[14,6],[16,7]].map(([a,b]) => equation(`${a} − ${b} = □`,a-b,
      `Take away ${a-10} to reach 10. Take away ${b-a+10} more to reach ${a-b}.`)),
    [[12,8],[11,7],[13,6],[15,9]].map(([total,seen]) => picture(
      `There are ${total} balls. You can see ${seen}. How many are in the box?`,total-seen,
      `Count on from ${seen} to ${total}. Check by adding ${total-seen} to ${seen}.`,{rows:[[...group('⚽',seen),'📦']]})),

    // Choose the operation, undo it, reason about zero, recover the start and check a claim.
    [[7,3],[8,2],[9,4]].map(pair => bus(pair,false)),
    [[8,4],[4,9],[3,7]].map(family),
    [16,17,12,19].map(n => equation(`${n} − 0 = □`,n,'Taking away zero means nothing leaves. The number stays the same.',[0,n,n-1])),
    [[3,8],[4,9],[5,7]].map(([left,stayed]) => picture(
      `Some birds sat in a tree. ${left} flew away. ${stayed} stayed. How many birds were there at first?`,
      left+stayed,`Put the ${left} birds back with the ${stayed} that stayed. That makes ${left+stayed}.`,
      {equation:`□ − ${left} = ${stayed}`},[stayed-left,stayed+left,stayed])),
    [[17,9,1],[14,6,-1],[16,7,0],[13,7,1]].map(shop),
  ],
};
