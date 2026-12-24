const rank = (...teams) => ({teams});
const compare = (left,right,spread=false) => ({pair:[left,right],spread});

export const scores = {
  id:'M04-L045', title:'Which Way Does the Sign Face?', short:'Most, least and signs', type:'team-scores', art:['🪁','🧸','🏆'],
  intro:'Help the toy teams compare their scores.',
  model:'Match each dot in the top row with one below it. The team with extra dots has more points.',
  teaching:[
    {scene:'match',title:'Who has more points?',text:'Match the dots in the two rows. The kites have 6 points. The bears have 4. The kites have 2 extra dots, so they have more points.'},
    {scene:'greater',title:'Six is greater than four',text:'Look at the sign. The wide end faces 6 because 6 is bigger. The tip points to 4. Say it with me. Six is greater than four.'},
    {scene:'less',title:'Four is less than six',text:'Now the bears go first. The wide end still faces 6. The tip points to 4. Read from left to right. Four is less than six.'},
    {scene:'same',title:'Six is equal to six',text:'Both teams have 6 dots. Spread the bears’ dots out. Count again. There are still 6. Two short lines mean the scores are equal.'},
    {scene:'rank',title:'Least, middle and most',text:'Three teams played. The smallest score is 2. That is the least. The biggest score is 7. That is the most. Put 5 in the middle.'},
    {scene:'tens',title:'Compare bigger scores',text:'Look at 24 and 31. Two bundles are less than three bundles. So 24 is less than 31. The wide end faces 31.'},
  ],
  guided:[compare(7,4),compare(4,7),compare(5,5,true),rank(5,2,4),compare(32,23)],
  check:[rank(8,3,6),compare(3,6),compare(8,6),compare(9,9,true),compare(27,34)],
  retry:[rank(4,9,7),compare(5,7),compare(7,5),compare(8,8,true),compare(36,42)],
};

const position = (from,place) => ({from,place});
const stickers = amount => ({amount});
export const race = {
  id:'M04-L090',title:'Who is third?',short:'Who is third?',type:'toy-race',art:['🏁','🦊','🎖️'],
  intro:'The toys are ready for a race. Give out ribbons and stickers.',
  model:'Start at the flag. Count first, second, third. Only the third toy gets a ribbon.',
  teaching:[
    {scene:'left',title:'Start at the flag',text:'The flag is on the left. The bear is first. The rabbit is second. The fox is third. Only the fox gets a ribbon.'},
    {scene:'first',title:'First to fifth',text:'A place tells us where a toy is in the line. Start on the left. Say the first five places. First, second, third, fourth, fifth.'},
    {scene:'last',title:'Sixth to tenth',text:'Keep counting from the left. Sixth, seventh, eighth, ninth, tenth. The last toy is tenth.'},
    {scene:'right',title:'Move the flag',text:'The toys stay still. Now start on the right. The panda is first. The lion is second. The frog is third. This time the frog gets the ribbon.'},
    {scene:'three',title:'Third or three?',text:'Third tells us which toy. One toy gets a ribbon. Three tells us how many toys. Give one sticker each to any three toys.'},
  ],
  guided:[position('left',2),position('left',7),position('right',2),stickers(2)],
  check:[position('right',3),position('left',10),stickers(3)],
  retry:[position('right',5),position('left',9),stickers(4)],
};
