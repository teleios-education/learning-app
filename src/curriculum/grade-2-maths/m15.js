import { as, pick } from './practice.js';

const pattern = (motif, tiles) => as('rotated-pattern',{ kind:'fill', motif,tiles });
const invent = () => as('rotated-pattern',{ kind:'make',tiles:Array(6).fill(null) });
export const position = (x,y,facing = 0) => ({ x,y,facing });
const marker = (name,icon,x,y) => ({ name,icon,x,y });
export const move = (direction,steps) => ({ move:direction,steps });
export const turn = quarters => ({ turn:quarters });
const follow = (start,route,scene,goal,markers) => as('robot-route',{
  kind:'follow',start,route,scene,goal,markers,options:[route[1],move('left',2),route[0],move('forward',1)],
});
const code = (start,goal,plan,options,requiredTurns,starter,scene) =>
  as('robot-route',{ kind:'code',start,goal,limit:plan.length,plan,options,requiredTurns,starter,scene });
const place = (start, markers, question, answer, wrong) => ({
  ...pick(question,'',answer,[wrong,answer],'Find where the robot is. Then look at the places on each side.'), routeFigure:{ start,markers },
});
const compass = (start,quarters,direction) => as('robot-turns',{ start,quarters,direction });
const allTurns = start => ['clockwise','anticlockwise'].flatMap(direction => [1,2,3].map(n => compass(start,n,direction)));
const rightAngles = (description,answer) => pick(`How many right angles make ${description} turn?`,'',answer,[1,2,3],
  'A quarter turn is one right angle. Count one for each quarter of the circle.');
const park = [marker('Tree','🌳',0,2),marker('Bench','🪑',2,2)];
const town = [marker('Library','📚',2,1),marker('Fountain','⛲',4,1)];
const garden = [marker('Gate','🚪',0,3),marker('Plants','🪴',2,3)];
const distinguish = (q,answer,wrong) => pick(q,'',answer,[wrong,answer],'Imagine the arrow changing direction while the robot stays on the same square.');

export const m15 = [
  {
    id:'G2-M15-L01', unitId:'M15', short:'Complete patterns with turned shapes', title:'Tile Pattern Workshop', type:'math-practice',
    art:['🔺','🟩','🧩'],
    intro:'Restore a floor of patterned tiles. Turned triangles may be the same shape and point in different directions.',
    model:'Look for the whole group that repeats. An up triangle, a right triangle and a square can repeat in that order. When there is a gap, compare it with the same place in another group.',
    guided:[pattern(['up','right','square'],['up','right','square','up',null,'square']), pattern(['left','circle'],['left','circle',null,'circle',null,'circle'])],
    check:[pattern(['down','right','circle'],['down','right','circle',null,'right','circle','down',null,null]), invent()],
    retry:[pattern(['square','left','up'],['square','left','up','square',null,'up',null,'left',null]), invent()],
  },
  {
    id:'G2-M15-L02', unitId:'M15', short:'Follow straight directions on a map', title:'Toy Robot Map', type:'math-practice',
    art:['🤖','🌳','🗺️'],
    intro:'Move a robot along two straight lines to visit different places. Watch its arrow as it moves.',
    model:'Moving forward, backward or sideways keeps the robot facing the same way. On this map an upward-facing robot goes up for forward. Two separate straight moves can take it between a tree and a bench.',
    guided:[follow(position(2,4),[move('forward',2),move('left',1)],'to the park',position(1,2),park),
      place(position(1,2),park,'Where is the robot now?','Between the tree and the bench','Above the tree'),
      follow(position(1,1),[move('right',2),move('backward',1)],'past the town square',position(3,2),town)],
    check:[follow(position(2,3),[move('forward',2),move('right',1)],'to the town',position(3,1),town),
      place(position(3,1),town,'Which two places is the robot beside?','The library and the fountain','The tree and the bench'),
      distinguish('Which way does the robot face after moving sideways to the right while facing up?','It still faces up.','It turns to face right.')],
    retry:[follow(position(2,1),[move('backward',2),move('left',1)],'to the garden',position(1,3),garden),
      place(position(1,3),garden,'Which two places does the robot finish between?','The gate and the plants','The tree and the library')],
  },
  {
    id:'G2-M15-L03', unitId:'M15', short:'Turn by right angles in both directions', title:'Clockwise Compass', type:'math-practice',
    art:['🧭','↻','📐'],
    intro:'Turn a robot arrow like the hand of a clock. Then turn it the other way.',
    model:'A right angle is one quarter turn. Two make a half turn, and three make a three-quarter turn. Clockwise follows the clock. Anticlockwise goes the other way.',
    guided:[compass('up',1,'clockwise'), compass('up',1,'anticlockwise'), compass('right',2,'clockwise'), rightAngles('a half',2)],
    check:[...allTurns('up'), rightAngles('a quarter',1), rightAngles('a three-quarter',3)],
    retry:[...allTurns('down'), rightAngles('a three-quarter',3), rightAngles('a half',2)],
  },
  {
    id:'G2-M15-L04', unitId:'M15', short:'Program and fix robot commands', title:'Robot Delivery Code', type:'math-practice',
    art:['🤖','📦','➡️'],
    intro:'Write the command list for a delivery robot. Test it one command at a time and fix any wrong moves.',
    model:'Turn the robot a quarter turn anticlockwise while it is facing up. It stays in the same square and ends up facing left. Move forward two squares to the west.',
    guided:[code(position(3,3),position(1,3,3),[turn(-1),move('forward',2)],[move('forward',2),turn(-1),turn(1)]),
      code(position(2,3),position(3,3,1),[turn(1),move('forward',1)],[move('forward',1),turn(1),turn(-1)],[],
        [move('forward',1),turn(1)],'Fix the two commands already in the list.'),
      distinguish('Which command changes only the way the robot faces?','Turn a quarter turn.','Move one square forward.')],
    check:[code(position(2,3),position(4,4,1),[turn(2),move('forward',1),turn(-1),move('forward',2)],
      [move('forward',2),turn(-1),move('forward',1),turn(2),turn(1)],[2,-1]),
      distinguish('Which command changes the robot’s square?','Move two squares forward.','Turn a half turn clockwise.')],
    retry:[code(position(2,1),position(1,3,3),[turn(-2),move('forward',2),turn(1),move('forward',1)],
      [turn(1),move('forward',2),turn(-2),move('forward',1),turn(-1)],[-2,1]),
      distinguish('What happens when the robot turns in place?','The arrow turns and the square stays the same.','The robot moves into another square.')],
  },
];
