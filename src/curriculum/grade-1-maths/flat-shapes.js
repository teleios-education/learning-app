const step = (title, text, scene) => ({ title, text, scene });
const names = ['Circle', 'Triangle', 'Square', 'Long rectangle'];
const nameIt = (shape, angle, width, colour, object) => ({
  kind:'name', shape, angle, width, colour, object, choices:names, answer:names.indexOf(shape),
  prompt:object ? 'Look at the ' + object + '. What shape is its outline?' : 'What shape is this? Choose its name.',
});
const square = (angle, answer) => ({
  kind:'square', angle, answer, prompt:'Which rectangle is a square? Choose the one with four equal sides.',
});
const reason = (angle, answer) => ({
  kind:'reason', shape:'Square', angle, colour:'blue', answer,
  prompt:'This rectangle is a square. What makes it different from a long rectangle?',
  choices: answer ? ['It has four corners.', 'All four sides are equal.'] : ['All four sides are equal.', 'It has four sides.'],
});
const bus = (shape, part) => ({ kind:'bus-part', activityType:'shape-studio', shape, part });

export const studio = {
  id:'M13-L072', title:'Shape Match Studio', short:'Shape Match Studio', art:['🔺','🟨','🔵'],
  type:'flat-studio', intro:'Look for shapes around you.', model:'A triangle still has three corners when you turn it.',
  teaching:[
    step('Round like a lid', 'Look at the top of the lid. Follow the line all the way round. It has no corners. This flat shape is a circle.', 'circle'),
    step('Three sides, three corners', 'A corner is where two sides meet. Count the straight sides of this triangle. Now count its corners.', 'triangle'),
    step('Is it still a triangle?', 'What will happen if we turn it? Tap “Turn” to see. Look for three straight sides on both triangles.', 'turn'),
    step('Four square corners', 'Look at the book cover. Each corner fits the corner of a piece of paper. A shape with four straight sides and four square corners is a rectangle.', 'corner'),
    step('A special rectangle', 'A square is a rectangle with four equal sides. What happens if we make it wider? Tap “Stretch” to find out.', 'stretch'),
    step('Find a shape at home', 'I can see a square tile. Turning it keeps all four sides the same length. Can you spot a circle or a rectangle near you?', 'home'),
  ],
  guided:[
    nameIt('Circle',0,0,'blue','lid'), nameIt('Triangle',0,76,'red'),
    nameIt('Long rectangle',90,110,'green','book cover'), nameIt('Square',45,0,'gold','tile'),
    square(12,1), reason(0,0), bus('circle','wheel'),
  ],
  check:[
    nameIt('Triangle',102,50,'blue'), nameIt('Long rectangle',-30,122,'red'),
    nameIt('Circle',0,0,'gold','clock face'), nameIt('Square',27,0,'green'),
    square(45,0), reason(30,1), bus('square','window'),
  ],
  retry:[
    nameIt('Triangle',-28,112,'green'), nameIt('Long rectangle',70,96,'blue'),
    nameIt('Circle',0,0,'red','plate'), nameIt('Square',-38,0,'blue'),
    square(-25,2), reason(-18,0), bus('rectangle','window'),
  ],
};

const piece = (shape, colour, size) => ({ shape, colour, size });
const a = piece('Circle','red','small'), b = piece('Circle','blue','small');
const c = piece('Circle','red','big'), d = piece('Circle','blue','big');
const e = piece('Square','red','small'), f = piece('Square','blue','small');
const g = piece('Square','red','big'), h = piece('Square','blue','big');
const i = piece('Triangle','red','small'), j = piece('Triangle','blue','big');
const k = piece('Triangle','blue','small'), l = piece('Triangle','red','big');
const explain = (piece, target, answer) => ({
  kind:'explain', piece, answer, choices:['Wrong size','Wrong colour'],
  prompt:'Ada wants '+target+'. Why does the piece in the yellow box stay off the cake?',
});
const sort = (rule, pieces, groups) => ({
  kind:'sort', rule, pieces, groups,
  prompt:'Sort by ' + rule + '. Drag each piece to its box or tap the piece and then its box.',
});
const cake = (pieces, size, colour) => ({
  kind:'cake', pieces, size, colour,
  prompt:'Decorate Ada’s cake. Choose all the ' + size + ' ' + colour + ' ' + pieces[0].shape.toLowerCase() + 's. Tap them or drag them to the cake.',
});
const grid = (rows, cols, missing, pieces) => ({
  kind:'grid', rows, cols, missing, pieces,
  prompt:'Which piece fits the empty space? Look across for size and up for shape. Tap the piece or drag it to the space.',
});
const odd = (rule,pieces) => ({kind:'odd',rule,pieces,prompt:'Which piece is different in ' + rule + '? Tap it.'});
const pattern = (pair,pieces) => ({kind:'pattern',pair,pieces,prompt:'Which shape comes next? Tap it to finish the pattern.'});
export const station = {
  id:'M13-L115', title:'Shape Sorting Station', short:'Shape Sorting Station', art:['🎂','🔵','🟥'],
  type:'flat-studio', intro:'Sort the pieces.', model:'The same pieces can go together in different ways.',
  teaching:[
    step('Same pieces, new groups', 'These circles go together because they have the same shape. Which other piece is red like the small red circle? Try each button.', 'groups'),
    step('Spot the odd one', 'Look at size. Three pieces are small. One is big. It is the odd one out. Now look at the pattern. A small circle and a big square repeat. What comes next?', 'pattern'),
    step('Two clues for the cake', 'Ada wants small red circles. This big red one is too big. The small blue one is the wrong colour. Tap “Show me” to see which one fits.', 'cake'),
    step('Find the missing piece', 'A row goes across. A column goes down. Follow the small row and the triangle column. Which piece goes where they meet?', 'grid'),
  ],
  guided:[
    sort('shape',[a,f,d,g],['Circle','Square']),sort('colour',[a,f,d,g],['blue','red']),
    sort('size',[a,f,d,g],['big','small']),odd('size',[e,j,a,k]),
    pattern([c,h],[c,h,j]),cake([c,b,a,d,a],'small','red'), explain(b,'small red circles',1),
    grid(['small','big'],['Circle','Triangle'],0,[c,i,b]),
  ],
  check:[
    sort('shape',[i,g,j,f],['Square','Triangle']),sort('colour',[h,c,i,b],['red','blue']),
    sort('size',[j,a,g,e],['small','big']),odd('shape',[b,c,f,a]),
    pattern([l,d],[g,d,l]),grid(['big','small'],['Triangle','Square'],3,[f,k,h]),
    cake([b,a,d,a,c,b],'small','red'), explain(c,'small red circles',0),
  ],
  retry:[
    sort('shape',[b,l,k,c],['Triangle','Circle']),sort('colour',[b,g,j,e],['blue','red']),
    sort('size',[e,c,h,i],['big','small']),odd('shape',[g,j,e,h]),
    pattern([g,l],[l,g,c]),grid(['small','big'],['Square','Circle'],2,[e,d,g]),
    cake([g,h,f,e,h],'big','blue'), explain(g,'big blue squares',1),
  ],
};
export const sortingExamples = { pieces:[a,f,d,g], cake:[c,b,a], grid:grid(['small','big'],['Circle','Triangle'],1,[i]) };
