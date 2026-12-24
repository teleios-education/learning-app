import { speech as firstSpeech } from './pairs-and-words.js';

export const lines = {
  split8: 'Eight blocks. Five are on the blue plate. Three are on the orange plate. Five and three make eight.',
  move8: 'Still eight. I move one block from blue to orange. Now each plate has four. Four and four make eight too.',
  swap8: 'Swap the parts. Three on blue and five on orange still make eight. The parts can change places.',
  empty8: 'An empty plate. All eight blocks are on one plate. The other plate has zero. Eight and zero make eight.',
  hide8: 'Find the hidden part. There are eight blocks. I see five. I count on. Six, seven, eight. Three blocks were hiding.',
  predict8: 'Imagine moving one block from blue to orange. How many will be on each plate? Choose the two numbers.',
  exploreParts: 'Find every way to share the blocks. Tap a block or drag it to the other plate. Try leaving one plate empty.',
  makeSeven: 'Show every way to split seven apples. Tap an apple or drag it to the other plate.',
  retrySeven: 'Find every way to split seven blocks. Move one block at a time.',
  hidden9: 'There are nine blocks. Six are on the blue plate. How many are hiding on the orange plate?',
  missing8: 'There are eight apples. Two are on the blue plate. How many are hiding?',
  hidden6: 'There are six blocks. Four are on the blue plate. How many are hiding?',
  zero10: 'Show ten with one plate empty. Tap or drag the blocks. Then tap Check.',
  zeroFruit: 'Put all ten apples on one plate. Then tap Check.',
  labelSeeds: 'Seed labels. I count eight seeds. I write 8. The letters E, I, G, H, T spell eight.',
  copyEight: 'Remember eight. I copy all five letters. Then I hide the word and spell it again. E, I, G, H, T.',
  'word-six': 'Six seeds. S, I, X. Six. Choose the number that matches.',
  'word-seven': 'Seven seeds. S, E, V, E, N. Seven. Choose the number that matches.',
  'word-eight': 'Eight seeds. E, I, G, H, T. Eight. Choose the number that matches.',
  'word-nine': 'Nine seeds. N, I, N, E. Nine. Choose the number that matches.',
  'word-ten': 'Ten seeds. T, E, N. Ten. Choose the number that matches.',
  'word-number': 'Read the word. Choose the number that matches.',
  'word-say-six': 'Six. Write the word six.',
  'word-say-seven': 'Seven. Write the word seven.',
  'word-say-nine': 'Nine. Write the word nine.',
  partReview: 'What goes with 4 to make 9?',
  nameReview: 'Which number matches eight?',
};

export const partsWordsNarration = Object.fromEntries(Object.entries(lines).map(([id, text]) => [text, {
  cedar: `g1-m02-early-pw-${id}.m4a`, marin: `g1-m02-early-pw-marin-${id}.m4a`,
}]));

function teach(key, left) {
  const spoken = lines[key];
  const end = spoken.indexOf('.');
  return { scene: { key, total: 8, left, kind: 'block' }, spoken,
    title: spoken.slice(0, end), text: spoken.slice(end+2) };
}

const all = (total, left, kind = 'block', line = 'exploreParts') => ({ mode: 'all', total, left, kind, line });
const hide = (total, left, line, options, kind = 'block') => ({ mode: 'hidden', total, left, kind, line, options });
const empty = (kind, left, line) => ({ mode: 'empty', total: 10, left, kind, line });
export const parts = {
  id: 'M02-L084', type: 'number-parts', title: 'Parts of 6–10', short: 'Parts of 6–10',
  art: ['🟦','🍎'], intro: lines.split8, model: lines.move8, narration: lines.split8, speech: lines,
  teaching: [teach('split8',5), teach('move8',4), teach('swap8',3), teach('empty8',8), teach('hide8',5)],
  guided: [
    { mode: 'predict', total: 8, left: 5, kind: 'block', line: 'predict8' },
    all(6,6), all(8,8), all(9,9), all(10,10),
    hide(6,4,'hidden6',[4,2,3]), empty('block',9,'zero10'),
  ],
  check: [all(7,7,'apple','makeSeven'), hide(9,6,'hidden9',[2,6,3]), empty('block',5,'zero10')],
  retry: [all(7,0,'block','retrySeven'), hide(8,2,'missing8',[6,2,5],'apple'), empty('apple',3,'zeroFruit')],
};

const cards = ['six','seven','eight','nine','ten'].map((word,i) => ({ word, n: i + 6, icon: 'seed' }));
const checks = [
  ...cards.map(card => ({ ...card, skill: 'read' })),
  ...cards.map(card => ({ ...card, skill: 'number' })),
  ...[cards[0], cards[1], cards[3]].map(card => ({ ...card, skill: 'spell' })),
];
export const seedWords = {
  id: 'M02-L085', type: 'first-words', title: 'Words for 6–10', short: 'Words for 6–10',
  art: ['🌱','✏️'], intro: lines.labelSeeds, model: lines.copyEight, narration: lines.labelSeeds,
  speech: { ...firstSpeech, ...lines }, cards, seedTray: true,
  teaching: [teach('labelSeeds'), teach('copyEight')],
  guided: cards, check: checks, retry: checks.map(card => ({ ...card, retry: true, icon: '🌱' })),
};
