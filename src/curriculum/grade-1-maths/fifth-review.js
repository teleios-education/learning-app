import { ask, arrangeNumbers } from './review-questions.js';

const near = n => [n-1,n,n+1];
const picture = (prompt,answer,hint,scene,options=near(answer)) =>
  ({...ask(prompt,answer,hint,options),scene});

function strips([red,blue]) {
  return picture('Which strip is shorter?',red<blue?'Red':blue<red?'Blue':'Same length',
    `Count the squares from the start of each strip. Red has ${red}. Blue has ${blue}.`,
    {strips:[red,blue]},['Red','Blue','Same length']);
}
function double(n) {
  return picture(`This ribbon is ${n} blocks long. How many blocks long is a ribbon twice as long?`,2*n,
    `Put two ribbons end to end. ${n} plus ${n} makes ${2*n}.`,{strips:[n]},[n,n+1,2*n]);
}
function path(steps) {
  const names = ['Pond','Park','Shop'];
  return picture('Each step is the same size. Which path is shortest?', names[steps.indexOf(Math.min(...steps))],
    `Look for the fewest steps. The shortest path takes ${Math.min(...steps)} steps.`,
    {sets:steps,icon:'👣',labels:names},names);
}
function scales(lower) {
  const choices = ['Car','Ball','Same weight'];
  return picture('Look at the balance. Which toy is heavier?', choices[lower??2],
    lower===null?'Both sides are level. The toys weigh the same.':'The heavier toy is on the lower side.',
    {pans:[['🚗','Car'],['⚽','Ball']],lower},choices);
}
function parcel([hat,car]) {
  return picture(`A hat balances ${hat} blocks. A car balances ${car} blocks. Which is heavier?`,
    hat>car?'Hat':'Car','The blocks all weigh the same. The heavier toy needs more blocks.',
    {sets:[hat,car],icon:'🟪',labels:['🎩 Hat','🚗 Car']},['Hat','Car','Same weight']);
}
function weigh(numbers) {
  return {...arrangeNumbers(numbers),
    prompt:'Each parcel weighs as much as the blocks beside it. Arrange the numbers from lightest to heaviest.',
    scene:{sets:numbers,icon:'🟪',labels:numbers.map(n=>'📦 '+n)},
    hint:'Start with the parcel that needs the fewest blocks.'};
}
function jug(full,reading,unit='cups',step=1) {
  return {jug:{kind:'jug',start:0,step,divisions:full/step,reading,unit}};
}
function fill([full,parts]) {
  const amount=full/parts;
  const target=parts===2?'Half':'A quarter';
  return {...ask(`The jug holds ${full} cups. Fill ${target.toLowerCase()} of the jug. Tap “Add a cup” to pour.`,
    amount,`Split ${full} into ${parts} equal parts. ${target} of the jug holds ${amount} cups.`),
    fill:full,scene:jug(full,amount)};
}
function read(amount) {
  return picture('How many millilitres of water are in the jug?',amount,
    `Find the mark beside the top of the water. It says ${amount} ml.`,jug(500,amount,'ml',100),[amount-100,amount,amount+100]);
}
function space([full,reading]) {
  return picture('How many more scoops will fill the jug?',full-reading,
    `Count up from ${reading} to ${full}. There is room for ${full-reading} more scoops.`,
    jug(full,reading,'scoops'));
}
function routine([a,b,c]) {
  return ask(`Ada ${a}, then ${b}, then ${c}. What does she do just before she ${c}?`,
    b,`First she ${a}. Next she ${b}. Last she ${c}.`,[a,b,c]);
}
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function tomorrow(i) {
  const next=days[(i+1)%7];
  return ask(`Today is ${days[i]}. What day is tomorrow?`,next,`The day after ${days[i]} is ${next}.`,
    [days[(i+6)%7],days[i],next]);
}
function week(date) {
  return picture(`Today is ${date} June. What is the date one week later?`,date+7,
    `A week has 7 days. Move down one row from ${date} to ${date+7}.`,
    {june:date},[date+1,date+6,date+7]);
}
function newYear(year) {
  return ask(`Today is 31 December ${year}. What is tomorrow’s date?`,`1 January ${year+1}`,
    'December ends the year. January starts a new year.',[`1 January ${year}`,`1 January ${year+1}`,`2 January ${year+1}`]);
}
function race([a,b]) {
  return ask(`Ada runs the race in ${a} seconds. Tobi takes ${b} seconds. Who is quicker?`,
    a<b?'Ada':'Tobi',`The quicker runner takes fewer seconds. ${Math.min(a,b)} is less than ${Math.max(a,b)}.`,
    ['Ada','Tobi','Both take the same time']);
}
const words = (hour,half) => half ? `Half past ${hour}` : `${hour} o’clock`;
const clue = (h,half) => half ? `The long hand points to 6. The short hand is halfway from ${h} to ${h%12+1}.`
  : `The long hand points to 12. The short hand points to ${h}.`;
