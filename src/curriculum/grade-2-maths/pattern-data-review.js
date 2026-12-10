import { commandLabel, directions, directionIndex } from '../../features/lesson/activities/route-boards.js';
import { patterns } from '../../features/lesson/activities/rotated-pattern.js';
import { move, position, turn } from './m15.js';
import { fruit, groups, pets, sports, traffic } from './m16.js';

const ask = (prompt,answer,hint,options) => ({ prompt, answer, hint, options });
const pattern = (tiles,key,others) => ({
  ...ask('Which tile fits the gap?',patterns[key][1],'Repeat the whole group. Check which way each triangle points.',others.map(x => patterns[x][1])),
  patternFigure:tiles,
});
const map = (start,commands,markers,answer) => ({
  ...ask('Follow both straight moves. Which two places is the robot between at the end?',
    answer,'Keep the robot’s facing direction the same for both moves.',[answer,'The school and the shop','The beach and the bridge']),
  routeFigure:{ start,commands,markers },
});
const compass = (start,offset) => {
  const turnSize = ['one','two','three'][Math.abs(offset)-1];
  return ask(`The arrow faces ${directions[start]}. It turns ${turnSize} right ${Math.abs(offset) === 1 ? 'angle' : 'angles'} ${offset > 0 ? 'clockwise' : 'anticlockwise'}. Which way does it face now?`,
    directions[directionIndex(start+offset)],'Turn one quarter for each right angle. Clockwise follows the hands of a clock.',directions);
};
const program = (start,goal,rotation,steps,wrong) => {
  const forward = commandLabel(move('forward',steps));
  const spin = commandLabel(turn(rotation));
  const sequence = `${spin}, then ${forward}`;
  return {
    ...ask('Which two commands take the robot to the parcel while facing the way it moved?', sequence,
      'Start with the turn so the arrow points towards the parcel. The turn leaves the robot on its current square.',
      [`${forward}, then ${spin}`,sequence,`${commandLabel(turn(wrong))}, then ${forward}`]),
    routeFigure:{ start,goal },
  };
};
const observations = (labels,cards,category) => ({
  ...ask(`Count each ${labels[category][0]} card once. How many are there in that group?`,cards.filter(i=>i===category).length,
    'Point to one card at a time. Count only the cards in the group named in the question.'),
  dataFigure:{ rows:groups(labels,[0,0,0]),kind:'cards',cards },
});
const tally = (labels,counts,i) => ({
  ...ask(`Read the tally row for ${labels[i][0]}. What number goes in the table for that row?`,counts[i],
    'Count five for each crossed bundle and one for every remaining mark.'),
  dataFigure:{ rows:groups(labels,counts),kind:'tally' },
});
const pictures = (labels,counts,key,i) => ({
  ...ask(`How many does the ${labels[i][0]} row show?`,counts[i],
    'Read the key first. Count by the key number for each picture.'),
  dataFigure:{ rows:groups(labels,counts),kind:'pictures',key },
});
const blocks = (counts, i) => ({
  ...ask(`The counts for Football, Tennis and Running are ${counts.join(', ')} in that order. Which block diagram matches?`,
    'ABC'[i],'All columns start on the same line. Read each labelled column.',['A','B','C']),
  dataFigure:Array.from({ length:3 }, (_,j) => ({ kind:'blocks',rows:groups(sports,j===i ? counts
    : j === (i+1)%3 ? [counts[1],counts[0],counts[2]] : [counts[0],counts[2],counts[1]]) })),
});
const totals = (kind,labels,counts) => ({
  ...ask('How many are there in all three groups altogether?',counts.reduce((sum,n)=>sum+n,0),'Add the three counts.'),
  dataFigure:{ rows:groups(labels,counts),kind },
  followUp:ask('By how many does the biggest group exceed the smallest group?', Math.max(...counts)-Math.min(...counts),
    'Subtract the smallest count from the biggest count.'),
});
const trees = [{name:'Tree',icon:'🌳',x:0,y:2},{name:'Bench',icon:'🪑',x:2,y:2}];
const books = [{name:'Library',icon:'📚',x:2,y:1},{name:'Fountain',icon:'⛲',x:4,y:1}];
const gates = [{name:'Gate',icon:'🚪',x:0,y:3},{name:'Plants',icon:'🪴',x:2,y:3}];

export const patternDataReview = {
  id:'G2-Q08', units:['M15','M16'], title:'Review patterns, direction and data',
  slots:[
    [pattern(['up','right','square','up',null,'square'],'right',['up','right','left']),
      pattern(['circle','down','left','circle','down',null],'left',['down','left','right']),
      pattern(['square','left','up','square',null,'up'],'left',['left','right','up'])],
    [map(position(2,4),[move('forward',2),move('left',1)],trees,'The tree and the bench'),
      map(position(2,3),[move('forward',2),move('right',1)],books,'The library and the fountain'),
      map(position(2,1),[move('backward',2),move('left',1)],gates,'The gate and the plants')],
    [compass(0,3),compass(1,-1),compass(3,2),compass(2,-3)],
    [program(position(3,3),position(1,3,3),-1,2,1), program(position(2,3),position(3,3,1),1,1,-1),
      program(position(2,1),position(2,3,2),2,2,1)],
    [observations(traffic,[0,1,2,1,0,0,2],0),observations(fruit,[1,0,2,0,1,1,1,2],1),
      observations(sports,[0,2,1,2,0,2,2,2,1],2)],
    [tally(fruit,[8,5,3],0),tally(fruit,[5,6,4],1),tally(fruit,[4,3,7],2)],
    [pictures(pets,[5,3,2],1,0),pictures(sports,[2,6,4],1,1),pictures(pets,[2,3,4],1,2)],
    [pictures(fruit,[15,10,20],5,0),pictures(fruit,[8,6,4],2,0),pictures(fruit,[20,30,10],10,1)],
    [blocks([6,8,4],0),blocks([5,3,7],1),blocks([7,5,2],2)],
    [totals('table',sports,[8,6,3]),totals('tally',traffic,[4,8,5]),totals('blocks',pets,[6,3,4])],
  ],
};
