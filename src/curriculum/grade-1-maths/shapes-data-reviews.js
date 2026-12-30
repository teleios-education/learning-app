import { directions, directionIndex, followCommand } from '../../features/lesson/activities/route-boards.js';
import { ask, countCards, then, withPicture } from './review-questions.js';

const flatNames = ['Square', 'Rectangle', 'Circle', 'Triangle'];
const solids = ['Cube', 'Cuboid', 'Cylinder', 'Sphere', 'Pyramid'];
const identify = (shape, label, options, view) => withPicture(
  ask('What shape is shown?', label, 'Look at the outline, sides or surfaces.', options),
  'shapeFigure', { shape, ...view },
);
const flat = (shape, label, angle) => identify(shape, label, flatNames, { angle });
const solid = (shape, label, reversed = false) => identify(shape, label, solids, { reversed });
const boxShape = (shape, label, angle) => withPicture(
  ask('This shape has four corners. Which name fits it best?', label,
    'Check whether all four sides are the same length.', ['Square', 'Rectangle']),
  'shapeFigure', { shape, angle },
);
const marker = (name, icon, x, y) => ({ name, icon, x, y });
const start = { x: 2, y: 2, facing: 0 };
const library = marker('Library', '📚', 2, 0);
const tree = marker('Tree', '🌳', 1, 2);
const cottage = marker('Cottage', '🏡', 2, 4);
const pond = marker('Pond', '💧', 3, 2);
const markers = [library, tree, cottage, pond];
const route = facing => {
  const robot = {...start, facing};
  const stops = directions.map((_,i)=>marker(markers[i].name, markers[i].icon, [2,3,2,1][i], [1,2,3,2][i]));
  const end = followCommand(followCommand(robot,{move:'forward',steps:2}),{move:'backward',steps:1});
  const goal = stops.find(place=>place.x===end.x && place.y===end.y);
  return withPicture(ask(`The robot faces ${directions[facing]}. Go forwards two squares. Go back one square. Where does it stop?`,
    goal.name,'The arrow points forwards. Go back the other way.',stops.map(place=>place.name)), 'routeFigure', {start:robot,markers:stops});
};
const relative = (position, answer) => withPicture(ask(`The robot is ${position} which place?`, answer,
  'Find the robot in the middle first. Use the other places to check the clue.', markers.map(place => place.name)),
  'routeFigure', { start, markers });
const turn = (facing, steps) => {
  const turnSize = ['quarter', 'half', 'three-quarter', 'whole'][Math.abs(steps) - 1];
  return withPicture(ask(`The robot faces ${directions[facing]}. Make a ${turnSize} turn ${steps > 0 ? 'clockwise' : 'anticlockwise'}. Which way does it face now?`,
    directions[directionIndex(facing + steps)], 'Stay on the same square. Move the arrow one direction for each quarter turn.', directions),
    'routeFigure', { start: { ...start, facing } });
};
const clockTurn=(from,n)=>{
  const numbers=['12','3','6','9'];
  const size=['quarter','half','three-quarter','whole'][Math.abs(n)-1];
  return ask(`Start at ${numbers[from]}. Make a ${size} turn ${n>0?'clockwise':'anticlockwise'}. Which number do you reach?`,
    numbers[directionIndex(from+n)],'Clockwise goes from 12 to 3. Anticlockwise goes from 12 to 9.',numbers);
};
const mapTurn=(facing,d)=>{
  const robot={...start,facing};
  const first=followCommand(robot,{move:'forward',steps:1});
  const end=followCommand(followCommand(first,{turn:d}),{move:'forward',steps:1});
  const stops=[marker('Tree','🌳',1,1),marker('Pond','💧',3,1),marker('Cottage','🏡',3,3),marker('Library','📚',1,3)];
  const goal=stops.find(p=>p.x===end.x&&p.y===end.y);
  return withPicture(ask(`Face ${directions[facing]}. Step forwards once. Turn a quarter to the ${d>0?'right':'left'}. Step forwards once. Where are you?`,
    goal.name,'Stay on the same square when you turn. Then follow the arrow.',stops.map(p=>p.name)),
    'routeFigure',{start:robot,markers:stops});
};
const ages = [5, 6, 7].map(age => `${age} years old`);
const countAge = (values, target) => {
  const cards = values.map(value => value - 5);
  return countCards(ask(`How many of these pretend birthday cards say ${ages[target - 5]}?`,
    values.filter(value => value === target).length, 'Sort by age. Count only the cards with the chosen age.'),
    ages.map((label, i) => [label, String(i + 5)]), cards);
};
const band = (toy, n) => ask(`The ${toy} is ${n} cm tall. Which group should its height card go in?`,
  ['3 to 4 cm', '5 to 6 cm', '7 to 8 cm'][Math.floor((n - 3) / 2)],
  'Find the group that includes the height on the card.', ['3 to 4 cm', '5 to 6 cm', '7 to 8 cm']);
