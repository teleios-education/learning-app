import { as, pick, together, written } from './practice.js';

const lab = (kind, data) => as('geometry-lab', { kind, ...data });
const flat = (shape,angle = 0) => lab('name', { shape,angle,options:['square','rectangle','circle','triangle','pentagon','hexagon'] });
const solids = ['cube','cuboid','cylinder','sphere','cone','pyramid','prism'];
const solid = shape => lab('name',{ shape,options:solids });
const shade = rows => lab('mirror',{ rows });
const mirrorLine = rows => lab('mirror-line',{ rows });
const print = (shape,face) => lab('print',{ shape,face });
const count = (shape,feature) => lab('box',{ shape,feature });
const corners = (shape,angle,solid) => lab('corners',{ shape,angle,solid });
const triangle = (target,points) => lab('triangle',{ target,points });
const property = (prompt,answer,options,shape,hint = 'Use the properties you can see: flat faces, curved surfaces, edges or corners.') => ({
  ...pick(prompt,'',answer,options,hint), shapeFigure:{ shape },
});
const shapeCount = (shape,what,answer,angle = 0) => ({
  ...written(`Count the ${what}. Write the number.`, '', answer, 'Trace the outline one side or corner at a time.'),
  shapeFigure:{ shape,angle },
});
const propertyTable = { cube:[6,12,8,0], cuboid:[6,12,8,0], cylinder:[2,2,0,1], sphere:[0,0,0,1] };
const faceFacts = shape => together(...propertyTable[shape].map((answer,i) => ({
  ...written(`How many ${['flat faces','edges','vertices (corners)','curved surfaces'][i]} does this solid have? Write the number.`,
    '', answer,'Look all around the solid. A face is flat, an edge joins surfaces, and a vertex is a corner.'),
  shapeFigure:{ shape },
})));
const sort = (entries, groups, instruction, hint) => lab('sort',{ cards:entries.map(([shape,group,angle]) => ({shape,group,angle})),groups,instruction,hint });
const flatSort = entries => sort(entries, ['Three sides','Four sides','More than four straight sides','Curved boundary'],
  'Sort the flat cards by their outlines. Count the straight sides or look for a curved boundary, then tap a group.',
  'Trace along the outside. Count each straight side once or look for a curve.');
const solidSort = entries => sort(entries, ['Flat shapes','Solid shapes'],
  'Sort the museum cards into flat shapes and solid shapes. Tap the group where each card belongs.',
  'A flat shape is an outline. A solid could stand on the table and you could see it from different sides.');
const surfaceSort = entries => sort(entries,['Has a curved surface','Only flat faces'],
  'Sort the solids by their surfaces. Look for a curved part or flat faces, then tap a group.',
  'Does any surface curve, even if the solid also has a flat end?');
const mirrorChoice = (left,candidates,correct) => ({
  ...pick('Which picture matches across the vertical line?', '', correct,['A','B','C'],
    'Check each shaded square on the left. The match has to be the same distance from the line.'),
  shapeFigure:{ mirror:candidates.map((right,i) => ({ left,right,label:'ABC'[i] })) },
});
const faceShape = (shape,target,choices) => property(
  shape === 'pyramid' ? 'What shape could a sloping face print?' : 'What shape could a flat face of this solid print?',
  target,choices,shape,'Look at the outline of one flat face of the solid.');
const sameBox = property('How do the faces of a cube differ from the faces of a cereal box?',
  'All six cube faces are equal squares.', ['All six cube faces are equal squares.','A cube has only four faces.','Every cereal box face is a circle.'],'cube');
const rightShape = property('Why is this a right triangle?', 'One corner fits a square corner tool.',
  ['It has four sides.','Every side must have the same length.','One corner fits a square corner tool.'],'rightTriangle');

