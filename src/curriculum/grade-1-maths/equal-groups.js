const compare = (item, counts) => ({ kind: 'compare', item, counts });
const move = (item, counts) => ({ kind: 'move', item, counts });
const double = (item, n) => ({ kind: 'double', item, counts: [n, 0] });
const explain = n => ({ kind: 'explain', item: 'plum', counts: [n - 1, n + 1] });

export const matchGroups = {
  id: 'M07-L096', type: 'match-groups', title: 'Do They Match?', short: 'Do They Match?', art: ['🍇','🪺','🥚'],
  intro: 'Let’s give each plate the same number of grapes.',
  model: 'Each plate has two grapes. The groups are equal.',
  teaching: [
    { scene: 'extra', title: 'Count the grapes', text: 'I count 2, 2 and 3. The last plate has one extra grape. Watch me take it away.' },
    { scene: 'same', title: 'Now they match!', text: 'Each plate has 2 grapes. We call these equal groups. What if I spread the grapes apart?' },
    { scene: 'spread', title: 'Still 2 on each plate', text: 'I moved the grapes apart. I did not add any. The groups are still equal.' },
    { scene: 'before', title: 'Help the birds', text: 'One nest has 1 egg. The other has 3. I’ll move one egg from the full nest to the other nest.' },
    { scene: 'after', title: 'Two eggs in each nest', text: 'Now each nest has 2 eggs. We moved one egg. We still have 4 eggs in all.' },
  ],
  guided: [compare('grape', [2,2,2]), { kind: 'fill', item: 'egg', counts: [2,1,2], goal: 3 }, move('egg', [3,2,4])],
  check: [compare('plum', [3,2,3]), move('grape', [2,4,3])],
  retry: [compare('egg', [3,3,3]), move('egg', [4,2])],
};

export const doubleTrouble = {
  id: 'M07-L030', type: 'build-double', title: 'Double Trouble', short: 'Double Trouble', art: ['🟣','🐞','🟣'],
  intro: 'Make two groups that match. Count both groups to find the double.',
  model: 'Three plums and three more make six. Double three is six.',
  teaching: [
    { scene: 'first', title: 'Start with 3 plums', text: 'To double 3, I need two groups of 3. I’ll put 3 more plums on the empty plate.' },
    { scene: 'six', title: 'Double 3 is 6', text: 'Both plates have 3 plums. I count them all. Three plus three makes six.' },
    { scene: 'uneven', title: 'What if I move one?', text: 'Now there are 2 plums and 4 plums. There are still 6 in all. This picture does not show double 3. The plates do not match.' },
    { scene: 'fixed', title: 'Make the plates match', text: 'I move one plum back. Now I have 3 and 3 again. This shows double 3.' },
    { scene: 'wings', title: 'Look at the ladybird', text: 'One wing has 2 spots. I copy them on the other wing. Two and two make four. Double 2 is 4.' },
  ],
  guided: [explain(3), double('spot', 4)],
  check: [double('spot', 5), explain(5)],
  retry: [double('spot', 2), explain(4)],
};
