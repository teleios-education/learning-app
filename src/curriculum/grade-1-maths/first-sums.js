const join = (first,second,scene='animals',draw=false) => ({first,second,scene,draw});
const more = (first,second,scene='apples') => ({first,second,scene});

export const parade = {
  id:'M05-L018', title:'Join the Animal Parade', short:'Join the Animal Parade', type:'add-parade', art:['🐥','🐸','🎉'],
  intro:'Two groups of animals are waiting. Bring them together to start the parade!',
  model:'Join one chick and two frogs. Count every animal once. One plus two equals three. Two chicks and two frogs make four.',
  teaching:[
    {scene:'parts',title:'Two groups of beads',text:'Here are 3 red beads and 2 blue beads. Each group is a part. How many beads will we have if we put both parts together?'},
    {scene:'whole',title:'Count them together',text:'Count each bead once. One, two, three, four, five. There are 5 beads altogether. All 5 beads make the whole.'},
    {scene:'dots',title:'Draw the two parts',text:'Draw one dot for each bead. Draw 3 red dots and 2 blue dots. The dots show the same 5 beads.'},
    {scene:'sum',title:'Write it with numbers',text:'The plus sign means add. The equals sign means both sides show the same amount. Say it with me. Three plus two equals five.'},
    {scene:'animals',title:'Join the parade',text:'One chick and 2 frogs are waiting. Bring both groups to the path. Count all the animals. One plus two makes three.'},
    {scene:'both',title:'Count both groups',text:'There are 2 chicks and 2 frogs. If we count only the chicks, we miss the frogs. Count all four animals. Two plus two makes four.'},
  ],
  guided:[join(1,2),join(2,2),join(3,2,'animals',true)],
  check:[join(3,1),join(4,3,'shells',true)],
  retry:[join(1,1),join(2,6,'buttons',true)],
};

export const snackShop = {
  id:'M05-L019', title:'Snack Shop Plus', short:'Snack Shop Plus', type:'add-snack', art:['🍎','🍽️','🛍️'],
  intro:'Add apples to the plate to fill a snack order.',
  model:'If the plate already has four apples, say four. When one more goes on, say five. Add another and say six.',
  teaching:[
    {scene:'waiting',title:'Two groups are here',text:'At the parade, 3 chicks and 2 frogs are already here. In three plus two, the 2 tells us how many frogs there are.'},
    {scene:'arrive',title:'Now the group grows',text:'Three birds sit on a branch. Two more fly in. Here the 2 tells us how many birds just arrived. Three plus two still makes five.'},
    {scene:'birds',title:'Count on from four',text:'Four birds are here. Two more fly in. Start at 4. Say 5 for the first new bird and 6 for the next. Now there are 6 birds.'},
    {scene:'order',title:'Fill a snack order',text:'There are 3 apples on the plate. Add 1 more apple. Start at 3 and say 4. We added just 1 apple. Now there are 4.'},
    {scene:'none',title:'What if no one gets on?',text:'Four riders are on a bus. No one gets on. We add zero. There are still 4 riders.'},
    {scene:'bus',title:'Who got on?',text:'Three riders are on the bus. Two more get on. The 2 new riders have yellow seats. Five is everyone on the bus, not just the new riders.'},
  ],
  guided:[more(3,1),more(4,2),more(3,2,'riders')],
  check:[more(2,2,'pears'),more(5,1),more(5,3,'riders'),more(7,0)],
  retry:[more(3,2,'pears'),more(6,1),more(7,2,'riders'),more(5,0)],
};
