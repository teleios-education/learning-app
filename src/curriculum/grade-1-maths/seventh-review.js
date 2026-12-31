import { ask } from './review-questions.js';
import { clockNumbers, island } from './treasure.js';

const near = n => [n-1,n,n+1];
const art = (prompt,answer,hint,geometry,options=near(answer)) =>
  ({...ask(prompt,answer,hint,options),scene:{geometry}});
const name = shape => shape[0].toUpperCase()+shape.slice(1);
const flatNames = ['Square','Long rectangle','Triangle','Circle'];
const solidNames = ['Sphere','Cylinder','Cube','Cuboid','Pyramid'];
const labels = ['A','B','C'];

function flat([shape,angle]) {
  return art('What is the name of this flat shape?',shape==='rectangle'?'Long rectangle':name(shape),
    'Look at the sides and corners. Turning a shape does not change its name.',{shape,angle},flatNames);
}

function chooseSquare(index) {
  return art('Which card shows a square?',labels[index],
    'A square has four equal sides and four square corners.',
    {cards:labels.map((_,i)=>({shape:i===index?'square':'rectangle',angle:[30,-18,45][i]}))},labels);
}

function sort([shape,other,index]) {
  return art(`Find the small ${shape}. Which card is it on?`,labels[index],
    `Look for the two ${shape}s. Pick the smaller one.`,
    {cards:labels.map((_,i)=>({shape:i===(index+1)%3?other:shape,small:i!==(index+2)%3}))},labels);
}

function closeTriangle(missing) {
  const ends = labels.filter((_,i)=>i!==missing);
  return {...ask('Finish the triangle. Tap the two dots that need a line between them.',
    ends.join(' and '),'Find the two dots that have only one line touching them.'),triangle:missing};
}

function join([shape,answer]) {
  return art('Imagine sliding the pieces together. What shape will they make?',answer,
    'Look at the outside edges after the pieces meet.',{join:shape},['Square','Long rectangle','Triangle']);
}

function solid(shape) {
  const hints={sphere:'It is round like a ball.',cube:'All six faces are squares.',cuboid:'It looks like a long box.',
    cylinder:'It has two flat circles and a curved side.',pyramid:'The triangle faces meet at a point.'};
  return art('What is the name of this solid shape?',name(shape),hints[shape],{shape},solidNames);
}

function print([shape,face,answer]) {
  return art(`Press ${face} onto paper. What shape will it print?`,answer,
    `Trace just the flat face. It makes a ${answer.toLowerCase()}.`,{shape},flatNames);
}

function cube(index) {
  return art('Which solid has six square faces?',labels[index],'A cube has a square on every side.',
    {cards:labels.map((_,i)=>({shape:['cube','cuboid','pyramid'][(i-index+3)%3]}))},labels);
}

function stand([object,index]) {
  return art(`Which way should you put the ${object} so it can hold a block on top?`,labels[index],
    'Stand it on a flat end. The other flat end can hold a block.',
    {cards:[0,1,2].map(i=>({shape:'cylinder',tilt:i===index?0:i===(index+1)%3?90:40}))},labels);
}

function roll(index) {
  return art('Which object can roll down a slope on its curved surface?',labels[index],
    'A ball has a curved surface all around it.',
    {cards:labels.map((_,i)=>({shape:['sphere','cube','pyramid'][(i-index+3)%3]}))},labels);
}

function position([place,answer,icons]) {
  return art(`Which toy is ${place} the ball?`,answer,'Find the ball first. Then look at the toy beside it.',
    {icons},['Bear','Car','Rabbit']);
}
function countBears([inside,outside]) {
  return art('One bear moves into the box. How many bears are there altogether now?',inside+outside,
    `Count both groups. ${inside} plus ${outside} makes ${inside+outside}. No bear left the game.`,{inside,outside});
}
function places([count,fromRight]) {
  const answer=count+1-fromRight;
  return art(`Find the ${['','first','second','third','fourth'][fromRight]} toy from the right. What number is it from the left?`,
    answer,'Keep your finger on that toy. Count from the left, starting at 1.',{count},near(answer));
}
function distance([first,last]) {
  return art(`Start on toy 1. How many more steps does it take to reach toy ${last} than toy ${first}?`,
    last-first,`Toy ${first} takes ${first-1} steps. Toy ${last} takes ${last-1}. Count the extra steps.`,
    {count:last,numbered:true});
}
function drive([forward,back]) {
  return art(`Go forwards ${forward} squares. Go back ${back}. How many squares ahead of the start are you now?`,
    forward-back,`Take ${back} away from ${forward}. You walked ${forward+back} steps in all.`,
    {forward,back},[forward-back,forward,forward+back]);
}

