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
    {scene:'oranges',title:'Pack 21 oranges',text:'I put 7 oranges in each bag. I count 7, 14, 21. I filled 3 bags. We say 21 divided by 7 equals 3.'},
  ],
  guided:[pack(8,2,'sticker','ring'),pack(8,4,'sticker','predict'),pack(12,4,'roll'),pack(21,7,'orange'),pack(40,8,'shell')],
  check:[pack(15,5,'shell'),pack(36,9,'orange'),pack(40,4,'shell')],
  retry:[pack(9,3,'block'),pack(28,7,'orange'),pack(30,3,'shell')],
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
    {scene:'one',title:'Divide by 1',text:'One child gets all 8 shells. If I put just 1 shell in each bag, I need 8 bags. Eight divided by 1 equals 8.'},
    {scene:'all',title:'Divide by 8',text:'I share 8 shells among 8 children. Each gets 1 shell. If I put all 8 in one bag, I fill 1 bag. Eight divided by 8 equals 1.'},
  ],
  guided:[...pair(10,2,'bead'),...pair(8,1,'shell'),...pair(8,8,'shell')],
  check:[...pair(15,3,'apple'),...pair(10,1,'bead').reverse(),...pair(10,10,'bead')],
  retry:[...pair(8,4,'shell'),...pair(6,1,'button').reverse(),...pair(6,6,'button')],
};
