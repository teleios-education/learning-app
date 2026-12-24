const build = (count,start=0) => ({mode:'build',count,start});
const read = (count,...options) => ({mode:'read',count,options});
const compare = (a,b) => ({mode:'compare',options:[a,b]});
const order = (...options) => ({mode:'order',options});
const before = n => ({mode:'before',n});

export const forty = {
  id:'M04-L087', title:'A stop at forty', short:'A stop at forty', type:'stick-street', art:['🏠','🚏','40'],
  intro:'One bundle holds ten sticks.', model:'Two bundles make 20. Add one stick to make 21.',
  teaching:[
    {scene:'start',title:'From 20 to 21',text:'One bundle holds 10 sticks. Two bundles hold 20. Add one loose stick. Now we have 21. Say twenty-one.'},
    {scene:'nine',title:'Make 29',text:'Count the bundles first. Ten, twenty. Count the nine loose sticks too. That makes twenty-nine.'},
    {scene:'ten',title:'One more makes 30',text:'Add one stick to 29. Now we have ten loose sticks. We can tie them together.'},
    {scene:'trade',title:'Still 30',text:'Now we have three bundles. Count them. Ten, twenty, thirty. We can untie a bundle and still have 30 sticks.'},
    {scene:'forty',title:'Count up to 40',text:'Start at 30. Count on to 39. One more stick makes a fourth bundle. Four bundles make forty.'},
    {scene:'read',title:'Read thirty-four',text:'Thirty means three bundles. Four means four loose sticks. Together they make 34. Tap another house number to see its sticks and its name.'},
    {scene:'compare',title:'Which is bigger?',text:'32 has three bundles. 23 has only two. The 3 in 32 stands for 30 sticks. So 32 is bigger.'},
    {scene:'street',title:'Visit the houses in order',text:'Look for the fewest bundles first. 22 comes first. Next are 31 and 35. Both have three bundles, but 31 has fewer loose sticks.'},
    {scene:'back',title:'Just before 30',text:'Count back one step from 30. You land on 29. Write 2 for the two bundles and 9 for the loose sticks.'},
  ],
  guided:[{mode:'trade',start:28},build(23,20),read(31,21,31,13),compare(32,23),order(38,25,33),before(27)],
  check:[build(36),read(26,26,36,29),compare(27,34),order(24,40,34),before(40)],
  retry:[build(28),read(37,27,34,37),compare(38,28),order(37,23,30),before(35)],
};

const hop = (start,end,clue) => ({start,end,clue});
export const hops = {
  id:'M04-L012',title:'Number Path Hops',short:'Hop forwards and back',type:'number-hops',art:['🐇','🌿','🥕'],
  intro:'Help the rabbit hop home. Some trails count up and some count down.',
  model:'Say each number as the rabbit hops. Start at zero, at one, or at another number. After 99 say 100, then 101. Going back, say 101, 100, 99.',
  teaching:[
    {scene:'zero',title:'Hop forwards',text:'Start at 0. Hop one space at a time. Say 1, 2, 3. If you start at 1, your first hop takes you to 2.'},
    {scene:'row',title:'From 29 to 30',text:'Follow the path to 40. One more stick after 29 fills another bundle. Count on from 30. The next row starts at 31.'},
    {scene:'reverse',title:'Turn around',text:'Hop back from 31 to 30. Untie a bundle and take one stick away. Now we have 29.'},
    {scene:'chart',title:'Find 99',text:'Each row holds ten numbers. The last row starts at 91. Follow it to 99. We have nine bundles and nine loose sticks.'},
    {scene:'hundred',title:'One more makes 100',text:'Add one stick to 99. Tie the ten loose sticks together. Ten bundles make one hundred.'},
    {scene:'beyond',title:'Keep hopping',text:'After 100 comes 101. That is one hundred and one more stick. One more hop takes us to 102.'},
    {scene:'home',title:'Back across 100',text:'Start at 102. Take one away each time. Say 101, 100, 99, 98. The numbers get smaller.'},
  ],
  guided:[
    hop(0,3,'Start at zero. Count forwards by one.'),hop(1,4,'Start at one. Say each number as you count forwards.'),
    hop(28,31,'Count forwards by one.'),hop(32,29,'Count backwards by one.'),
    hop(99,102,'Count forwards across 100.'),hop(100,98,'Count backwards across 100.'),
  ],
  check:[
    hop(0,4,'Start at zero. Count forwards by one.'),hop(1,5,'Start at one. Say each number as you count forwards.'),
    hop(72,68,'Count backwards by one.'),hop(98,101,'Start at 98. Count forwards across 100.'),
    hop(101,97,'Start at 101. Count backwards across 100.'),
  ],
  retry:[
    hop(0,5,'Start at zero. Count forwards by one.'),hop(1,6,'Start at one. Say each number as you count forwards.'),
    hop(53,49,'Count backwards by one.'),hop(97,100,'Count forwards across 100.'),hop(102,98,'Count backwards across 100.'),
  ],
};
