const count = (item, groups, size) => ({ item, groups, size });
const tray = (groups, size, mode = 'draw') => ({ item: 'muffin', groups, size, mode });

export const countGroups = {
  id: 'M07-L097', title: 'Count the Groups', short: 'Count the Groups', type: 'count-groups',
  art: ['👟','✋','🪵'],
  intro: 'How many shoes are there in 3 pairs?',
  model: 'Each pair has 2 shoes. Count 2, 4, 6. Three pairs make 6 shoes.',
  teaching: [
    { scene: 'pairs', title: 'A pair means two', text: 'Here are 3 pairs of shoes. Each pair has 2 shoes. I count 2, 4, 6. There are 6 shoes in all.' },
    { scene: 'jumps', title: 'One jump for each pair', text: 'Start at 0. Jump 2 for each pair. Two plus two plus two makes six. Finding the total of equal groups is called multiplication.' },
    { scene: 'plates1', title: 'What does × mean?', text: 'I put 1 button on each of 2 plates. That makes 2 buttons. The sign × means “times”. Two times one equals two.' },
    { scene: 'plates2', title: 'One more on each plate', text: 'Now I have 2 buttons on each plate. I count 2, 4. Two times two equals four. What if I add one more to each plate?' },
    { scene: 'plates3', title: 'Two groups of three', text: 'I still have 2 plates. Now each plate has 3 buttons. Three plus three makes six. Two times three equals six.' },
    { scene: 'hands', title: 'Count in fives', text: 'I count 5 fingers on each hand. Two hands give me 5 plus 5. That makes 10 fingers.' },
    { scene: 'sticks', title: 'Count in tens', text: 'Each bundle has 10 sticks. I count 10, 20. Two bundles make 20 sticks.' },
    { scene: 'oneBag', title: 'One bag of buttons', text: 'I put 7 buttons in one bag. What if I put each button in a bag of its own?' },
    { scene: 'manyBags', title: 'One button in each bag', text: 'Now I have 7 bags with 1 button in each. I still have 7 buttons. I only moved them.' },
  ],
  guided: [count('shoe',4,2), count('finger',3,5), count('stick',2,10), count('button',10,1)],
  check: [count('sock',4,2), count('star',2,5), count('pencil',2,10), count('button',9,1)],
  retry: [count('wheel',3,2), count('star',4,5), count('stick',1,10), count('button',6,1)],
};

export const muffins = {
  id: 'M07-L054', title: 'Rows of Muffins', short: 'Rows of Muffins', type: 'muffin-rows',
  art: ['🧁','🧑‍🍳','🥣'],
  intro: 'A row goes across the tray. Count one row at a time.',
  model: 'There are 3 rows of 4 muffins. Four plus four plus four makes 12.',
  teaching: [
    { scene: 'row', title: 'Follow the first row', text: 'A row goes across the tray. I count 4 muffins in the top row. There are 4 in each row.' },
    { scene: 'tray', title: 'Count all 3 rows', text: 'I count 4, 8, 12. There are 3 rows of 4. Three times four equals twelve.' },
    { scene: 'turn', title: 'Turn the tray', text: 'Now I see 4 rows of 3. I count 3, 6, 9, 12. Four times three is still twelve.' },
    { scene: 'dots', title: 'Draw a dot for each muffin', text: 'I draw 4 rows with 3 dots in each. I can count the dots instead of the muffins.' },
    { scene: 'fives', title: 'Turn 2 rows of 5', text: 'Here are 5 rows of 2. That is the same as 2 rows of 5. Both ways give me 10 muffins.' },
    { scene: 'tens', title: 'Turn 2 rows of 10', text: 'Now I have 10 rows of 2. I count in twos all the way to 20. Two rows of 10 also make 20.' },
  ],
  guided: [tray(2,5,'fill'), tray(3,4,'turn')],
  check: [tray(4,2)],
  retry: [tray(3,3)],
};
