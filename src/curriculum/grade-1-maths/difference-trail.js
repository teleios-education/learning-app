const compare=(a,b,scene='stars',questions=['more'])=>({a,b,scene,questions});
export const difference={
  id:'M06-L026', title:'How Many More?', short:'How Many More?', type:'subtract-compare', art:['⭐','⭐','🌟'],
  intro:'Make pairs to see how many more things one group has.',
  model:'Eight cups and five plates make five pairs. Three cups have no plate. There are three more cups and three fewer plates.',
  teaching:[
    {scene:'tea',title:'Set the table',text:'We have 8 cups and 5 plates. Each cup needs one plate. Do we have enough plates?'},
    {scene:'match',title:'Make pairs',text:'Put one cup with one plate. That makes a pair. The green boxes show 5 pairs. Look for cups without a plate.'},
    {scene:'more',title:'How many more cups?',text:'Count just the cups without a plate. One, two, three. There are 3 more cups than plates. We call this gap the difference.'},
    {scene:'fewer',title:'How many fewer plates?',text:'Look at the same pairs. Three cups need plates. We have 3 fewer plates than cups. The difference is still 3.'},
    {scene:'total',title:'How many things altogether?',text:'Now count every cup and every plate. Eight plus five makes 13. The total is 13. The difference is 3.'},
    {scene:'equal',title:'When everyone has a partner',text:'Ada and Tomi each have 4 stars. Every star has a partner. There are no extra stars. The difference is zero.'},
  ],
  guided:[compare(8,5,'tea',['more','fewer','total']),compare(2,5,'stars',['more','total']),compare(3,3)],
  check:[compare(9,7,'pens',['more','total']),compare(4,8,'stars',['fewer']),compare(5,5)],
  retry:[compare(8,6,'winter',['more','total']),compare(3,6,'stars',['fewer']),compare(6,6)],
};

export const trail={
  id:'M06-L027', title:'Take-Away Trail', short:'Take-Away Trail', type:'subtract-trail', art:['🥾','🪨','🌲'],
  intro:'Clear rocks from the trail. Each full frame holds 10 rocks.',
  model:'To take five from thirteen, take three first. Now there are ten. Take two more away. Eight are left.',
  teaching:[
    {scene:'small',title:'Clear the path',text:'There are 6 rocks on the trail. Move 2 to the side. Count the rocks still on the trail. Six minus two makes four.'},
    {scene:'thirteen',title:'What if there are more than 10?',text:'We have 13 rocks. The first box holds 10. The next box has 3 more. We need to move 5 rocks away.'},
    {scene:'reach',title:'First, get to 10',text:'Move the 3 extra rocks to the side. Now the trail has 10 rocks. We have already moved 3 of the 5.'},
    {scene:'split',title:'How many more must we move?',text:'We need to move 5 in all. We moved 3. Count on from 3. Four, five. That is 2 more rocks.'},
    {scene:'eight',title:'Take away the last 2',text:'Take 2 from the full box. Now 8 rocks are left. We moved 3 and then 2. That makes 5 in all.'},
    {scene:'jumps',title:'Show it in two jumps',text:'Start at 13. Jump back 3 to land on 10. Jump back 2 more to land on 8. Thirteen minus five equals eight.'},
    {scene:'stay',title:'Sometimes one jump is enough',text:'Start with 16 rocks. Take away 3 of the 6 extra rocks. There are still 10 and 3 more. That makes 13.'},
  ],
  guided:[[9,3],[13,5],[16,3],[20,10]],
  check:[[9,6],[14,6],[18,4],[19,10]],
  retry:[[8,5],[12,5],[17,3],[20,9]],
};