const bandsFor = (objects, n) => then(
  withPicture(ask(`Which toy is ${n} cm tall?`, objects.find(([, , value]) => value === n)[0],
    'Read the height beside each toy. All heights start at the floor.', objects.map(([name]) => name)),
    'dataFigure', { kind: 'table', rows: objects.map(([name, icon, h]) => [`${name} (cm)`, icon, h]) }),
  band(objects.find(([, , value]) => value === n)[0], n),
);
const compareStory = (a, b, things) => then(
  ask(`One plate has ${a} ${things}. Another has ${b}. How many more are on the first plate?`, a - b, 'Match the amounts in pairs. Count the ones without partners.'),
  ask('Which picture helps you show the difference?', 'Two rows with items lined up in pairs',
    'Look for a picture that lets you see what is left over.', ['Two rows with items lined up in pairs', 'One pile with all the items mixed', 'A clock with two hands']),
);
const picnic = (object, a, b) => ask(`A picnic space is ${a} blocks long. The ${object} is ${b} blocks long. Does it fit?`,
  b === a ? 'It fits exactly' : b < a ? 'It fits with room left' : 'It is too long',
  'Both lengths use the same size blocks. Compare the numbers.',
  ['It fits exactly', 'It fits with room left', 'It is too long']);
const record = (toy, n) => withPicture(ask(`Measure the ${toy} on the ruler. Which label should go on its height card?`,
  `${n} cm`, 'Read the number at the top and copy the unit shown beside the ruler.', [`${n} cm`, `${n + 1} cm`, `${n} blocks`]),
  'measurePicture', { kind: 'ruler', picture: { length: n, direction: 'vertical' } });

const markedSet=(a,b)=>withPicture(ask('One dot stands for one toy. How many dots do we need for all these toys?',a+b,
  'Touch each toy once. Count both kinds.'),'recordFigure',{items:['Ball','Doll'],counts:[a,b],objectsOnly:true});
const voteRow=(a,b,i)=>withPicture(ask('How many dots belong beside '+['Mango','Pear','Apple'][i]+'? Each card shows one vote.',[a,b,0][i],
  'Only count the cards for that fruit.'),'recordFigure',{items:['Mango','Pear','Apple'],counts:[a,b,0],objectsOnly:true});
const findError=(n,k)=>withPicture(ask('Check the '+n+' books against the dots. What should you do?',n>k?'Add one dot':'Remove one dot',
  'Match each book to one dot.', ['Add one dot','Remove one dot','Keep the dots']),'recordFigure',
  {items:['Book'],counts:[k],original:[n],key:'● means one book'});
const snackGraph=(a,b,prompt,answer,vertical=false)=>withPicture(ask(prompt,answer,'Use the key. Each friend voted once.'),
  'recordFigure',{items:['Mango','Pear'],counts:[a,b],title:'Picnic votes',key:'● means one vote',vertical});
