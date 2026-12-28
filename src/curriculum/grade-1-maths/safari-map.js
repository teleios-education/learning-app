const match = (object, shape, options, face) => ({ kind: face ? 'trace' : 'match', object, shape, options, face });
const find = (shape, options, right) => ({ kind: 'find', shape, options, right });

export const shapeSafari = {
  id: 'M08-L038', title: 'Shape Safari at Home', short: 'Shape Safari at Home',
  type: 'home-shapes', art: ['🟠','📦','🥫'],
  intro: 'What shape will you see if you draw around a box?',
  model: 'A box is solid. Draw around its flat face to make a rectangle.',
  teaching: [
    { scene:'box', title:'A box you can hold', text:'This long box is a solid shape called a cuboid. Each flat side is called a face. What will I draw if I go around the front face?' },
    { scene:'print', title:'From solid to flat', text:'I put the front face on paper and draw around it. I lift the box. My drawing is a flat rectangle. It has 4 straight sides and 4 corners.' },
    { scene:'cube', title:'A cube makes a square', text:'This block is a cube. All 6 faces are squares. I draw around one face. My square has 4 equal sides and 4 corners.' },
    { scene:'triangle', title:'Count the corners', text:'Look at the front of this little flag. I count 3 straight sides and 3 corners. It is a triangle, even when I turn it.' },
    { scene:'tin', title:'A tin and a circle', text:'The whole tin is a cylinder. It has 2 flat, round ends and a curved side. I draw around one end to make a flat circle.' },
    { scene:'ball', title:'Can I trace a flat face?', text:'This ball is a sphere. It is round all over. It has no flat face. A circle is flat. A sphere is solid.' },
    { scene:'hunt', title:'Look at the shape', text:'A green square and a purple square are still squares. Look at the sides and corners. Can you spot a square at home?' },
  ],
  guided: [
    match('Long box','rectangle',['square','rectangle','circle'],'cuboid'),
    match('Toy block','square',['square','circle','triangle'],'cube'),
    match('Drinks can','cylinder',['cube','sphere','cylinder']),
    find('sphere',['Dice','Ball','Tin'],1),
  ],
  check: [
    match('Floor tile','square',['triangle','square','circle']),
    match('Door outline','rectangle',['rectangle','triangle','circle']),
    match('Bunting flag','triangle',['circle','rectangle','triangle']),
    match('Dice','cube',['cylinder','cube','sphere']),
    match('Cereal box','cuboid',['sphere','cylinder','cuboid']),
    match('Football','sphere',['sphere','cube','cylinder']),
    match('Food tin','cylinder',['sphere','cylinder','cuboid']),
    match('Tin lid','circle',['triangle','square','circle'],'cylinder'),
    find('cylinder',['Dice','Tin','Football'],1),
  ],
  retry: [
    match('Building block','square',['triangle','circle','square'],'cube'),
    match('Shoe box','rectangle',['triangle','rectangle','circle'],'cuboid'),
    match('Sandwich half','triangle',['square','triangle','rectangle']),
    match('Toy block','cube',['cube','sphere','cylinder']),
    match('Shoe box','cuboid',['cylinder','cuboid','sphere']),
    match('Orange','sphere',['cylinder','sphere','cube']),
    match('Battery','cylinder',['cylinder','cube','sphere']),
    match('Clock outline','circle',['circle','triangle','rectangle']),
    find('cylinder',['Orange','Toy block','Battery'],2),
  ],
};

const pattern = (unit, options) => ({ kind:'pattern', unit, options });
const position = (origin, toy, options, right, facing) => ({ kind:'position', origin, toy, options, right, facing });
const route = (origin, goal, moves) => ({ kind:'route', origin, goal, moves });
const turn = (origin, facing, goal) => ({ kind:'turn', origin, facing, goal });

export const robotMap = {
  id:'M08-L039', title:'Robot’s Home Map', short:'Robot’s Home Map',
  type:'home-robot', art:['🤖','🧭','🏡'],
  intro:'Help the robot find its teddy.',
  model:'Finish the pattern. Turn to face the teddy. Then move one square at a time.',
  teaching:[
    { scene:'repeat', title:'Find the part that repeats', text:'Hop, clap. These two actions repeat. I hop again. What comes next?' },
    { scene:'clap', title:'Clap comes next', text:'After each hop I clap. Pictures can repeat too. Look at the circle and the square. They repeat in the same order.' },
    { scene:'three', title:'Listen for three actions', text:'Hop, hop, clap. Now I do all three again. The two hops stay together.' },
    { scene:'beside', title:'Next to the robot', text:'The teddy is next to the robot on its left. I move the robot one square left to reach it.' },
    { scene:'left', title:'One step left', text:'Now they are together! A step moves the robot to a new square. The arrow shows the way it stepped.' },
    { scene:'above', title:'Above or below?', text:'The teddy is one square above the robot. To reach it I go up. To come back I go down.' },
    { scene:'behind', title:'Look at the arrow', text:'The robot faces up. The square above is in front of it. The teddy is in the square below, behind the robot.' },
    { scene:'before', title:'Which way should it turn?', text:'The robot faces up. The teddy is on its right. Watch the arrow as I turn the robot to the right.' },
    { scene:'after', title:'A quarter turn right', text:'The arrow now points right. The robot stayed on its square. It still needs to take one step.' },
    { scene:'reach', title:'One step forward', text:'I move one square in the direction of the arrow. The robot has reached the teddy!' },
  ],
  guided:[
    pattern(['circle','square'],['triangle','circle','square']),
    position(4,3,['Above','Next to','Below'],1),
    turn(0,'up',1),
    route(8,4,['left','up']),
  ],
  check:[
    pattern(['wave','stomp'],['stomp','clap','wave']),
    pattern(['triangle','square','square'],['square','triangle','circle']),
    position(4,1,['Below','Next to','Above'],2),
    position(4,7,['Behind','Next to','In front'],0,'up'),
    turn(6,'up',7),
    route(6,1,['up','right','up']),
  ],
  retry:[
    pattern(['clap','clap','step'],['clap','step','hop']),
    pattern(['circle','triangle','triangle'],['square','circle','triangle']),
    position(7,4,['Above','Below','Next to'],0),
    position(2,5,['In front','Behind','Next to'],1,'up'),
    turn(1,'right',4),
    route(2,7,['down','left','down']),
  ],
};