function face([start,turn]) {
  const names=['Tree','Door','Chair','Window'];
  return art(`Turn the arrow a quarter turn to the ${turn>0?'right':'left'}. What will it point to?`,
    names[(start+turn+4)%4],'Move round the circle by one space. Stay in the middle.',{start,turns:0},names);
}
function remaining(n) {
  return art(`You made ${n} quarter ${n===1?'turn':'turns'} to the right. How many more quarter turns make a whole turn?`,
    4-n,`Four quarters make one whole turn. Count the blue parts.`,{start:0,turns:n},[1,2,3]);
}
function shorter([from,to]) {
  const clockwise=(to-from+4)%4;
  return art(`Go from ${clockNumbers[from]} to ${clockNumbers[to]}. Which way takes fewer quarter turns?`,
    clockwise===2?'Same both ways':clockwise===1?'Clockwise':'Anticlockwise',
    `Clockwise takes ${clockwise}. Anticlockwise takes ${4-clockwise}.`,{from,to},['Clockwise','Anticlockwise','Same both ways']);
}
const routes = [
  island,
  {start:12,face:1,pond:9,goal:10,short:'FFLF',long:'LFFFRFFRFF'},
  {start:12,face:1,pond:5,goal:10,short:'FFLF',long:'LFRFF'},
];
const steps = path => path.split('F').length-1;
function saving(trail) {
  const a=steps(trail.short), b=steps(trail.long);
  return {...ask('How many steps does the purple path save compared with the green path?',b-a,
    `Purple takes ${a} steps. Green takes ${b}. Count each move to a new square. A turn adds no steps.`,[0,2,4]),trailFigure:trail};
}
function hunt(map) {
  const limit=steps(map.short);
  return {...ask(`Start facing ${['up','right','down','left'][map.face]}. Reach the chest in ${limit} steps. Avoid the water. Turn the arrow or step forwards.`,
    `${limit} steps`,'Turn on the same square. Follow the arrow when you step.'),hunt:{...map,limit}};
}

export const seventhReview = {
  id:'G1-Q07',units:['M13','M14'],title:'Review shapes, directions and turns',
  description:'Finish a triangle, turn an arrow and find treasure.',
  rounds:['Flat shapes','Solid shapes','Where are the toys?','Turns and treasure'],
  icons:['🔺','🧊','🧸','🗺️'],
  slots:[
    [['square',45],['triangle',112],['rectangle',-28],['circle',0]].map(flat),
    [0,1,2].map(chooseSquare),
    [['triangle','square',2],['circle','triangle',1],['square','circle',0]].map(sort),
    [0,1,2].map(closeTriangle),
    [['squares','Long rectangle'],['triangles','Square'],['halves','Square']].map(join),
    ['cube','sphere','cuboid','pyramid','cylinder'].map(solid),
    [0,1,2].map(cube),
    [['cylinder','the flat end of the tin','Circle'],['cube','a face of the cube','Square'],
      ['pyramid','a side that goes up to the tip','Triangle']].map(print),
    [['tin',0],['can',2],['drum',1]].map(stand),
    [0,1,2].map(roll),
    [['just left of','Bear',['🧸','⚽','🐰','🚗']],['just right of','Car',['🐰','⚽','🚗','🧸']],
      ['just left of','Rabbit',['🚗','🐰','⚽','🧸']]].map(position),
    [[2,4],[2,3],[1,3]].map(countBears),
    [[5,2],[6,4],[4,3]].map(places),
    [[2,5],[3,5],[2,6]].map(distance),
    [[4,2],[3,2],[4,1]].map(drive),
    [[0,1],[1,-1],[3,1],[2,1]].map(face),
    [1,2,3].map(remaining),
    [[3,2],[1,2],[3,1],[0,3]].map(shorter),
    [island,{start:12,face:1,pond:6,goal:7,short:'FFFLFF'},{start:15,face:3,pond:5,goal:4,short:'FFFRFF'}].map(hunt),
    routes.map(saving),
  ],
};
