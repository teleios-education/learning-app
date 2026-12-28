export const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const periods = ['🌅 Morning','☀️ Afternoon','🌇 Evening','🌙 Night'];
const story = ['🌅 Wake up','🥣 Breakfast','📖 Read'];
const school = ['🎒 Arrive','📖 Lesson','🏠 Go home'];
const breakTime = ['🎨 Art','🍎 Break','🎵 Music'];
const cards = (title,text,items) => ({title,text,scene:{items}});
const ask = (prompt,items,options,right,clue) => ({kind:'pick',prompt,items,options,right,clue});
const when = (text,icon,right,clue) => ask(text+' What part of the day is it?',[icon],periods,right,clue);
const arrange = (story,options,order) => ({kind:'sequence',story,options,order});
const rest = (name,options,right) => ask('Why might '+name+' sleep at night?',['🌙','🛏️'],options,right,'Think about how your body feels after a busy day.');

export const routines = {
  id:'M10-L061', title:'What Happens When?',short:'What Happens When?',art:['🌅','🎒','🌙'],type:'home-time',
  intro:'Follow Ada through her day.',model:'Look for what happens first. What happens next?',
  teaching:[
    cards('First, next and last','First I wake up. Next I eat breakfast. I read after breakfast. Reading comes last in this story.',story),
    cards('Which picture is missing?','I wake up before I eat. I read after I eat. What goes between waking up and reading?',['🌅 Wake up','?','📖 Read']),
    cards('Breakfast goes in the middle','Breakfast comes between waking up and reading. Waking up happens earlier. Reading happens later.',story),
    cards('Follow the sun','The sun rises in the morning. I play after lunch in the afternoon. The sun sets in the evening. I sleep at night so my body can rest.',['🌅 Morning','⚽ Afternoon','🌇 Evening','😴 Night']),
    cards('Something is mixed up','I arrive at school. I have a lesson. Then I go home. Look! I put home before the lesson. Which two pictures should I swap?',[school[0],school[2],school[1]]),
    cards('The lesson comes before home','I swap the last two pictures. Now I have my lesson after I arrive and before I go home. Can you act out my day?',school),
  ],
  guided:[
    ask('Ada has a lesson at school. What goes in the middle?',[school[0],'?',school[2]],['🛏️ Sleep',school[1]],1,'Think about what Ada does at school.'),
    arrange('Ada arrives, reads and then goes home.',['📖 Read','🏠 Go home','🎒 Arrive'],[2,0,1]),
    ask('Which happens earlier in Ada’s story?',story,['📖 Read','🌅 Wake up'],1,'Start with the first picture.'),
    when('Ada sees the sun come up.','🌅',0,'The day is just beginning.'),
    when('Ada plays just after lunch.','⚽',1,'Lunch comes before the evening meal.'),
    when('Ada watches the sun go down.','🌇',2,'The sun is setting. Night comes next.'),
    when('Ada falls asleep under the stars.','🌙',3,'The sun has gone down.'),
    rest('Ada',['To rest after playing','To make the sun rise'],0),
  ],
  check:[
    arrange('Tomi wakes up, eats lunch, watches the sunset and goes to bed.',['🌇 Sunset','🛏️ Bed','🌄 Wake up','🥪 Lunch'],[2,3,0,1]),
    when('Tomi sees the sun rise.','🌄',0,'The day is just starting.'),
    when('Tomi reads after lunch, before the sun starts to set.','📕',1,'It is past midday and still bright outside.'),
    when('The sun is setting as Tomi eats.','🍲',2,'It is the end of the day, just before night.'),
    when('It is dark. Tomi is asleep under the stars.','🌌',3,'The sun has gone down and the stars are out.'),
    ask('Which lesson came earlier, just before the break?',breakTime,['🎵 Music','🎨 Art'],1,'Look one place to the left of the apple.'),
    ask('Which lesson came later, just after the break?',breakTime,['🎵 Music','🎨 Art'],0,'Look one place to the right of the apple.'),
    ask('What comes between art and music?',[breakTime[0],'?',breakTime[2]],['🌙 Bedtime','🍎 Break'],1,'Remember when the class stopped for a snack.'),
    rest('Tomi',['To start a race','To rest after a busy day'],1),
  ],
  retry:[
    arrange('Bisi washes her hands, eats, clears her plate and then reads.',['🍽️ Eat','📚 Read','🧼 Wash','🫧 Clear plate'],[2,0,3,1]),
    when('Bisi eats breakfast as the sun comes up.','🥣',0,'The sun is rising.'),
    when('Bisi paints just after midday.','🎨',1,'It is after lunch and before evening.'),
    when('Bisi walks home at sunset.','🌆',2,'The sun is going down.'),
    when('It is midnight. Bisi is fast asleep.','😴',3,'It is dark and tomorrow’s sunrise is still hours away.'),
    ask('What comes just before eating?',['🧼 Wash','🍽️ Eat','🫧 Clear plate'],['🧼 Wash','🫧 Clear plate'],0,'Look one place back from eating.'),
    ask('What comes just after eating?',['🧼 Wash','🍽️ Eat','🫧 Clear plate'],['🧼 Wash','🫧 Clear plate'],1,'Look one place on from eating.'),
    ask('Bisi eats before she clears her plate. What goes in the middle?',['🧼 Wash','?','🫧 Clear plate'],['🍽️ Eat','🏃 Run'],0,'What does Bisi do with the food on her plate?'),
    rest('Bisi',['To feel rested tomorrow','To keep playing football'],0),
  ],
};

