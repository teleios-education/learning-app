const teach=(title,text,scene)=>({title,text,scene});
const set=(hour,half=false,story='',given={})=>({
  kind:'set',hour,half,given,
  prompt:[story,'Show '+(half?'half past '+hour:hour+' o’clock')+'.'].filter(Boolean).join(' ')
});
const read=(hour,half=false,story='')=>({kind:'read',hour,half,prompt:story||'What time does this clock show?'});
const order=(stops,prompt)=>({kind:'order',stops,prompt});
const duration=(start,end,prompt)=>({kind:'duration',start,end,prompt});
const stop=(name,hour,half=false)=>({name,hour,half});
const fix=hour=>set(hour,true,'Fix the short hand.',{long:6,short:hour+1});

export const workshop={
  id:'M10-L064',title:'Clock Hands Workshop',short:'Clock Hands Workshop',art:['🕒','✏️','🕡'],type:'clock-workshop',
  intro:'Draw the hands on a clock.',model:'Start both hands at the dot in the middle.',
  teaching:[
    teach('Start at the dot','Let’s draw 4 o’clock. Start at the dot. Draw a long blue line up towards 12.',{long:12,draw:'long'}),
    teach('Add the hour hand','Start at the dot again. Draw a shorter red line towards 4. Now the clock shows 4 o’clock.',{long:12,short:4,draw:'short'}),
    teach('Spot the mistake','We want half past 4. The long hand points to 6. The short hand still points to 4. Which hand needs to move?',{long:6,short:4}),
    teach('Move just one hand','Keep the long hand on 6. Draw the short hand halfway between 4 and 5. It is half past 4!',{long:6,short:4.5,draw:'short'}),
    teach('Try it at home','Draw a clock to show when your music lesson starts. Ask someone to read it. Then swap jobs!',{hour:3,half:true,label:'🎵 Half past 3'}),
  ],
  guided:[set(10),set(10,true),set(3,false,'The hands have swapped places. Fix them.',{long:3,short:12}),read(8,true)],
  check:[set(2),set(7,true),fix(5),read(11)],
  retry:[set(9),set(9,true),fix(8),read(1)],
};

const arrive=stop('🎟️ Arrive',9),elephants=stop('🐘 Elephants',9,true),monkeys=stop('🐒 Monkeys',10);
const birds=stop('🐦 Birds',10,true),lunch=stop('🥪 Lunch',12);
const park=[stop('🌳 Arrive',8),stop('🛝 Slide',8,true),stop('🍎 Snack',9)];
export const zoo={
  id:'M10-L110',title:'A Day at the Zoo',short:'A Day at the Zoo',art:['🐘','🐒','🎟️'],type:'clock-workshop',
  intro:'Plan a day at the zoo.',model:'A timetable shows what happens and when.',
  teaching:[
    teach('Wake up!','It is 7 o’clock. We get up. We want to eat at home before we leave. What comes next?',{hour:7,label:'🌞 Wake up',predict:['🥣 Breakfast','🚌 Leave home']}),
    teach('Breakfast time','We eat at half past 7. Which clock shows breakfast time?',{match:[{hour:7},{hour:7,half:true}]}),
    teach('Time to go','We leave home at 8 o’clock. The bus gets to the zoo at 9 o’clock. How long is the ride?',{stops:[stop('🚌 Leave',8),arrive]}),
    teach('Count the gaps','Start at 8. Count one jump to 9. The bus ride takes 1 hour.',{start:8,end:9}),
    teach('Oops!','Breakfast comes after the bus ride on this list. We ate at home! Where should breakfast go?',{stops:[stop('🚌 Leave',8),arrive,stop('🥣 Breakfast',7,true)]}),
    teach('Back in order','Breakfast comes first. Then we leave home. Last, we get to the zoo. Read the times from top to bottom.',{stops:[stop('🥣 Breakfast',7,true),stop('🚌 Leave',8),arrive]}),
  ],
  guided:[
    set(9,true,'Time to see the elephants!'),read(10,false,'What time do we see the monkeys?'),
    order([monkeys,arrive,elephants],'Put our zoo visits in order. Start with what happens first.'),
    duration(9,10,'We arrive at 9. We see the monkeys at 10. How long do we wait?'),
    order([stop('🏠 Home',14),lunch],'We eat lunch at noon. We go home at 2 in the afternoon. What comes first?'),
  ],
  check:[
    read(10,false,'It’s a new zoo trip. What time do we arrive?'),
    set(10,true,'Time to see the birds!'),
    order([birds,lunch,stop('🎟️ Arrive',10)],'Put the new trip in order. What happens first?'),
    duration(10,12,'We arrive at 10. Lunch is at 12. How long until lunch?'),
  ],
  retry:[
    read(8,false,'What time do we get to the park?'),set(8,true,'Time for the slide!'),
    order([park[2],park[1],park[0]],'Put the park trip in order.'),
    duration(8,9,'We get to the park at 8. We eat at 9. How long until snack time?'),
  ],
};
