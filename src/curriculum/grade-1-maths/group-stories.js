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
    { scene:'make', title:'Make a story for 2 + 2', text:'I see two 2s. I choose 2 pots. I put 2 flowers in each pot. My story has 4 flowers in all.' },
    { scene:'seven', title:'A bigger basket', text:'I fill 3 baskets with 7 oranges each. I count 7, 14, 21. Three groups of seven make 21.' },
    { scene:'times', title:'Three groups of seven', text:'We can write this with a times sign. Three times seven means 3 groups of 7. We still have 21 oranges.' },
  ],
  guided: [story(4,3,'flower'), tell(2,3), story(3,7,'orange','swap'), story(4,10,'seed')],
  check: [story(3,5,'crayon','read'), tell(3,4), story(5,8,'seed'), tell(3,9)],
  retry: [story(2,5,'bow','read'), tell(4,2), story(4,7,'seed'), tell(3,8)],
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
    { scene:'fixed', title:'Check one plate', text:'Now every plate has 2. To find how many each friend gets, count just one plate.' },
    { scene:'rounds', title:'Share 21 oranges', text:'I give each of 3 friends one orange at a time. After 7 rounds each friend has 7 oranges. None are left.' },
    { scene:'divide', title:'What does divide mean here?', text:'We read this as 21 divided by 3 equals 7. We shared 21 oranges among 3 friends. Each got 7.' },
  ],
  guided: [share(6,3,'cracker',[1,2,3]), share(8,2,'pear'), share(40,5,'counter')],
  check: [share(8,4,'pear',[2,3,2,1]), share(36,4,'orange'), share(40,10,'counter')],
  retry: [share(9,3,'berry',[4,2,3]), share(24,3,'orange'), share(30,10,'counter')],
};
