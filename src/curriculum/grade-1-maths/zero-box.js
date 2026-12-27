export const zero={
  id:'M06-L051', title:'Zero Keeps It Still', short:'Zero Keeps It Still', type:'within-20', art:['🟣','🧺','0️⃣'],
  intro:'Watch the plums on the tray. What happens when we take away zero?',
  model:'Take no plums from nine. Nine stay. Take all nine. Zero stay.',
  teaching:[
    {scene:'plums',title:'Nine plums for a picnic',text:'Count the plums on the tray. There are 9. Nobody takes a plum. How many are still here?'},
    {scene:'none',title:'Take away zero',text:'Zero means none. No plums moved. All 9 are still here. Nine minus zero is nine.'},
    {scene:'all',title:'Now take away all 9',text:'Put all 9 plums in the picnic basket. The tray is empty. Nine minus nine is zero.'},
    {scene:'add',title:'What if we add zero?',text:'Now we have 16 plums. One full tray holds 10. The next has 6. Add no plums. We still have 16.'},
    {scene:'stay',title:'What if we take away zero?',text:'Look at the same 16 plums. Take away none. We still have 16. The zero tells us how many to move.'},
    {scene:'empty',title:'When is the answer zero?',text:'Take away all 16. Now both trays are empty. Taking away all the plums leaves zero.'},
    {scene:'double',title:'Add a full tray',text:'Start with 10 plums. Add a full tray of 10 more. Two full trays hold 20 plums.'},
    {scene:'ones',title:'Add one at a time',text:'Start with 11. Add 3 more plums. Count on. Twelve, thirteen, fourteen. Now we have 14.'},
    {scene:'remove',title:'Take away 12',text:'Start with 18. Take away a full tray of 10. That leaves 8. Take away 2 more. Now 6 are left.'},
  ],
  guided:[[9,0,'−'],[9,9,'−'],[16,0,'+'],[8,10,'+'],[11,6,'+'],[20,10,'−'],[18,12,'−']],
  check:[[17,0,'+'],[17,0,'−'],[17,17,'−'],[12,0,'+'],[10,10,'+'],[19,13,'−']],
  retry:[[14,0,'+'],[14,0,'−'],[14,14,'−'],[13,0,'+'],[9,10,'+'],[18,11,'−']],
};

export const box={
  id:'M06-L052', title:'The Box on Either Side', short:'The Box on Either Side', type:'equation-workshop', art:['🐦','🪺','🔎'],
  intro:'A box hides one number. Look at the birds to find it.',
  model:'Some birds were here. Two flew away. Five stayed. Put the two back to find the start. Seven!',
  teaching:[
    {scene:'birds',title:'How many were here at first?',text:'Some birds sat on a branch. Two flew away. Five stayed. The box hides the number we started with.'},
    {scene:'back',title:'Bring the birds back',text:'Put the 2 birds back with the 5. Five plus two makes seven. There were 7 birds at first.'},
    {scene:'prove',title:'Check the start',text:'Try 7 in the box. Take 2 birds away. Five stay, just as the story says. Seven fits!'},
    {scene:'join',title:'How many birds came?',text:'We had 5 birds. Now we have 7. Count on from 5. Six, seven. Two birds came. Take those 2 away to get back to 5.'},
    {scene:'gone',title:'How many flew away?',text:'We had 7 birds. Now 5 stay. Two flew away. To check, bring them back. Five plus two makes seven.'},
    {scene:'flip',title:'The answer can come first',text:'The equals sign means both sides have the same value. Here 7 birds stayed and 9 flew away. What number goes in the box?'},
    {scene:'rebuild',title:'Put both groups together',text:'Seven is how many stayed. We need the start. Bring back the 9 birds. Seven plus nine makes sixteen.'},
    {scene:'test',title:'Try 16 in the box',text:'Start with 16 birds. Take away 9. Seven stay. Both sides equal 7, so 16 fits.'},
  ],
  guided:[['add',8,1],['gone',8,4],['start',8,3],['flip',16,9]],
  check:[['add',6,5],['gone',12,4],['start',12,3],['flip',11,3]],
  retry:[['add',4,5],['gone',9,5],['start',9,4],['flip',9,5]],
};
