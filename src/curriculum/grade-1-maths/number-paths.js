const shapes = (...core) => ({core});
const jumps = (start,jump,build=false) => ({start,jump,build});

export const patterns = {
  id:'M04-L017', type:'patterns', title:'What Comes Next?', short:'Fix the patterns', art:['🟢','🔶','🌉'],
  intro:'Help a rabbit fix the broken bridge.',
  model:'Some patterns repeat the same shapes. Some numbers go up by the same amount each time.',
  teaching:[
    {scene:'repeat',title:'Look for the part that repeats',text:'Say the shapes with me. Circle, triangle. Circle, triangle. After the next circle we need a triangle.'},
    {scene:'three',title:'A longer pattern',text:'One square, then two circles. Start again with one square and two circles. A square after just one circle would be too soon.'},
    {scene:'two',title:'How big is the jump?',text:'Start at 3. Count two more. 4, 5. Jump 2 again to reach 7. Another jump of 2 takes us to 9.'},
    {scene:'five',title:'Find the missing stone',text:'From 5 to 10 we add 5. Add 5 again to get 15. We can check it. One more jump of 5 takes us to 20.'},
    {scene:'ten',title:'Jump in tens',text:'From 20 to 30 we add 10. The next stone is 40. A jump to 35 would add only 5.'},
    {scene:'new',title:'Start somewhere new',text:'Keep the jump of 2. Start at 4 this time. Add 2 to get 6. Add 2 again to get 8. Our new path is 4, 6, 8.'},
  ],
  guided:[shapes('circle','triangle'),shapes('triangle','square','square'),jumps(2,2,true),jumps(10,5),jumps(30,10)],
  check:[shapes('square','circle','circle'),jumps(12,2,true),jumps(25,5),jumps(60,10)],
  retry:[shapes('triangle','triangle','square'),jumps(21,2,true),jumps(45,5),jumps(50,10)],
};

const read = (number,...options) => ({kind:'read',number,options});
const chart = number => ({kind:'chart',number});
const label = number => ({kind:'dictation',number});
const walk = (start,end) => ({kind:'bridge',path:Array.from({length:Math.abs(end-start)+1},(_,i)=>start+i*Math.sign(end-start))});

export const hundred = {
  id:'M04-L044', type:'shelf-bridge', title:'Hundred Bridge', short:'Read and write to 100', art:['🌉','💯','✏️'],
  intro:'Help a shopkeeper label the shelves and cross the bridge.',
  model:'A bundle holds 10 sticks. Look at the bundles and the loose sticks to read each number.',
  teaching:[
    {scene:'four',title:'Fourteen or forty?',text:'Fourteen has one bundle and 4 loose sticks. Write 1, then 4. Forty has 4 bundles and no loose sticks. Write 4, then 0.'},
    {scene:'three',title:'Thirteen or thirty?',text:'Thirteen is 10 and 3 more. Thirty is 3 groups of 10. The zero in 30 means there are no loose sticks.'},
    {scene:'six',title:'Sixteen or sixty?',text:'Find 16 in the second row. It has one bundle and 6 loose sticks. Find 60 at the end of its row. It has 6 bundles.'},
    {scene:'chart',title:'Find a shelf',text:'The shelves are in rows of 10. Go right from 25 to 26. Go down one row from 26 to 36. That adds 10.'},
    {scene:'labels',title:'Write the shelf numbers',text:'For thirty-six, write 3 then 6. For seventy, write 7 then 0. For ninety-nine, write 9 twice.'},
    {scene:'hundred',title:'One more than 99',text:'Nine bundles and 9 loose sticks make 99. Add one stick. Tie the 10 loose sticks together. Now we have 10 bundles. Write 1 and two zeros for 100.'},
    {scene:'across',title:'Cross the bridge',text:'One more than 100 is 101. Listen as we go across. 99, 100, 101. Now come back. 101, 100, 99.'},
  ],
  guided:[read(14,40,14),read(40,40,14),chart(24),chart(68),chart(100),label(26),label(80),
    {kind:'make-hundred'},walk(99,101),walk(101,99)],
  check:[read(13,13,30),read(30,13,30),chart(85),...[36,70,99,100].map(label),walk(97,102),walk(102,97)],
  retry:[read(16,60,16),read(60,60,16),chart(52),...[32,60,98].map(label),{...label(100),delivery:true},walk(98,102),walk(101,97)],
};
