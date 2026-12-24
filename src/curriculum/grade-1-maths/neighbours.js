const move = (start,change) => ({start, change});
const beside = n => [move(n,-1),move(n,1)];
const take = n => [-1,-10,-20].map(change=>move(n,change));

export const neighbours = {
  id:'M04-L013', type:'number-neighbour', title:'Neighbour Numbers', short:'One more or less', art:['🏡','🏠','🏡'],
  intro:'Find the house one step before or one step after a number.',
  model:'One more means take one step to the right. One less means take one step to the left.',
  teaching:[
    {scene:'more',title:'One more than 24',text:'Start at house 24. Add one stick. Move one house to the right. Now you have 25 sticks.'},
    {scene:'less',title:'One less than 24',text:'Start back at 24. Take away one stick. Move one house to the left. Now you have 23 sticks.'},
    {scene:'contrast',title:'A stick or a bundle?',text:'One stick takes us from 24 to 25. A whole bundle adds 10 sticks and takes us to 34. Only 25 is right next door.'},
    {scene:'undo',title:'Go back to 24',text:'Take one stick from 25. You have 24 again. Take one bundle from 34. You have 24 again too.'},
    {scene:'cross',title:'One more than 39',text:'Add one stick to 39. Tie the ten loose sticks together. Four bundles make 40.'},
    {scene:'open',title:'One less than 40',text:'Untie one of the four bundles. Take away one loose stick. Three bundles and nine sticks make 39.'},
  ],
  guided:[move(24,1),move(24,-1),move(39,1),move(40,-1)],
  check:[...beside(30),...beside(69),move(100,-1)],
  retry:[move(50,-1),move(60,1),move(79,-1),move(59,1),move(90,-1)],
};

export const bundleMoves = {
  id:'M04-L088', type:'bundle-moves', title:'One stick or one bundle?', short:'One stick or one bundle?', art:['🟣','10','20'],
  intro:'Start at 24. One more stick makes 25.', model:'One more bundle makes 34. Two more bundles make 44.',
  teaching:[
    {scene:'across',title:'One more stick',text:'Each row has ten numbers. Start at 24. Add one stick. Move one space to the right to reach 25.'},
    {scene:'down',title:'One more bundle',text:'Start at 24 again. A bundle holds 10 sticks. Add one bundle. Move down one row to 34. The four loose sticks stay the same.'},
    {scene:'twice',title:'Two more bundles',text:'Start at 24 again. Two bundles hold 20 sticks. Move down two rows. First 34, then 44.'},
    {scene:'left',title:'Take away one stick',text:'Start at 44. Take away one stick. Move one space to the left. That makes 43.'},
    {scene:'up',title:'Take away one bundle',text:'Start at 44 again. Take away 10 sticks. Move up one row. Now you have 34.'},
    {scene:'back',title:'Take away two bundles',text:'Start at 44 again. Take away 20 sticks. Move up two rows. First 34, then 24.'},
  ],
  guided:[move(26,1),move(26,10),move(26,20),...take(45)],
  check:[...take(37),move(32,10),move(32,1),move(32,20)],
  retry:[...take(48),move(23,10),move(23,1),move(23,20)],
};
