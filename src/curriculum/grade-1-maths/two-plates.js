export const bondSpeech = {
  'bond-whole': 'Five mangoes. I put two on one plate and three on the other. The two parts make five. Five is the whole.',
  'bond-move': 'Move one mango. I move one from the blue plate to the orange plate. Now I have one and four. I still have five mangoes.',
  'bond-empty': 'An empty plate. I put all five blocks on the blue plate. The orange plate has zero. Five and zero make five.',
  'bond-hide': 'What is hiding? I have four mangoes. I see two. I count on from two to four. Three, four. That is two more. Two mangoes are hiding.',
  'bond-explore': 'Find all the ways to share five mangoes. Tap a mango or drag it to the other plate. Try leaving a plate empty.',
  'bond-two': 'Put both blocks on the orange plate. Tap a block or drag it across. Then tap Check.',
  'bond-three': 'There are three mangoes. You can see one. How many are under the cover? Choose a number.',
  'bond-build': 'Split four blocks into two groups. Tap a block or drag it to the other plate. Tap Save when you are ready.',
  'bond-again': 'Can you make four another way? Move one to the other plate. Then tap Save.',
  'bond-predict': 'How many are under the cover on the orange plate? Choose a number.',
  'bond-bus': 'A bus has five seats. Three children are sitting down. How many seats are empty? Choose a number.',
  'bond-retry': 'Share four mangoes between the plates. Tap or drag a mango. Tap Save when you are ready.',
  'bond-toys': 'There are four toy bears. You can see three. How many are hiding? Choose a number.',
  'bond-review': 'Five seats have 2 children sitting down. How many seats are free?',
};

export const twoPlates = {
  id: 'M01-L083', title: 'Two plates make a whole', short: 'Two plates make a whole',
  type: 'two-plates', art: ['🥭', '🍽️'], speech: bondSpeech,
  intro: 'How can we share five mangoes?', model: 'Two mangoes and three mangoes make five.',
  narration: 'Count all 5 mangoes. Together they make the whole.',
  replayStep: true,
  teaching: [
    { scene:'whole', title:'What is the whole?', text:'Count all the mangoes. All 5 together make the whole.' },
    { scene:'parts', title:'What is a part?', text:'Watch the mangoes move onto two plates. Each group is a part of the whole.',
      spoken:bondSpeech['bond-whole'] },
    { scene:'move', title:'Move one mango', text:'Watch one mango move to the orange plate. Do we still have 5?',
      spoken:bondSpeech['bond-move'] },
    { scene:'hide', title:'How many are hiding?', text:'There are 4 mangoes. You can see 2. How many are under the cover? Pick a number.' },
  ],
  guided: [
    { mode: 'empty', total: 2, left: 1, kind: 'block', line: 'two' },
    { mode: 'hidden', total: 3, left: 1, kind: 'mango', line: 'three' },
    { mode: 'draw', total: 4, left: 0, kind: 'dot', instruction:'Draw 4 marks in all. Put some on each plate. Tap to make a dot.' },
    { mode: 'explore', total: 5, left: 5, kind: 'mango', line: 'explore' },
  ],
  check: [
    { mode: 'split', total: 4, left: 4, kind: 'block', line: 'build' },
    { mode: 'hidden', total: 5, left: 3, kind: 'seat', line: 'bus' },
  ],
  retry: [
    { mode: 'split', total: 4, left: 1, kind: 'mango', line: 'retry' },
    { mode: 'hidden', total: 4, left: 3, kind: 'bear', line: 'toys' },
  ],
};
