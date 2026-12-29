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
const route = (move, steps) => {
  const end = followCommand(start, { move, steps });
  const goal = markers.find(place => place.x === end.x && place.y === end.y);
  return withPicture(ask(`Move the robot ${steps} ${steps === 1 ? 'square' : 'squares'} ${move}. Where does it stop?`,
    goal.name, 'The robot’s arrow points up. Moving forwards goes up the map.', markers.map(place => place.name)), 'routeFigure', { start, markers });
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
const ages = [5, 6, 7].map(age => `${age} years old`);
const countAge = (values, target) => {
  const cards = values.map(value => value - 5);
  return countCards(ask(`How many of these pretend birthday cards say ${ages[target - 5]}?`,
    values.filter(value => value === target).length, 'Sort by age. Count only the cards with the chosen age.'),
    ages.map((label, i) => [label, String(i + 5)]), cards);
};
const compareAges = (counts, i) => withPicture(ask('Which age group has the most pretend cards?', ages[i],
  'Compare the three counts.', ages), 'dataFigure',
  { kind: 'pictures', rows: ages.map((age, j) => [age, '🎂', counts[j]]) });
const readAge = (name, age) => ask(`A pretend birthday card says “${name} is ${age} years old.” What age goes in ${name}’s record?`,
  age, 'Copy the number from the birthday card.');
const band = (toy, n) => ask(`The ${toy} is ${n} cm tall. Which group should its height card go in?`,
  ['3 to 4 cm', '5 to 6 cm', '7 to 8 cm'][Math.floor((n - 3) / 2)],
  'Find the group that includes the height on the card.', ['3 to 4 cm', '5 to 6 cm', '7 to 8 cm']);
const height = (toy, n) => withPicture(ask(`Read the ruler to find the height of the ${toy}. How many centimetres tall is it?`,
  n, 'Start at zero, then read the mark level with the top.'), 'measurePicture', { kind: 'ruler', picture: { length: n, direction: 'vertical' } });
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
      [relative('to the right of', 'Tree'), relative('directly above', 'Cottage'), relative('to the left of', 'Pond')],
      [turn(0, 1), turn(1, -1), turn(3, 1), turn(2, -1)],
      [boxShape('square', 'Square', -30), boxShape('rectangle', 'Rectangle', 34), boxShape('square', 'Square', 15),
        ask('Kemi drew two sides of a triangle. How many more sides must she draw to close it?', '1', 'A triangle has three sides.', ['1','2','3']),
        ask('Join two equal squares along a whole side. What do you make?', 'Long rectangle', 'Look around the outside.', ['Long rectangle','Circle','Triangle'])],
      [ask('Ada draws round a side of a pyramid that goes up to the tip. What shape does she draw?', 'Triangle', 'Follow the three sides of the face.', ['Pyramid','Square','Triangle']),
        ask('Chidi traces one face of a cube. What is the print?', 'Square', 'Trace just one face.', ['Cube','Square','Circle']),
        ask('Ada traces the flat end of a tin. Which shape does she draw?', 'Circle', 'Follow the edge of the flat end.', ['Cylinder','Circle','Triangle'])],
      [route('forward', 2), route('backward', 2), route('left', 1), route('right', 1)],
      [turn(1, 2), turn(2, -2), turn(3, 2)],
      [turn(0, 3), turn(1, -3), turn(3, 3)],
      [turn(0, -4), turn(2, 4), turn(3, -4)],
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
      [readAge('Ada', 5), readAge('Tobi', 6), readAge('Mina', 7)],
      [compareAges([4, 2, 1], 0), compareAges([1, 4, 2], 1), compareAges([2, 1, 4], 2)],
      [height('toy robot', 5), height('toy bear', 7), height('toy duck', 4)],
      [band('rabbit', 3), band('cat', 6), band('dinosaur', 8)],
      [compareStory(7, 5, 'crackers'), compareStory(8, 4, 'grapes'), compareStory(6, 5, 'berries')],
      [record('doll', 6), record('toy truck', 4), record('robot', 8)],
    ],
  },
];
