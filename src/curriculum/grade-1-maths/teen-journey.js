export const speech = {
  board10: 'Ten on the bus. Five children sit in each row. Five and five make ten. The first ten seats are full.',
  board11: 'Eleven. One more child gets on. Start at ten and count one more. Eleven!',
  board12: 'Twelve. Two children sit behind the first ten. Count on from ten. Eleven, twelve.',
  board13: 'Thirteen. Ten children sit in the first seats. Three more sit behind them. Ten and three make thirteen.',
  cover13: 'Behind the curtain. There are thirteen children. I can see ten. I count on. Eleven, twelve, thirteen. Three are hiding.',
  board14: 'Fourteen. Ten and four more make fourteen. I write 1 for the full group of ten and 4 for the extra children.',
  board15: 'Fifteen. One more child gets on. Now five sit behind the first ten. Ten and five make fifteen.',
  trail16: 'Sixteen. The first ten seats are full. Six more children sit behind them. Ten and six make sixteen.',
  trail17: 'Seventeen. One more child gets on. Ten and seven make seventeen. The frog hops from sixteen to seventeen.',
  trail18: 'Eighteen. Ten and eight make eighteen. The frog hops one more step. Eighteen comes after seventeen.',
  trail19: 'Nineteen. Ten and nine make nineteen. Look at the last empty seat. One more child can sit there.',
  trail20: 'Twenty. One more child fills the last seat. We have two full groups of ten. No children are left over. That is why we write 2 and then 0.',
  trailGap: 'Find the missing number. I count on from seventeen. Eighteen comes next. It goes between seventeen and nineteen.',
  trailOrder: 'Smallest to biggest. Start at sixteen. Count one more for each hop. Sixteen, seventeen, eighteen, nineteen, twenty.',
  gap: 'Which number belongs on the yellow stone? Tap a number or drag it to the stone.',
  order: 'Arrange the numbers from smallest to biggest. Tap a number or drag it to the next yellow stone.',
  before: 'Which number comes just before twenty? Choose the number.',
  last: 'Make twenty. Tap the last empty seat or drag the child to it.',
  groups: 'How many full groups of ten can you see? Choose a number.',
  ones: 'How many children are left outside the two full groups? Choose the last digit of twenty.',
  tens: 'How many full groups of ten are on the bus? Choose the first digit.',
  extra: 'How many children sit behind the first ten? Choose the last digit.',
  busReview: 'Ten people sit on a bus. Four join them. How many are there now?',
  trailReview: 'Which number comes just before 19?',
};
for (const n of [11,12,13,14,15,16,17,18]) {
  speech['load'+n] = `The bus needs ${n} children. Tap an empty seat to add a child. Tap Undo to take one off. Then tap Check.`;
  if ([12,13,15].includes(n)) speech['hide'+n] = `There are ${n} children on the bus. You can see ten. How many are behind the curtain?`;
}

export const journeyNarration = Object.fromEntries(Object.entries(speech).map(([id,line]) => [line, {
  cedar: `g1-m03-journey-${id}.m4a`, marin: `g1-m03-journey-marin-${id}.m4a`,
}]));

function teach(scene) {
  const spoken = speech[scene];
  const end = spoken.indexOf('.');
  return { scene, spoken, title: spoken.slice(0,end), text: spoken.slice(end+2) };
}

const loadBus = (count, after = 'done', start = 10) => ({ mode: 'load', count, after, start });
const gap = (count, options, start = 16, size = 5) => ({ mode: 'gap', count, options, start, size });
const order = options => ({ mode: 'order', options });
const crossing = (options, start) => ({ mode: 'before', options, start });

export const teenBus = {
  id: 'M03-L008', title: 'Ten and Some', short: 'Make 11–15', art: ['🚌','🧒','10'],
  type: 'teen-bus', speech, intro: speech.board10, model: speech.board13, narration: speech.board10,
  teaching: ['board10','board11','board12','board13','cover13','board14','board15'].map(teach),
  guided: [loadBus(11), loadBus(13,'hide'), loadBus(14,'digits')],
  check: [loadBus(12), loadBus(14,'digits',12), loadBus(15,'hide')],
  retry: [loadBus(11,'done',13), loadBus(13,'digits',11), loadBus(12,'hide',11)],
};

export const teenTrail = {
  id: 'M03-L009', title: 'Teen Number Trail', short: 'Find 16–20', art: ['🐸','🌿','🔢'],
  type: 'number-path', speech, intro: speech.trail16, model: speech.trail20, narration: speech.trail16,
  teaching: ['trail16','trail17','trail18','trail19','trail20','trailGap','trailOrder'].map(teach),
  guided: [gap(18,[17,18,19]), order([18,16,17]), loadBus(17,'done',15), crossing([18,19,20],16)],
  check: [
    gap(16,[17,15,16]), gap(17,[16,17,18]), gap(18,[18,19,17],17,4), gap(19,[20,18,19]),
    order([20,17,19,16,18]), loadBus(18), crossing([19,17,18],17),
  ],
  retry: [
    gap(16,[16,18,17],16,3), gap(17,[18,16,17],16,4), gap(18,[19,17,18],16,4), gap(19,[18,19,20],18,3),
    order([19,18,16,20,17]), loadBus(16,'done',14), crossing([18,20,19],18),
  ],
};
