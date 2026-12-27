export const keys={
  id:'M06-L050',title:'Fact Family Keys',short:'Fact Family Keys',type:'fact-keys',art:['🔑','🔒','🔑'],
  intro:'Two groups of beads can unlock four keys.',
  model:'Three and four make seven. Four and three also make seven. Take either part away and the other part stays.',
  teaching:[
    {scene:'beads',title:'Make a necklace',text:'Ada has 3 blue beads and 4 yellow beads. Each colour is one part. How many beads are there in all?'},
    {scene:'add',title:'Join the parts',text:'Count all the beads. There are 7. We call all 7 beads the whole. Three plus four equals seven.'},
    {scene:'swap',title:'Swap the parts',text:'Put the yellow beads first. Four plus three still makes seven. We moved the beads. We did not add any.'},
    {scene:'blue',title:'Take the blue beads away',text:'Start with all 7 beads. Take away the 3 blue beads. Only the 4 yellow beads are left. Seven minus three equals four.'},
    {scene:'yellow',title:'Take the yellow beads away',text:'Start again with all 7. This time take away 4 yellow beads. How many stay? The 3 blue beads! Seven minus four equals three.'},
    {scene:'family',title:'Four keys, three numbers',text:'These four number sentences use the same three numbers. We call them a fact family. When we take away, we start with the whole.'},
    {scene:'twenty',title:'Try a bigger necklace',text:'Eleven blue beads and 9 yellow beads make 20. Both parts fit inside 20. To take away 11, start with 20. Nine are left.'},
  ],
  guided:[[3,4],[6,4],[10,8],[11,9]],
  check:[[5,8]],
  retry:[[7,9]],
};

export const teenParts={
  id:'M06-L095',title:'Parts of teen numbers',short:'Parts of teen numbers',type:'teen-parts',art:['🟡','🃏','🔵'],
  intro:'Split the same beads into two groups in different ways.',
  model:'Sixteen is ten and six. It is also nine and seven. Take seven from sixteen. Nine stay.',
  teaching:[
    {scene:'ten',title:'Start with 16 beads',text:'Put 10 beads on one string. Put the rest on another. Count the beads on the second string. There are 6.'},
    {scene:'move',title:'Move one bead across',text:'Move one bead from the first string to the second. Now there are 9 and 7. We still have 16 in all.'},
    {scene:'empty',title:'Can one string be empty?',text:'Yes! Put all 16 beads on one string. The other has zero. Sixteen plus zero is still sixteen.'},
    {scene:'hide',title:'Find the hidden part',text:'There are 16 beads. You see 9. Count on from 9 to 16. How many more beads do you need?'},
    {scene:'check',title:'Flip the card to check',text:'There were 7 hidden beads. Take the 9 you saw away from all 16. Seven are left. Take away 7 instead and 9 are left.'},
    {scene:'mistake',title:'Make a different pair',text:'Swapping 10 and 6 gives the same two parts. Move a bead to change the parts. Now we have 9 and 7.'},
  ],
  guided:Array.from({length:10},(_,i)=>({whole:11+i,first:[6,0,7,9,8,9,11,12,8,14][i]})),
  check:[{whole:18,choose:true},{whole:20,hidden:13}],
  retry:[{whole:19,choose:true},{whole:17,hidden:8}],
};