function clock(hour,half) {
  return picture('What time does the clock show?', words(hour,half),clue(hour,half),
    {dial:{hour,half}},[words(hour,false),words(hour,true),words(hour%12+1,half)]);
}
function setClock([hour,half]) {
  return {...ask(`Set the clock to ${words(hour,half).toLowerCase()}. Use the buttons to move the hands.`,
    words(hour,half),clue(hour,half)),setClock:true,scene:{dial:{hour,half}}};
}
function hand(hour) {
  return picture('Which number did the short red hand just pass?',hour,
    `The red hand is between ${hour} and ${hour%12+1}. It has passed ${hour}.`,
    {dial:{hour,half:true}},[(hour+10)%12+1,hour,hour%12+1]);
}
function zoo([start,end]) {
  return ask(`We arrive at the zoo at ${start} o’clock. We leave at ${end} o’clock. How many hours do we stay?`,
    end-start,`Count the jumps from ${start} to ${end}. Each jump is one hour.`,near(end-start));
}

export const fifthReview = {
  id:'G1-Q05', units:['M09','M10'], title:'Review measuring, dates and clocks',
  description:'Compare lengths, pour water, explore dates and set a clock.',
  rounds:['Lengths and weights','Parcels and jugs','Days and dates','Clocks and trips'],
  icons:['📏','💧','📅','🕘'],
  slots:[
    [[5,3],[3,4],[4,4]].map(strips),
    [2,3,4].map(double),
    [[5,3,6],[4,6,5],[5,4,3]].map(path),
    [0,1,null].map(scales),
    [[3,5],[5,2],[4,3]].map(parcel),
    [[6,2,4],[5,7,2],[4,3,6]].map(weigh),
    [[8,4],[6,2],[8,2],[4,4]].map(fill),
    [200,300,400].map(read),
    [[6,2],[5,2],[8,3]].map(space),
    [[3,5],[6,3],[2,6]].map(([a,b])=>picture(
      `A jar holds ${a} cups. A jug holds ${b} cups. How many more cups does the ${a>b?'jar':'jug'} hold?`,
      Math.abs(a-b),'Match the cups in pairs. Count the cups left over.',{sets:[a,b],icon:'🥛',labels:['Jar','Jug']})),
    [['packs her bag','eats breakfast','leaves home'],['wakes up','brushes her teeth','gets dressed'],
      ['washes her hands','eats lunch','tidies up']].map(routine),
    [6,0,3,5].map(tomorrow),
    [1,8,11,15].map(week),
    [2026,2027,2028].map(newYear),
    [[8,11],[12,7],[9,6],[7,10]].map(race),
    [5,9,12,6].map(h=>clock(h,false)),
    [2,8,12,5].map(h=>clock(h,true)),
    [[2,true],[11,false],[7,true],[4,false]].map(setClock),
    [12,4,8].map(hand),
    [[1,3],[9,12],[10,11],[2,5]].map(zoo),
  ],
};
