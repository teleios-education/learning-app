const story = (groups, size, item, kind = 'build') => ({ groups, size, item, kind });
const tell = (groups, size) => story(groups, size, null, 'tell');
const share = (total, guests, item, start) => ({ total, guests, item, start });

export const groupStories = {
  id: 'M07-L098', title: 'Tell a Story in Groups', short: 'Tell a Story in Groups',
  type: 'group-stories', art: ['🧺','🍊','🌷'],
  intro: 'Each bowl holds 2 oranges. How many oranges are in 3 bowls?',
  model: 'Count 2, 4, 6. There are 6 oranges in all.',
  teaching: [
    { scene:'bowls', title:'Count the bowls', text:'There are 3 bowls. Each bowl holds 2 oranges. How many oranges are there in all?' },
    { scene:'dots', title:'Draw the story', text:'I draw a circle for each bowl. I put 2 dots in each circle. I count 2, 4, 6. There are 6 oranges.' },
    { scene:'sum', title:'What does the 3 count?', text:'The 3 counts bowls. We want oranges. Adding 3 and 2 gives 5. That misses an orange! Add 2 for each bowl instead.' },
    { scene:'times', title:'Three groups of two', text:'I have 3 bowls with 2 oranges in each. Three times two equals six.' },
    { scene:'single', title:'Just one bowl', text:'I keep one bowl. It holds 2 oranges. One times two equals two.' },
    { scene:'make', title:'Make a story for 2 + 2', text:'I see two 2s. I choose 2 pots. I put 2 flowers in each pot. My story has 4 flowers in all.' },
  ],
  guided: [story(4,3,'flower'), tell(2,3), story(3,5,'orange','swap')],
  check: [story(3,5,'crayon','read'), tell(3,4)],
  retry: [story(2,5,'bow','read'), tell(4,2)],
};

export const fairPicnic = {
  id: 'M07-L031', title: 'Fair Share Picnic', short: 'Fair Share Picnic',
  type: 'fair-picnic', art: ['🧺','🍐','🧸'],
  intro: 'Share 6 crackers equally among 3 friends.',
  model: 'Give each friend one cracker. Go round again. Each friend gets 2 crackers.',
  teaching: [
    { scene:'start', title:'A picnic for 3', text:'We have 6 crackers. A fair share means everyone gets the same number. I give each friend one cracker.' },
    { scene:'once', title:'One round', text:'Each friend has 1 cracker. I have 3 left. I can give everyone one more.' },
    { scene:'twice', title:'Two crackers each', text:'Now everyone has 2 crackers. None are left. Sharing equally is one way to divide.' },
    { scene:'unfair', title:'Is this fair?', text:'We used all 6 crackers. But one friend has 1 and another has 3. I move one cracker from the fullest plate to the plate with just 1.' },
    { scene:'fixed', title:'Check one plate', text:'Now every plate has 2. To find how many each friend gets, count just one plate. Six divided by three equals two.' },
    { scene:'divide', title:'What if there are 2 friends?', text:'I share the same 6 crackers between 2 friends. Each gets 3 crackers. Six divided by two equals three. The 3 tells me how many each friend gets.' },
  ],
  guided: [share(6,3,'cracker',[1,2,3]), share(8,2,'pear'), share(10,5,'counter')],
  check: [share(8,4,'pear',[2,3,2,1]), share(12,3,'orange')],
  retry: [share(9,3,'berry',[4,2,3]), share(15,5,'orange')],
};
