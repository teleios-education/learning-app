export const speech = {
  'pair-more': 'More and fewer. Three dolls have two cups. I give each doll one cup until the cups run out. One doll has no cup. There are more dolls and fewer cups.',
  'pair-same': 'Equal means the same number. I add one cup. Now each doll has a cup. Three dolls and three cups. The groups are equal.',
  'pair-extra': 'One cup left over. Now there are four cups for three dolls. There are more cups. I can take one cup away to make the groups equal again.',
  'pair-cups': 'Give each doll one cup. Tap a cup or drag it to a doll. Stop when you run out of dolls or cups.',
  'pair-spoons': 'Put one spoon with each bowl. Tap a spoon or drag it to a bowl. Make as many pairs as you can.',
  'pair-hats': 'Give each doll one hat. Tap a hat or drag it to a doll. Make as many pairs as you can.',
  'pair-more-q': 'Which group has more? Look for something without a partner. If everything has a partner, choose Equal.',
  'pair-fewer-q': 'Which group has fewer? Choose the group that runs out first. If everything has a partner, choose Equal.',
  'pair-fix': 'Make the groups equal. Add one or take one away. Then tap Check.',
  'word-intro': 'Numbers have names. Here are two shoes. This is the number 2. This word says two. Watch the letters. T, W, O. Two.',
  'word-how': 'Build the word. I put the letters in order. Then I copy the word, cover it and write it again.',
  'word-one': 'One sun. This is one. O, N, E. One. Choose the number that matches.',
  'word-two': 'Two shoes. This is two. T, W, O. Two. Choose the number that matches.',
  'word-three': 'Three apples. This is three. T, H, R, E, E. Three. Choose the number that matches.',
  'word-four': 'Four stars. This is four. F, O, U, R. Four. Choose the number that matches.',
  'word-five': 'Five fish. This is five. F, I, V, E. Five. Choose the number that matches.',
  'word-build': 'Build the word you see. Tap or drag the letters into the boxes in order.',
  'word-copy': 'Copy the word. Write it on paper or type it in the box.',
  'word-cover': 'Write the word from memory. Use the letters below or type the word. Then tap Check.',
  'word-match': 'Which word matches this number? Choose the word below.',
  'word-listen': 'Tap Listen. Write the word you hear. Use the letters below or type the word. Then tap Check.',
  'word-say-three': 'Three. Write the word three.',
  'word-say-five': 'Five. Write the word five.',
  'word-rebuild': 'Try the word again. Say each letter as you put it in its box.',
  'review-cups': 'There are four cups and three lids. How many cups have no lid?',
  'review-four': 'Which word matches 4?',
};

function example(scene) {
  const spoken = speech[scene];
  const end = spoken.indexOf('.');
  return { scene, title: spoken.slice(0, end), text: spoken.slice(end + 2), spoken };
}

const sets = {
  cups: ['🪆', 'Dolls', '🥤', 'Cups', 'cup'],
  hats: ['🪆', 'Dolls', '🧢', 'Hats', 'hat'],
  spoons: ['🥣', 'Bowls', '🥄', 'Spoons', 'spoon'],
};
function pairs(kind, places, items, question = 'more') {
  const [place, group, item, name, single] = sets[kind];
  return { places, items, place, group, item, name, single, question, instruction: speech['pair-' + kind] };
}

export const comparePairs = {
  id: 'M01-L081', type: 'compare-pairs', short: 'Which group has more?', title: 'Pair and compare',
  art: ['🪆', '🥤'], intro: 'Set the table for the dolls.', model: 'Match each doll with one cup.',
  narration: speech['pair-more'], speech,
  teaching: ['pair-more', 'pair-same', 'pair-extra'].map(example),
  examples: [2, 3, 4].map(n => pairs('cups', 3, n)),
  guided: [pairs('cups', 3, 2), pairs('cups', 3, 3), pairs('cups', 3, 4, 'fewer')],
  check: [pairs('spoons', 5, 4), pairs('hats', 4, 3, 'fewer'), pairs('spoons', 2, 2)],
  retry: [pairs('hats', 4, 3), pairs('cups', 3, 2, 'fewer'), pairs('hats', 4, 4)],
};

const cards = ['one', 'two', 'three', 'four', 'five'].map((word, i) => ({
  word, n: i + 1, icon: ['☀️', '👟', '🍎', '⭐', '🐟'][i],
}));
const reading = cards.map(card => ({ ...card, skill: 'read' }));
const spelling = [cards[2], cards[4]].map(card => ({ ...card, skill: 'spell' }));
export const firstWords = {
  id: 'M01-L082', type: 'first-words', title: 'Number words 1–5', short: 'Number words 1–5',
  art: ['👟', '✏️'], intro: 'Learn the names of the numbers.', model: 'Two shoes match 2 and the word two.',
  narration: speech['word-intro'], speech, cards,
  teaching: ['word-intro', 'word-how'].map(example),
  guided: cards,
  check: [...reading, ...spelling],
  retry: [...reading, ...spelling].map(card => ({ ...card, retry: true })),
};
