import { ask } from './review-questions.js';

const near = n => [n-1,n,n+1];
const copies = (icon,n) => Array(n).fill(icon);
const picture = (prompt,answer,hint,scene,options=near(answer)) =>
  ({...ask(prompt,answer,hint,options),scene});
const groups = (icon,count,size) => ({sets:Array(count).fill(size),icon});
const sum = (count,size) => Array(count).fill(size).join(' + ');

function double(n) {
  return picture(`There are two families of ducks. Each has ${n} ducklings. How many ducklings are there altogether?`,
    n*2,`Double ${n} means ${n} plus ${n}. That makes ${2*n}.`,groups('🐥',2,n),[n,2*n,2*n+1]);
}
function equal(counts) {
  const high = counts.indexOf(Math.max(...counts))+1;
  const low = counts.indexOf(Math.min(...counts))+1;
  return picture('Each plate needs the same number of pears. Which plate needs one more?',
    `Plate ${low}`,`Move one pear from plate ${high} to plate ${low}. Each plate will have ${Math.min(...counts)+1}.`,
    {sets:counts,icon:'🍐',labels:true},['Plate 1','Plate 2','Plate 3']);
}
function countGroups([count,size]) {
  const total = count*size;
  return picture(`There are ${count} bags with ${size} marbles in each. How many marbles in all?`,
    total,`Count each bag once. ${sum(count,size)} = ${total}.`,groups('🔵',count,size),[count,size,total]);
}
function muffins([count,size]) {
  return picture(`There are ${count} rows of muffins. Each row has ${size}. How many muffins in all?`,
    count*size,`Add the rows. ${sum(count,size)} = ${count*size}.`,
    {rows:Array.from({length:count},()=>copies('🧁',size))});
}
function story([count,size]) {
  return picture(`Ada has ${count} boxes. Each box holds ${size} crayons. Which sum counts all the crayons?`,
    sum(count,size),`Add ${size} once for each box.`,groups('🖍️',count,size),
    [sum(count,size),sum(count-1,size),`${count} + ${size}`]);
}
function picnic([total,children]) {
  const each = total/children;
  return {...ask(`Share ${total} apples equally. Tap a plate to give it one apple. Use all the apples.`,
    `${each} on each plate`,`Give each plate one apple at a time. ${sum(children,each)} = ${total}.`),
    picnicShare:{total,children}};
}
function pack([total,size]) {
  return picture(`Pack ${total} shells. Put ${size} in each bag. How many bags will you fill?`,
    total/size,`Count in groups of ${size}. ${sum(total/size,size)} = ${total}.`,
    {rows:[copies('🐚',total)]});
}
function meaning([total,size]) {
  const count = total/size;
  return picture(`Put ${total} beads into bags of ${size}. The answer is ${count}. What did we count?`,
    'Full bags',`Each bag holds ${size} beads. Count the bags to find ${count}.`,
    groups('🟣',count,size),['Full bags','Beads in one bag','All the beads']);
}
function checkShare([total,children]) {
  const n = total/children;
  return ask(`${children} friends share ${total} plums equally. Which sum shows a fair share?`,
    sum(children,n),`Each friend gets ${n}. The shares add up to ${total}.`,
    [sum(children,n),sum(children,n-1),[n-1,n+1,...Array(children-2).fill(n)].join(' + ')]);
}
function find([total,count,item,target]) {
  return ask(`Share ${total} ${item} equally between ${count} ${target}. What do you need to find?`,
    `${item} in each`,`You know how many ${item} there are. Find how many go in each of the ${count} ${target}.`,
    [`${item} in each`,`all the ${item}`,`how many ${target}`]);
}
function cuts(parts,correct) {
  const name = parts===2 ? 'half' : 'quarter';
  const choices = ['A','B','C'];
  const layouts = [parts===2 ? [1,1] : [1,1,1,1], parts===2 ? [1,3] : [2,1,1,1], parts===2 ? [2,1] : [1,2,2,1]];
  return picture(`Which strip has one ${name} coloured in?`,choices[correct],
    `Look for ${parts} equal parts with just one part coloured in.`,
    {cuts:choices.map((_,i)=>layouts[(i-correct+3)%3])},choices);
}
function part(total,parts) {
  const n = total/parts;
  const half = parts===2;
  return picture(`What is ${half?'half':'a quarter'} of ${total} buttons?`,n,
    `Share the buttons into ${parts} equal groups. Each group has ${n}.`,
    {rows:[copies('🔴',total)]});
}
function ribbons(sizes) {
  const labels = ['Red','Blue','Green'];
  return picture('Which ribbon is longest?',labels[sizes.indexOf(Math.max(...sizes))],
    'Count the blocks in each row. The longest ribbon has the most blocks.',
    {rows:sizes.map((n,i)=>copies(['🟥','🟦','🟩'][i],n))},labels);
}
function capacity([a,b]) {
  return picture(`A jug holds ${a} cups. A bowl holds ${b} cups. Which holds more?`,a>b?'Jug':'Bowl',
    `The cups are the same size. ${Math.max(a,b)} cups hold more than ${Math.min(a,b)}.`,
    {sets:[a,b],icon:'🥛',labels:['Jug','Bowl']},['Jug','Bowl','Same amount']);
}
function day([event,time,icon]) {
  const clues = { Morning:'Sunrise is the start of the day.', Afternoon:'The afternoon comes after lunch and before evening.', Evening:'The sun goes down in the evening.' };
  return picture(event,time,clues[time],
    {rows:[[icon]]},['Morning','Afternoon','Evening']);
}
function coins([code,a,b]) {
  const label = n => code==='gb' ? n+'p' : '₦'+n;
  return {...ask('How much money is here altogether?',label(a+b),
    `Add the two coins. ${label(a)} and ${label(b)} make ${label(a+b)}.`,near(a+b).map(label)),
    moneyCards:[a,b].map(n=>({code,value:label(n)}))};
}
function shape([item,icon,answer,hint]) {
  return picture(`What solid shape is this ${item} like?`,answer,hint,
    {rows:[[icon]]},['Sphere','Cube','Cylinder']);
}
function turn([from,direction]) {
  const compass = ['Up','Right','Down','Left'];
  const answer = compass[(from+(direction==='right'?1:3))%4];
  return picture(`The robot faces ${compass[from].toLowerCase()}. It makes a quarter turn to the ${direction}. Which way does it face now?`,
    answer,`Point ${compass[from].toLowerCase()}. Turn your hand one corner to the ${direction}.`,
    {rows:[['🤖',['⬆️','➡️','⬇️','⬅️'][from]]]},compass);
}

