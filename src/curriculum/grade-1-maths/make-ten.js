export const makeTen = {
  id:'M05-L094', title:'Make ten first', short:'Make ten first', type:'make-ten-first', art:['🥚','🐔','🧺'],
  intro:'Pack eggs into a box with 10 spaces. Keep the extra eggs beside the box.',
  model:'Seven eggs need three more to make ten. Take three from five. Two are left. Ten and two make twelve.',
  teaching:[
    {scene:'pack',title:'A box for 10 eggs',text:'There are 7 eggs in the box and 5 more in the basket. Look at the empty spaces. How many eggs will fit?'},
    {scene:'fill',title:'Fill just the gaps',text:'Count the gaps. One, two, three. Move 3 eggs from the basket to the box. The green spaces show where they went.'},
    {scene:'split',title:'Where did the 5 eggs go?',text:'We moved 3 eggs. There are 2 left in the basket. Three and two make 5. We still have all the eggs.'},
    {scene:'dots',title:'Draw the two parts',text:'Draw a dot for each egg. There are 10 dots in the full box. Draw 2 more dots beside it for the 2 eggs left over.'},
    {scene:'total',title:'Ten and two more',text:'Start at 10. Count the 2 extra eggs. Eleven, twelve. Seven plus five equals twelve.'},
  ],
  guided:[[6,5],[8,5]],
  check:[[8,6],[7,6]],
  retry:[[9,5],[6,7]],
};

export const treasure = {
  id:'M05-L022', title:'Two-Group Treasure', short:'Two-Group Treasure', type:'add-treasure', art:['💎','💰','✨'],
  intro:'Put two bags of gems together. Each tray holds 10 gems.',
  model:'Eight needs two more to make ten. Take two from seven. Five are left. Ten and five make fifteen.',
  teaching:[
    {scene:'bags',title:'Two bags of gems',text:'We found 8 gems in one bag and 7 in another. Put the first 8 in a tray. It holds 10. How many spaces are empty?'},
    {scene:'cross',title:'Move just enough',text:'There are 2 empty spaces. Move 2 gems from the bag to fill them. We have 10 in the tray and 5 still in the bag.'},
    {scene:'fifteen',title:'Count the treasure',text:'Put the last 5 gems in the next tray. Ten and five make fifteen. Eight plus seven equals fifteen.'},
    {scene:'teen',title:'What if a tray is full?',text:'Here are 12 gems. There are 10 in the first tray and 2 in the next. We find 3 more. Leave the full tray alone.'},
    {scene:'on',title:'Count on from 12',text:'Put the 3 new gems in the second tray. Count on from 12. Thirteen, fourteen, fifteen. We have 15 gems.'},
    {scene:'twenty',title:'Two full trays',text:'We have 14 gems. Add 6 more. The second tray is full too! Ten and ten make twenty.'},
    {scene:'zero',title:'An empty bag',text:'We have 13 gems. The next bag is empty. We add zero. We still have 13 gems.'},
  ],
  guided:[[8,7],[12,3],[14,6],[13,0]],
  check:[[9,4],[11,6],[12,8],[12,0]],
  retry:[[7,6],[13,3],[15,5],[16,0]],
};
