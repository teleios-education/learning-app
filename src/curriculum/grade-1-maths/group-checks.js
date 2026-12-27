const problem = (kind,groups,size,item,box) => ({kind,groups,size,item,box,total:groups*size});
const share = (groups,size,item,box) => problem('each',groups,size,item,box);
const pack = (groups,size,item,box='bag') => problem('groups',groups,size,item,box);
const count = (groups,size,item,box) => problem('all',groups,size,item,box);
const repair = (story,start) => ({...story,start});

export const groupChecks = {
  id:'M07-L100', type:'group-checks', title:'Put the Groups Back Together', short:'Put the Groups Back Together',
  art:['🍒','🧸','🟣'],
  intro:'Four children share 12 cherries. Each child gets 3.',
  model:'Count the cherries together. 3, 6, 9, 12. All 12 are here.',
  teaching:[
    {scene:'cherries',title:'Did everyone get a fair share?',text:'I share 12 cherries among 4 children. Each gets 3. I count 3, 6, 9, 12. Everyone has the same number. All 12 are here.'},
    {scene:'short',title:'Did I use all 12?',text:'What if I give each child just 2? I count 2, 4, 6, 8. I still have 4 cherries left.'},
    {scene:'fixed',title:'Give out the last 4',text:'I give each child 1 more. Now I have 4 groups of 3. Four times 3 is 12. Multiplying helps me check my sharing.'},
    {scene:'extra',title:'What if I need too many?',text:'I have 6 apples. I want to give 3 apples to each of 3 friends. I would need 9 apples. That is 3 too many.'},
    {scene:'less',title:'Try one less each',text:'I change my plan to 2 apples each. I count 2, 4, 6. Now I have enough for everyone.'},
    {scene:'seeds',title:'Check the bags',text:'I share 40 seeds equally between 5 bags. Each bag holds 8. I count 8, 16, 24, 32, 40. I can also pack 8 at a time and count 5 bags.'},
  ],
  guided:[repair(share(4,3,'cherry','child'),2),repair(pack(3,5,'marble'),2),repair(pack(5,8,'seed'),4)],
  check:[repair(share(4,2,'apple','friend'),3),share(4,8,'seed','bag'),pack(4,8,'seed')],
  retry:[repair(share(3,3,'cake','plate'),2),share(5,6,'bead','bag'),pack(5,6,'bead')],
};

export const storyClues = {
  id:'M07-L101', type:'story-clues', title:'What Do We Need to Find?', short:'What Do We Need to Find?',
  art:['🥭','🧺','❓'],
  intro:'I have 2 baskets with 4 mangoes in each.',
  model:'I want to know how many mangoes there are in all. 4 plus 4 makes 8.',
  teaching:[
    {scene:'all',title:'How many in all?',text:'I see 2 baskets with 4 mangoes in each. I need the total. That means all the mangoes together. 4 plus 4 makes 8 mangoes.'},
    {scene:'each',title:'How many in each basket?',text:'I know I have 8 mangoes and 2 baskets. I share them equally. I look in one basket. It holds 4 mangoes.'},
    {scene:'groups',title:'How many baskets?',text:'I pack 8 mangoes with 4 in each basket. This time I count the baskets. I filled 2 baskets.'},
    {scene:'wrong',title:'What did I count?',text:'I counted 4 mangoes in one basket. Does that mean I filled 4 baskets? No. I can see just 2 baskets.'},
    {scene:'beads',title:'Count all the beads',text:'I have 3 jars of 9 beads. I count 9, 18, 27. I have 27 beads in all.'},
    {scene:'jars',title:'Look inside one jar',text:'I share 27 beads equally among 3 jars. Each jar gets 9 beads. If I pack 9 at a time, I fill 3 jars.'},
  ],
  guided:[share(2,4,'mango','basket'),pack(2,4,'mango','basket'),pack(3,9,'bead','jar'),count(4,7,'bead','jar')],
  check:[count(3,4,'pen','box'),share(5,2,'apple','friend'),pack(6,2,'marble'),count(8,5,'seed','pot'),share(7,5,'bead','jar'),pack(6,4,'roll')],
  retry:[count(2,5,'cake','tray'),share(3,2,'apple','friend'),pack(2,4,'marble'),count(5,7,'seed','pot'),share(6,4,'bead','jar'),pack(5,6,'roll')],
};
