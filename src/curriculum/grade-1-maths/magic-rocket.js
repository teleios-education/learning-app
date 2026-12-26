const hidden=(whole,left,side='right')=>({kind:'hide',whole,left,side});
const pairs=whole=>({kind:'pairs',whole});
export const magic={
  id:'M05-L020', title:'Make the Magic Number', short:'Make the Magic Number', art:['👾','🫐','✨'], type:'add-bond',
  intro:'Share berries between two cups for the little monster.',
  model:'Eight can be five and three. Move one berry to the right. Now we have four and four. We still have eight.',
  teaching:[
    {scene:'eight',title:'Two cups for one monster',text:'Our monster wants 8 berries. Put 5 in the first cup and 3 in the other. Count both cups. Five and three make eight.'},
    {scene:'move',title:'Move one berry',text:'Move one berry from the left cup to the right cup. Now each cup has 4. We still have 8 berries. We only moved one.'},
    {scene:'grow',title:'One more here, one less there',text:'Move one more to the right. The right cup now has 5. The left has 3. The two parts still make 8.'},
    {scene:'empty',title:'An empty cup counts too',text:'Put all 8 in the right cup. The left cup is empty. We write 0 for that part. Zero and eight make eight.'},
    {scene:'hide',title:'How many are hiding?',text:'There are 6 berries. We can see 4. Count on from 4 until you reach 6. Five, six. That took 2 steps, so 2 berries are hiding.'},
    {scene:'show',title:'Lift the cup',text:'There are the 2 berries! Four and two make six. To show 2 hidden berries, tap “Add 1” twice.'},
  ],
  guided:[{kind:'move',whole:8},hidden(6,2,'left'),hidden(7,4)],
  check:[pairs(5),hidden(8,3),pairs(10)],
  retry:[hidden(5,2,'left'),hidden(9,4,'left'),hidden(10,7)],
};

const flight=(a,b,swap=false)=>({a,b,swap});
export const rocket={
  id:'M05-L021', title:'Rocket Sums', short:'Rocket Sums', art:['🚀','⭐','🌙'], type:'add-rocket',
  intro:'Help the rocket count on from the bigger number.',
  model:'Two plus six is the same as six plus two. Start at six. Jump twice. Seven, eight!',
  teaching:[
    {scene:'stars',title:'Two groups of stars',text:'We have 2 gold stars and 6 purple stars. Count them all. There are 8.'},
    {scene:'swap',title:'Swap the groups',text:'Put the 6 purple stars first. We still have the same stars. Both sums make 8.'},
    {scene:'start',title:'Start at the bigger number',text:'To add 2 and 6, start at 6. Now we only need 2 jumps. Each star gives the rocket one jump. Count only the jumps.'},
    {scene:'one',title:'The first jump',text:'Move one space to the right. Say 7. We have used one star for one jump.'},
    {scene:'two',title:'The second jump',text:'Jump one more space. Say 8. We used both stars. Six plus two equals eight.'},
    {scene:'zero',title:'What if we add zero?',text:'Start at 4. Zero means no jumps. The rocket stays at 4. Four plus zero equals four.'},
  ],
  guided:[flight(2,6,true),flight(5,3),flight(4,0)],
  check:[flight(3,7,true),flight(6,3),flight(0,5)],
  retry:[flight(2,5,true),flight(4,3),flight(8,0)],
};
