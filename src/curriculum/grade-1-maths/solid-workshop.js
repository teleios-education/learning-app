const step=(title,text,scene)=>({title,text,scene});
export const names={cube:'Cube',cuboid:'Other cuboid',sphere:'Sphere',cylinder:'Cylinder',pyramid:'Pyramid'};
export const facts={
  cube:'All 6 faces are squares.',
  cuboid:'The ends are squares, but the long sides are rectangles.',
  cylinder:'There are two flat circles and a curved side.',
  sphere:'It curves all the way round. It has no flat faces.',
  pyramid:'The triangle faces meet at one point.',
};
const sort=(shape,object,view)=>({kind:'sort',shape,view,object,
  prompt:object?'Which shape is this '+object+'? Tap the name or drag the solid to it.':
    'Sort this solid. Tap its name or drag it to its name.'});
const pick=(models,answer,prompt,hint,view)=>({kind:'pick',models,answer,prompt,hint,view});
const boxes=(view,models)=>pick(models,'cube','Which box is a cube? Tap the box.','Look at every face. One square end is not enough.',view);
const home=(view,models,object,shape)=>pick(models,shape,'Find a '+object+' at home or imagine one. Which model looks like it? Say another example aloud.','Think about its flat parts and curved parts.',view);
export const solidStudio={
  id:'M13-L073',title:'Box, Ball or Pyramid?',short:'Box, Ball or Pyramid?',art:['🎲','⚽','📦'],type:'solid-workshop',
  intro:'Help Ada sort the shapes at home.',model:'Turn each solid and look at all its sides.',
  teaching:[
    step('Hold a shape','A drawing of a square is flat. You can pick up a box and turn it around. The box is a solid shape. Tap Turn.','flat'),
    step('A Ludo die is a cube','A flat side is called a face. A cube has 6 square faces. Tap Turn to see the other 3 faces.','cube'),
    step('Two kinds of box','Both boxes have a square end. Tap Turn. A cube is a special cuboid. All its faces are squares. Choose “Other cuboid” for a long box.','boxes'),
    step('A milk tin is a cylinder','Feel the two flat, round ends of a tin. The side between them curves. Tap Turn to see the other end.','cylinder'),
    step('A football is a sphere','A sphere is round all over. Turn it as much as you like. You will never find a flat face.','sphere'),
    step('A pyramid has a tip','A triangle is flat. A pyramid is solid. Its triangle faces meet at a point. Tap Turn to see a shorter pyramid.','pyramid'),
    step('Look around your home','Ada found a ball and a long carton. Which is a sphere? Tap Show names to check. Can you find another solid at home?','home'),
  ],
  guided:[sort('cube','Ludo die',0),sort('cuboid','carton',1),boxes(0,['cube','cuboid']),
    sort('cylinder','milk tin',0),sort('sphere','football',1),sort('pyramid','tall model',0),
    pick(['triangle','pyramid'],'pyramid','Which one is a solid pyramid? Tap it.','Look for several triangle faces that meet at a tip.',2),
    home(0,['sphere','cuboid'],'shoe box','cuboid')],
  check:[sort('pyramid',null,2),sort('cuboid',null,2),sort('sphere',null,2),sort('cube',null,2),sort('cylinder',null,2),
    boxes(1,['cuboid','cube']),home(1,['sphere','cylinder','cube'],'closed food tin','cylinder')],
  retry:[sort('pyramid',null,3),sort('cuboid',null,3),sort('sphere',null,3),sort('cube',null,3),sort('cylinder',null,3),
    boxes(3,['cube','cuboid']),home(3,['cuboid','cube','sphere'],'tennis ball','sphere')],
};
export const prints={cylinder:'Circle',cube:'Square',cuboid:'Long rectangle',base:'Square',side:'Triangle'};
const predict=(shape,object,view)=>({kind:'print',shape,view,prompt:'What shape will the '+object+' leave on the paper? Choose the print.'});
const pair=(models,view)=>({kind:'pair',models,view,prompt:'Which two solids can make a square print? Tap both. Then tap Check.'});
const reason=(object,options,view)=>({kind:'reason',view,shape:'sphere',options,answer:'It has no flat face.',
  prompt:'Why can’t we trace a flat face on this '+object+'? Choose a reason.'});
export const printing={
  id:'M13-L117',title:'Shape Printing Workshop',short:'Shape Printing Workshop',type:'solid-workshop',art:['🥫','✏️','📄'],
  intro:'Make shape prints with Ada.',model:'Look at the flat face that touches the paper.',
  teaching:[
    step('Draw round a milk tin','Stand the tin on paper. Draw round the bottom. Lift the tin. The tin is a cylinder. Its print is a circle.','cylinder'),
    step('A block on paper','This cube has square faces. What will we see when we lift it? Try it. Each face makes a square.','cube'),
    step('Turn the carton','Trace the long face of this box. Lift it to see a long rectangle. Tap Turn to stand the box on its end. What will the new print be?','cuboid'),
    step('One pyramid, two prints','Start with the square bottom of this pyramid. After you lift it, tap Turn. Now a triangle touches the paper. Try that face too.','base'),
    step('The same print','Two different solids can leave the same print. Look at the bottom of the cube and the bottom of this pyramid. Tap Show prints.','pair'),
    step('What about a ball?','A ball looks round like a circle. But it curves all over. It has no flat face to put on the paper. Try the tin instead.','sphere'),
  ],
  guided:[predict('cylinder','milk tin',0),predict('cube','toy block',0),predict('cuboid','long side of the carton',0),
    predict('base','bottom of the pyramid',0),predict('side','side of the pyramid',0),
    pair(['cube','cylinder','base'],0),reason('ball',['It has no flat face.','It is too small.'],0)],
  check:[predict('cylinder','short tin',2),predict('cube','wooden cube',2),predict('cuboid','long face of the pencil box',2),
    pair(['sphere','base','cube','cylinder'],2),reason('orange',['It has two flat ends.','It has no flat face.','It is too big.'],2)],
  retry:[predict('cylinder','tall tin',3),predict('cube','sugar cube',3),predict('cuboid','side of the gift box',3),
    pair(['cylinder','cube','sphere','base'],3),reason('marble',['It has no flat face.','It is too shiny.','It has a square bottom.'],3)],
};