const trail = (title,text,start,steps) => ({title,text,scene:{start,steps}});
const sortDays = shuffle => arrange('',shuffle.map(i=>days[i]),days.map((_,i)=>shuffle.indexOf(i)));
const move = (start,steps,story='')=>({kind:'move',start,steps,story});
const explain = (day,next,options,right)=>ask('Today is '+day+'. Why is '+next+' only one day later?',[day,next],options,right,'Count how many moves take you from one day to the other.');
export const sevenDays = {
  id:'M10-L107',title:'Seven Days Adventure',short:'Seven Days Adventure',art:['🐸','🗓️','🏊'],type:'home-time',
  intro:'Help Pip the frog hop through the week.',model:'One hop takes Pip to the next day.',
  teaching:[
    cards('Seven days make a week','Say the days with Pip. Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.',days),
    trail('Yesterday is one day back','Today is Tuesday. Pip hops back one day to Monday. Yesterday was Monday.',1,-1),
    trail('Tomorrow is one day ahead','Start on Tuesday again. One hop forward takes Pip to Wednesday. Tomorrow is Wednesday.',1,1),
    cards('What follows Sunday?','Saturday comes before Sunday. Does the week stop on Sunday? Guess where Pip will land next.',['Saturday','Sunday','?']),
    trail('Back to Monday','The days repeat. After Sunday comes Monday. One hop back from Monday takes us to Sunday.',6,1),
    trail('A week later','Start on Tuesday. Our first hop lands on Wednesday. Count the hops. After seven hops we land on Tuesday again. It is the next Tuesday!',1,7),
    cards('One day or one week?','Wednesday is just one hop after Tuesday. A whole week takes seven hops. We count the hops, so we start at zero on Tuesday.',['Tuesday','Wednesday']),
  ],
  guided:[sortDays([2,0,1,4,3,6,5]),move(4,1,'Swimming is tomorrow.'),move(6,-1),move(6,1),move(6,7),explain('Sunday','Monday',['It takes one hop','It takes seven hops'],0)],
  check:[sortDays([4,1,6,3,0,5,2]),move(0,-1),move(0,1),move(3,7),explain('Thursday','Friday',['It takes seven hops','It takes one hop'],1)],
  retry:[sortDays([5,2,4,0,6,3,1]),move(2,-1),move(5,1),move(4,7),explain('Saturday','Sunday',['It takes one hop','It takes seven hops'],0)],
};
