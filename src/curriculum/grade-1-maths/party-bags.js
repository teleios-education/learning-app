const pack = (total,size,item,kind='pack') => ({total,size,item,kind});
const pair = (total,size,item) => [pack(total,size,item,'share'),pack(total,size,item,'bags')];

export const partyBags = {
  id:'M07-L055', title:'Pack the Party Bags', short:'Pack the Party Bags',
  type:'party-bags', art:['🎁','⭐','🐚'],
  intro:'I have 8 stickers. I put 2 in each bag.',
  model:'I count 4 full bags. No stickers are left.',
  teaching:[
    {scene:'first',title:'A bag for the party',text:'I have 8 star stickers. I put 2 in the first bag. It is full. I have 6 stickers left.'},
    {scene:'pairs',title:'Count the bags',text:'I keep putting 2 stickers in each new bag. I count 4 bags. Making equal groups is one way to divide.'},
    {scene:'dots',title:'Draw a ring',text:'Each dot stands for a sticker. I draw a ring around every 2 dots. Each ring shows one bag.'},
    {scene:'fix',title:'Did I pack them all?',text:'I see 3 full bags. I still have 2 stickers left. I need one more bag. That makes 4 bags.'},
    {scene:'shells',title:'What does the 3 count?',text:'I have 6 shells. I put 2 in each bag. Six divided by two equals three. This time the 3 counts full bags.'},
  ],
  guided:[pack(8,2,'sticker','ring'),pack(8,4,'sticker','predict'),pack(12,4,'roll')],
  check:[pack(15,5,'shell')],
  retry:[pack(9,3,'block')],
};

export const divisionStories = {
  id:'M07-L099',title:'How Many Each? How Many Bags?',short:'How Many Each? How Many Bags?',
  type:'division-stories',art:['🧒','🍪','🎁'],
  intro:'I share 12 biscuits equally among 3 children.',
  model:'Each child gets 4 biscuits. If I pack 3 biscuits in each bag, I fill 4 bags.',
  teaching:[
    {scene:'children',title:'How many each?',text:'I share 12 biscuits equally among 3 children. I count the biscuits for one child. Each child gets 4 biscuits.'},
    {scene:'bags',title:'How many bags?',text:'Now I pack the same 12 biscuits. I put 3 in each bag. I count the bags. I fill 4 bags.'},
    {scene:'both',title:'What does 4 mean?',text:'Look at the 3 children. The 4 tells us how many biscuits one child gets. Now look at the bags. The 4 counts full bags.'},
    {scene:'mistake',title:'Check the story',text:'Did I put 4 biscuits in each bag? Look inside one bag. It holds 3 biscuits. I filled 4 bags.'},
    {scene:'five',title:'Share 10 beads',text:'I share 10 beads among 5 children. Each gets 2 beads. Ten divided by five equals two.'},
    {scene:'all',title:'Now try 10 children',text:'Each child gets just 1 bead. Ten divided by ten equals one.'},
    {scene:'one',title:'What if there is just 1 child?',text:'One child gets all 10 beads. Ten divided by one equals ten. If I pack one bead in each bag, I fill 10 bags.'},
  ],
  guided:[...pair(10,2,'bead'),...pair(8,1,'shell'),...pair(8,8,'shell')],
  check:[...pair(15,3,'apple'),...pair(10,1,'bead').reverse(),...pair(10,10,'bead')],
  retry:[...pair(8,4,'shell'),...pair(6,1,'button').reverse(),...pair(6,6,'button')],
};
