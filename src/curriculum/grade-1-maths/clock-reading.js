const teach=(title,text,scene)=>({title,text,scene});
const fill=(gaps,options)=>({kind:'fill',gaps,options});
const trace=start=>({kind:'trace',start});
const hand=(hour,target)=>({kind:'hand',hour,target});
const read=(hour,options,half=false)=>({kind:'read',hour,half,options});
const match=(story,options,right)=>({kind:'match',story,options,right});
const move=(hour,half=true)=>({kind:'move',hour,half});
const passed=hour=>({kind:'passed',hour,half:true});

export const meetClock={
  id:'M10-L108',title:'Meet the Clock',short:'Meet the Clock',type:'clock-reading',art:['🕒','🐸','🥣'],
  intro:'Help Pip read a clock.',model:'The two hands tell us the time.',
  teaching:[
    teach('Build a clock face','The round part is called the face. Start with 12 at the top. Find 3 on the right, 6 at the bottom and 9 on the left.',{kind:'anchors'}),
    teach('Which way is clockwise?','Follow the numbers from 12 to 1, then 2, then 3. Keep going until you get back to 12. This way round is called clockwise.',{kind:'around'}),
    teach('Find the two hands','Both hands start in the middle. The long blue hand is the minute hand. The short red hand is the hour hand.',{hour:3,key:true}),
    teach('Read 3 o’clock','The long hand points to 12. That means o’clock. The short hand points to 3. It is 3 o’clock.',{hour:3,label:'3 o’clock'}),
    teach('Which hand is wrong?','Pip wants 3 o’clock. He put the long hand on 3 and the short hand on 12. They have swapped places! Look at the lengths.',{hour:3,reversed:true}),
    teach('Back in place','Now the long hand points up to 12 and the short hand points to 3. If the long hand goes all the way round, where will the short hand go?',{hour:3}),
    teach('One hour later','Watch both hands. The long hand goes all the way round. The short hand moves from 3 to 4. Now it is 4 o’clock.',{hour:3,turn:1}),
    teach('Two hands at 12','At 12 o’clock both hands point up. One is on top of the other. Choose any number on the clock to explore all 12 hours.',{hour:12,explore:true}),
  ],
  guided:[
    fill([3,6,9,12],[9,3,12,6]),trace(12),hand(4,'minute'),hand(8,'hour'),
    match('Pip eats breakfast at 8 o’clock.',[{hour:8,reversed:true},{hour:8}],1),
    {kind:'repair',hour:4},move(7,false),read(12,[6,1,12]),
  ],
  check:[
    fill([2,7,11],[11,7,2]),trace(10),hand(5,'hour'),hand(9,'minute'),
    read(5,[6,5,12]),read(9,[9,8,12]),read(12,[1,11,12]),
    match('The bus leaves at 7 o’clock.',[{hour:7},{hour:7,reversed:true}],0),
  ],
  retry:[
    fill([1,4,10],[4,1,10]),trace(5),hand(10,'hour'),hand(2,'minute'),
    read(2,[12,3,2]),read(11,[10,11,12]),match('Lunch starts at 12 o’clock.',[{hour:12},{hour:6}],0),
    match('The game starts at 4 o’clock.',[{hour:4,reversed:true},{hour:4}],1),
  ],
};

export const halfPast={
  id:'M10-L109',title:'Half-Past Adventure',short:'Half-Past Adventure',type:'clock-reading',art:['🕞','🐸','🌗'],
  intro:'Take a half turn with Pip.',model:'Watch how both hands move.',
  teaching:[
    teach('Start at 3 o’clock','The long hand points up to 12. The short hand points to 3. Imagine folding the clock into two equal parts.',{hour:3}),
    teach('Halfway round','The yellow part is half the clock face. Follow it from 12 past 3 to 6. Where do you think the short hand will stop?',{hour:3,shade:true}),
    teach('Both hands move','The long hand moves halfway round to 6. The short hand moves halfway from 3 to 4. It has passed 3. It is half past 3.',{hour:3,turn:0.5,shade:true}),
    teach('Which hour did we pass?','Pip says half past 4. Look again! The short hand has not reached 4 yet. It has just passed 3, so we say half past 3.',{hour:3,half:true,label:'Half past 3'}),
    teach('Look up or down','At 3 o’clock the long hand points up to 12. At half past 3 it points down to 6. Look at the short hand too.',{pair:3}),
    teach('What happens after 12?','The next number after 12 is 1. Watch the short hand stop between 12 and 1. It is half past 12.',{hour:12,turn:0.5}),
  ],
  guided:[
    match('Ada starts reading at 6 o’clock.',[{hour:6,half:true},{hour:6}],1),
    match('Ada stops reading at half past 6.',[{hour:6,half:true},{hour:6}],0),
    move(11),move(12),passed(3),read(7,[8,7,6],true),
  ],
  check:[
    read(2,[2,3,6],true),read(8,[6,9,8],true),
    match('Pip starts drawing at 5 o’clock.',[{hour:5},{hour:5,half:true}],0),
    match('Pip finishes at half past 5.',[{hour:5},{hour:5,half:true}],1),
    passed(12),
  ],
  retry:[
    read(4,[5,4,6],true),read(10,[10,6,11],true),
    match('The story starts at 9 o’clock.',[{hour:9,half:true},{hour:9}],1),
    match('The story ends at half past 9.',[{hour:9,half:true},{hour:9}],0),
    passed(11),
  ],
};