export const fourthReview = {
  id:'G1-Q04', units:['M07','M08'], title:'Review equal groups, fractions and everyday maths',
  description:'Share fruit, spot equal parts and solve everyday puzzles.',
  rounds:['Equal groups','Sharing and packing','Equal parts and length','Maths at home'],
  icons:['🧁','🍎','🟩','🏡'],
  slots:[
    [3,4,5].map(double),
    [[1,3,2],[4,2,3],[2,3,1]].map(equal),
    [[4,2],[3,5],[2,5],[3,2]].map(countGroups),
    [[3,4],[4,2],[2,5]].map(muffins),
    [[3,5],[4,2],[3,4]].map(story),
    [[8,4],[12,3],[10,2],[9,3]].map(picnic),
    [[12,3],[15,5],[10,2]].map(pack),
    [[10,2],[12,3],[15,5]].map(meaning),
    [[8,4],[12,3],[10,2]].map(checkShare),
    [[12,4,'seeds','pots'],[10,2,'apples','bowls'],[15,3,'pens','cups']].map(find),
    [0,1,2].map(i=>cuts(2,i)),
    [8,10,14].map(n=>part(n,2)),
    [0,1,2].map(i=>cuts(4,i)),
    [8,12,16].map(n=>part(n,4)),
    [[3,5,4],[5,4,2],[2,3,5]].map(ribbons),
    [[5,3],[2,4],[3,4]].map(capacity),
    [['Ada wakes up at sunrise. What part of the day is it?','Morning','🌅'],
      ['Tobi plays just after lunch. What part of the day is it?','Afternoon','⚽'],
      ['The sun is setting. What part of the day is it?','Evening','🌇']].map(day),
    [['gb',5,2],['ng',1,2],['gb',2,1],['ng',2,2]].map(coins),
    [['ball','⚽','Sphere','A sphere is round all over.'],['tin','🥫','Cylinder','A cylinder has two flat circles and a curved side.'],
      ['toy block','🎲','Cube','A cube has six square faces.']].map(shape),
    [[0,'right'],[1,'right'],[2,'left'],[3,'right']].map(turn),
  ],
};
