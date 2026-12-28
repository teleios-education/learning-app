const route = (kind, lengths, turn = 1) => ({ kind, lengths, turn });
const trip = (lengths, turn) => ['measure','order','home','extra'].map(kind => route(kind,lengths,turn));

export const shorterWay = {
  id:'M09-L103', type:'measure-paths', title:'Which Way Is Shorter?', short:'Which Way Is Shorter?', art:['🐻','🧵','🏡'],
  intro:'Help Bear find the shortest way home.', model:'Follow every bend with string. Pull it straight and count equal steps.',
  teaching:[
    {scene:'shortcut',title:'Can Bear cut across?',text:'Bear must stay on the path. My red string cuts across the grass. It misses a bend. It looks too short!'},
    {scene:'bend',title:'Follow every bend',text:'I start at the green dot. I lay the string along the path to the red dot. I mark both ends. What if I pull it straight?'},
    {scene:'straighten',title:'The string stays the same length',text:'I pull the string straight. I fit 6 equal blocks between the marks. Each block is one toy step. This path takes 6 steps.'},
    {scene:'compare',title:'Which path takes fewer steps?',text:'The straight path takes 5 steps. The sloping path takes 4. The winding path takes 6. Bear takes the sloping path. It is the shortest.'},
    {scene:'order',title:'Put the steps in order',text:'From fewest to most, I have 4, 5, 6. From most to fewest, I have 6, 5, 4. Each sign opens towards the bigger number.'},
    {scene:'extra',title:'How many more steps?',text:'The shortest path takes 4 steps. I count on to 6. Five, six. That is 2 more steps on the longest path.'},
  ],
  guided:trip([5,3,4],1),
  check:trip([6,4,7],-1),
  retry:trip([3,6,5],1),
};

const pair = (kind, left, right, heavy, explore=false) => ({kind, items:[left,right], heavy, explore});
export const heavyLight = {
  id:'M09-L104', type:'compare-pans', title:'Heavy or Light?', short:'Heavy or Light?', art:['⚖️','📦','🥫'],
  intro:'Can a little tin be heavier than a big box?', model:'The heavier side goes down. When the pans are level, both sides weigh the same.',
  teaching:[
    {scene:'lift',title:'Which feels heavier?',text:'I lift a big empty box and a little tin. I think the tin feels heavier. How can I check?'},
    {scene:'empty',title:'Meet the balance',text:'These two trays are called pans. They are at the same height. We say they are level.'},
    {scene:'down',title:'Watch the tin',text:'I put one thing on each pan. The tin goes down. It is heavier. The box goes up. It is lighter even though it is bigger.'},
    {scene:'swap',title:'What if I swap them?',text:'I move the tin to the other side. Its pan still goes down. The tin is still heavier.'},
    {scene:'level',title:'Different toys can weigh the same',text:'I put a ball on one pan and a toy car on the other. The pans stay level. These two toys weigh the same.'},
  ],
  guided:[
    pair('heavier',['🧽','Sponge'],['🧼','Soap'],1,true),
    pair('lighter',['🧼','Soap'],['🧽','Sponge'],0),
    pair('equal',['👜','Bag'],['🎒','Bag'],null,true),
  ],
  check:[
    pair('heavier',['📕','Book'],['🧦','Socks'],0),
    pair('lighter',['🧦','Socks'],['📕','Book'],1),
    pair('equal',['🪀','Yo-yo'],['🧸','Bear'],null),
  ],
  retry:[
    pair('heavier',['📦','Empty box'],['📗','Book'],1),
    pair('lighter',['🥫','Tin'],['🧢','Cap'],0),
    pair('equal',['🎁','Gift'],['📦','Parcel'],null),
  ],
};