export const shapesDataReviews = [
  {
    id: 'G1-Q07', units: ['M13', 'M14'], title: 'Review shapes, directions and turns',
    slots: [
      [flat('triangle', 'Triangle', 30), flat('square', 'Square', 45), flat('rectangle', 'Rectangle', -28), flat('circle', 'Circle'),
        ask('Ada needs a small shape with three straight sides. Which piece should she pick?', 'Small triangle',
          'Check the size and the shape.', ['Big triangle', 'Small square', 'Small triangle'])],
      [solid('cube', 'Cube', true), solid('cuboid', 'Cuboid'), solid('pyramid', 'Pyramid', true),
        solid('cylinder', 'Cylinder'), solid('sphere', 'Sphere'), solid('cylinder', 'Cylinder', true),
        ask('Which box has six square faces?', 'Cube', 'Look at every face.', ['Long carton','Cube','Pyramid']),
        withPicture(ask('How can Ada put a tin on the table so it can hold a block on top?', 'Stand it on a flat end.', 'Find a flat top for the block.', ['Lay it on its curved side.','Stand it on a flat end.']),
          'shapeFigure', {views:[{shape:'cylinder',reversed:true},{shape:'cylinder'}]})],
      [relative('to the right of', 'Tree'), relative('directly above', 'Cottage'), relative('to the left of', 'Pond'),
        ask('Teddy is above the box. There is a gap. Is he touching the box?', 'No', 'Look for the space under Teddy.', ['Yes','No']),
        ask('Two bears are inside the box. Four are outside. One moves inside. How many bears are there altogether?', '6', 'One bear changed places. Count all the bears.', ['3','6','7'])],
      [turn(0, 1), turn(1, -1), turn(3, 1), turn(2, -1),
        ask('Six drums are in a row. Which drum is second from the right? Count from the left.', 'Fifth', 'Find the second drum from the right. Count up to it from the left.', ['Second','Fourth','Fifth']),
        ask('Start on the first toy. It takes 1 step to the second toy and 4 steps to the fifth. How many more steps to the fifth toy?', '3', 'Match one step. Count the extra steps.', ['3','4','5'])],
      [boxShape('square', 'Square', -30), boxShape('rectangle', 'Rectangle', 34), boxShape('square', 'Square', 15),
        ask('Kemi drew two sides of a triangle. How many more sides must she draw to close it?', '1', 'A triangle has three sides.', ['1','2','3']),
        ask('Join two equal squares along a whole side. What do you make?', 'Long rectangle', 'Look around the outside.', ['Long rectangle','Circle','Triangle'])],
      [ask('Ada draws round a side of a pyramid that goes up to the tip. What shape does she draw?', 'Triangle', 'Follow the three sides of the face.', ['Pyramid','Square','Triangle']),
        ask('Chidi traces one face of a cube. What is the print?', 'Square', 'Trace just one face.', ['Cube','Square','Circle']),
        ask('Ada traces the flat end of a tin. Which shape does she draw?', 'Circle', 'Follow the edge of the flat end.', ['Cylinder','Circle','Triangle'])],
      [...[0,1,2,3].map(route),
        ask('The van goes 4 squares left and 2 back. How many moves did it make?', '6', 'Count each move, even on the way back.', ['6','2','7']),
        ask('The van goes 4 squares left and 2 back. How many squares left of the start is it now?', '2', 'Each move back undoes one move to the left.', ['6','2','7'])],
      [...[1,2,4].map(n=>ask('Stay on one spot. Make '+(n===1?'one quarter turn':n+' quarter turns')+' to the right. What have you done?',
        ({1:'A quarter turn',2:'A half turn',4:'A whole turn'})[n], 'Count the parts of a circle. Four parts take you all the way round.',
        ['A quarter turn','A half turn','A whole turn','A step forward'])),
        ...[1,2,3].map(n=>ask('Ada turns right '+(n===1?'one quarter turn':n+' quarter turns')+'. How many more quarter turns to the right make a whole turn?',
          String(4-n),'Count up to four from the parts Ada has turned.', ['1','2','3','4']))],
      [clockTurn(2,3),clockTurn(1,-3),clockTurn(3,1),clockTurn(0,-2),clockTurn(1,4),
        ask('From 9 to 6 takes 3 quarter turns clockwise and 1 anticlockwise. How many quarter turns do you save going anticlockwise?', '2', 'Match one quarter on each path. Count the extra quarters.', ['1','2','3']),
        ask('From 6 to 12, which way takes fewer quarter turns?', 'Both are equal', 'Try a half turn each way.', ['Clockwise','Anticlockwise','Both are equal'])],
      [mapTurn(2,-1),mapTurn(1,1),mapTurn(0,-1),mapTurn(3,-1),mapTurn(0,1),
        withPicture(ask('Walk 2 steps up. Turn right. Walk 2 more steps. The green path takes 6 steps. How many steps does the purple path save?', '2',
          'Count only walking steps. Compare your total with 6.', ['1','2','4']), 'trailFigure',{start:12,face:0,goal:6,pond:9,short:'FFRFF',long:'FFFRFFRF'}),
        withPicture(ask('Which path takes fewer steps to reach the treasure?', 'Both are equal',
          'Count each new square on each path. A turn adds no steps.', ['Purple','Green','Both are equal']), 'trailFigure',{start:12,face:0,goal:6,pond:9,short:'FFRFF',long:'RFFLFF'})],
    ],
  },
  {
    id: 'G1-Q08', units: ['M15', 'M16'], title: 'Review sorting information and solving problems',
    slots: [
      [countAge([5, 6, 6, 7, 5, 6], 6), countAge([6, 7, 5, 7, 6, 7], 7), countAge([5, 7, 7, 5, 6, 7], 5)],
      [bandsFor([['Bear', '🧸', 6], ['Robot', '🤖', 7], ['Duck', '🦆', 3]], 7),
        bandsFor([['Rabbit', '🐰', 4], ['Bear', '🧸', 7], ['Dinosaur', '🦖', 8]], 4),
        bandsFor([['Cat', '🐱', 5], ['Bear', '🧸', 4], ['Elephant', '🐘', 6]], 5)],
      [then(ask('Four toy cars are parked. Three more arrive. How many cars are parked now?', 7, 'Join the two groups.'),
        ask('Which drawing can show the answer?', 'Join four counters and three counters', 'One counter can stand for one car.',
          ['Join four counters and three counters', 'Draw one line to measure a car', 'Draw a clock face'])),
      then(ask('Share 12 strawberries equally among 3 guests. How many does each get?', 4, 'Deal one berry to each guest at a time.'),
        ask('Which drawing shows the shares?', 'Three plates with four berries on each', 'Every plate gets the same number.',
          ['Three plates with four berries on each', 'One plate with all twelve berries', 'A ruler showing twelve centimetres'])),
      then(ask('A frog is on stone 8. It hops back 3 stones. Where does it land?', 5, 'Count back three spaces from eight.'),
        ask('Which picture would show the hops?', 'A numbered path', 'Use a path with the stones in number order.',
          ['A numbered path', 'A picture of two clocks', 'A drawing of four equal quarters']))],
      [picnic('ribbon', 5, 5), picnic('mat', 6, 4), picnic('banner', 4, 6)],
      [markedSet(2,3),markedSet(1,2),markedSet(4,2)],
      [voteRow(3,1,2),voteRow(2,3,1),voteRow(4,2,0)],
      [findError(4,3),findError(3,4),findError(2,1)],
      [snackGraph(5,3,'How many fewer votes did pear get than mango?',2),
        snackGraph(2,4,'How many friends voted altogether?',6,true),
        snackGraph(4,2,'One friend switches from mango to pear. How many pear votes will there be?',3)],
      [compareStory(7, 5, 'crackers'), compareStory(8, 4, 'grapes'), compareStory(6, 5, 'berries')],
      [record('doll', 6), record('toy truck', 4), record('robot', 8)],
    ],
  },
];