export const m14 = [
  {
    id:'G2-M14-L01', unitId:'M14', short:'Name flat shapes and count sides', title:'Shape Detective', type:'math-practice',
    art:['🔺','🟩','🔍'],
    intro:'Turn picture cards and look closely at their outlines. Name each shape and sort cards by the shapes’ sides.',
    model:'A square stays a square when you turn it. A triangle has three straight sides. A quadrilateral has four straight sides. A polygon is a closed flat shape made of straight sides.',
    guided:[flat('square',35), flat('triangle',-32), flatSort([['circle',3],['triangle',0,20],['rectangle',1,22],['hexagon',2]])],
    check:[flat('square',45), flat('rectangle',28), flat('circle'), flat('triangle',71), flat('pentagon',33),
      shapeCount('pentagon','straight sides',5,33),
      property('Is a pentagon a polygon?', 'Yes. Its outline closes and all its sides are straight.',
        ['Yes. Its outline closes and all its sides are straight.','No. A polygon must have four sides.'],'pentagon')],
    retry:[flat('rectangle',-34), flat('triangle',-51), flat('square',-25), flat('circle'), flat('pentagon',-42),
      shapeCount('pentagon','corners',5), shapeCount('rectangle','straight sides',4,-30)],
  },
  {
    id:'G2-M14-L02', unitId:'M14', short:'Draw triangles and find right angles', title:'Corner Checker', type:'math-practice',
    art:['📐','✏️','🔺'],
    intro:'Join dots to draw triangles. Use the idea of a square-corner tool to spot right angles.',
    model:'A triangle joins three dots with straight sides. The dots must not all lie on the same line. A right angle fits the square corner of a piece of paper.',
    guided:[triangle('tall triangle',[[32,79],[50,17],[69,79],[50,79]]),
      triangle('triangle with two equal sides',[[21,75],[50,25],[79,75],[46,75]]), corners('square',35), corners('rightTriangle',0), rightShape],
    check:[triangle('wide triangle',[[16,71],[50,41],[84,71],[50,71]]), triangle('right triangle',[[25,25],[25,74],[74,74],[80,40]]),
      corners('rectangle',26), corners('rightTriangle',0), corners('square',15,'cube'), corners('rectangle',0,'cuboid')],
    retry:[triangle('wide triangle',[[13,69],[44,46],[86,69],[44,69]]), triangle('right triangle',[[27,20],[27,78],[72,78],[65,39]]),
      corners('rectangle',-24), corners('rightTriangle',18), corners('square',-10,'cube'), corners('rectangle',0,'cuboid')],
  },
  {
    id:'G2-M14-L03', unitId:'M14', short:'Complete vertical mirror pictures', title:'Mirror Picture', type:'math-practice',
    art:['🪞','🟨','🎨'],
    intro:'Finish a picture so its two halves match when you fold along the upright line.',
    model:'A vertical line goes up and down. If you fold a picture along that line, every shaded square should land on its match. Matching squares are the same distance from the line.',
    guided:[mirrorLine(['011110','011110','011110']), shade(['010','111','100','010']), shade(['001','011','111'])],
    check:[mirrorChoice(['110','100'],[['011','001'],['110','100'],['011','100']],'A'), shade(['100','111','101','010'])],
    retry:[mirrorChoice(['101','010'],[['110','010'],['101','010'],['101','011']],'B'), shade(['011','100','010','101'])],
  },
  {
    id:'G2-M14-L04', unitId:'M14', short:'Count box faces, edges and vertices', title:'Box Builder', type:'math-practice',
    art:['🎲','📦','📐'],
    intro:'Turn a dice-shaped cube and a cereal box. Mark the faces, edges and vertices, including the ones at the back.',
    model:'A cube and a cuboid each have six flat faces, twelve edges and eight vertices, or corners. All faces of a cube are equal squares. A cereal box is a cuboid with some longer rectangular faces.',
    guided:[count('cube','faces'), count('cuboid','edges'), count('cube','vertices'), sameBox],
    check:[solid('cuboid'), faceFacts('cuboid'), solid('cube'), faceFacts('cube'), sameBox],
    retry:[count('cuboid','vertices'), count('cube','edges'), count('cuboid','faces'), faceFacts('cube'), faceFacts('cuboid')],
  },
  {
    id:'G2-M14-L05', unitId:'M14', short:'Compare cylinders and spheres', title:'Roll or Stack?', type:'math-practice',
    art:['🥫','⚽','🎲'],
    intro:'Compare a tin, a ball and a box. Work out what rolls, what can stack and which surfaces are flat.',
    model:'A cylinder has two flat circular faces, one curved surface, two circular edges and no vertices. A sphere curves all the way around. It has no flat faces, edges or vertices.',
    guided:[solid('cylinder'), solid('sphere'), faceFacts('cube'), faceFacts('cuboid'),
      property('Why can a tin stand on one end?', 'One circular end is a flat face.',
        ['One circular end is a flat face.','The curved side has square corners.'],'cylinder')],
    check:[solid('cylinder'), faceFacts('cylinder'), solid('sphere'), faceFacts('sphere'),
      property('Why does a ball roll whichever way you turn it?', 'Its surface curves all the way around.',
        ['It has two flat ends.','Its surface curves all the way around.'],'sphere')],
    retry:[solid('sphere'), faceFacts('sphere'), solid('cylinder'), faceFacts('cylinder'),
      property('Which part of a tin helps it roll on its side?', 'The curved side.',['The curved side.','A square face.'],'cylinder')],
  },
  {
    id:'G2-M14-L06', unitId:'M14', short:'Match flat prints to solid faces', title:'Solid Shape Prints', type:'math-practice',
    art:['🎨','🥫','📄'],
    intro:'Press the flat face of a solid onto paper. See which flat shape it prints.',
    model:'A cylinder can print a circle. A cube can print a square. A cereal box can print a rectangle. A square pyramid can print a triangle from one sloping face.',
    guided:[print('cylinder','circle'), print('cube','square'), print('cuboid','rectangle'), print('pyramid','triangle'),
      print('prism','triangle'), print('prism','rectangle')],
    check:[faceShape('cylinder','Circle',['Triangle','Circle','Rectangle']), faceShape('cube','Square',['Circle','Triangle','Square']),
      faceShape('cuboid','Rectangle',['Triangle','Rectangle','Circle']), faceShape('pyramid','Triangle',['Circle','Triangle','Rectangle']),
      property('Why can a cylinder print a circle?', 'The outline of its flat end is a circle.',
        ['The outline of its flat end is a circle.','Every surface on a cylinder is a flat circle.'],'cylinder')],
    retry:[print('prism','triangle'), print('cylinder','circle'), print('cuboid','rectangle'), print('cube','square'),
      property('Why can a triangular prism leave more than one shape of print?', 'Its ends and its side faces are different shapes.',
        ['Its ends and its side faces are different shapes.','Every surface is curved.'],'prism')],
  },
  {
    id:'G2-M14-L07', unitId:'M14', short:'Sort solids and flat shapes by properties', title:'Shape Museum', type:'math-practice',
    art:['🏛️','🔶','🧊'],
    intro:'Curate a museum of shapes. Label the solids and sort the cards using more than one rule.',
    model:'A cone is solid and has a curved surface. A triangle is flat and has three straight sides. A square pyramid and a triangular prism have only flat faces, even though they look different.',
    guided:[solid('cone'), solid('pyramid'), solid('prism'), solid('cube'), solid('cuboid'), solid('cylinder'), solid('sphere'),
      solidSort([['cone',1],['triangle',0,42],['sphere',1],['pentagon',0,15]]),
      surfaceSort([['cone',0],['cube',1],['cylinder',0],['cuboid',1]])],
    check:[solidSort([['prism',1],['rectangle',0,25],['cone',1],['triangle',0,35],['pyramid',1],['sphere',1],['circle',0]]),
      surfaceSort([['pyramid',1],['sphere',0],['cone',0],['prism',1]]),
      property('How can you describe the triangular prism?', 'It has two triangular ends and flat rectangular sides.',
        ['It curves all the way around.','It has two triangular ends and flat rectangular sides.'],'prism')],
    retry:[solidSort([['square',0,33],['sphere',1],['prism',1],['cone',1],['hexagon',0],['pyramid',1]]),
      surfaceSort([['cylinder',0],['pyramid',1],['prism',1],['sphere',0]]),
      property('Which fact describes the square pyramid?', 'Its base is square and the triangular faces meet at one vertex.',
        ['It has two flat circles.','Its base is square and the triangular faces meet at one vertex.'],'pyramid')],
  },
];
