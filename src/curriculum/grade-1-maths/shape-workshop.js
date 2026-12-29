const step = (title, text, scene) => ({ title, text, scene });
const find = (picture, shape) => ({
  kind:'find', picture, shape, prompt:'Find a '+shape+' in the picture. Tap it.',
});
const draw = (shape, target, prompt) => ({kind:'draw', shape, target, prompt});
const picture = (vehicle, part, shape) => ({
  kind:'picture', vehicle, part, shape, prompt:'Help Tobi finish the '+vehicle+'. Which shape fits the '+part+'? Choose its name.',
});
export const discover = {
  id:'M13-L116', title:'Draw and Discover', short:'Draw and Discover', type:'shape-drawing', art:['✏️','🏠','🚌'],
  intro:'Let’s draw a house for Tobi.', model:'Follow the outline back to the start.',
  teaching:[
    step('A round sun','Start at the dot. Follow the curve until you get back to the dot. Now the circle is closed.','sun'),
    step('A roof for Tobi','Watch the line join the dots. Is the triangle finished? Tap “Close the gap” to draw the last side.','roof'),
    step('Windows and doors','The window is a square. All four sides are equal. The door is a long rectangle. Watch the line go around each one.','door'),
    step('Same shape, new size','Can we make the window bigger and keep it square? Tap “Grow” and then “Shrink”.','grow'),
    step('Pictures from shapes','The bus needs wheels. Which shape will roll? Tap “Add wheels” to see. Look for the long rectangle that makes the body.','bus'),
  ],
  guided:[
    find('house','square'),
    draw('triangle','roof','Draw a bigger triangle for Tobi’s roof. Finish where you started.'),
    draw('rectangle','door','One side of the door is missing. Join the two dots to close it.'),
    draw('circle','sun','Draw a circle for the sun. Follow the dotted line back to the start.'),
    picture('bus','wheels','Circle'),
  ],
  check:[
    find('boat','triangle'),find('rocket','square'),
    draw('rectangle','sign','Finish the shop sign. Draw the missing side of the rectangle.'),
    draw('circle','wheel','Make a smaller circle than the one on the left. Choose the size, then draw it.'),
    picture('train','body','Long rectangle'),picture('train','wheels','Circle'),
  ],
  retry:[
    find('rocket','triangle'),find('boat','square'),
    draw('rectangle','flag','Finish the flag. Join the dots to close the rectangle.'),
    draw('circle','bubble','Draw a smaller bubble than the one on the left. Choose the size first.'),
    picture('lorry','body','Long rectangle'),picture('lorry','wheels','Circle'),
  ],
};
const predict = (pieces,answer,prompt) => ({kind:'predict',pieces,answer,prompt});
const build = (layout, turns, prompt, split=false) => ({kind:'build',layout,turns,prompt,split});
export const makeShape = {
  id:'M13-L091', title:'Make a Shape', short:'Make a Shape', type:'shape-builder', art:['🧩','🔺','🟪'],
  intro:'Let’s make new shapes from pieces.', model:'Match the sides. Leave no gaps.',
  teaching:[
    step('Two triangles in a square','A line from one corner to the opposite corner splits this square into two triangles. Tap “Pull apart” to see them.','split'),
    step('Match the long sides','Turn the yellow triangle. Slide its long side against the purple one. Count the four equal sides around the outside.','turn'),
    step('Two halves make a whole','The straight sides of the two half circles fit together. What will the curved edges make? Tap “Join” to check.','halves'),
    step('A longer shape','There is a gap between the squares. Slide them together along a whole side to make a long rectangle. No gaps. No piece on top of another.','pair'),
    step('A bigger square','Two squares fit across the top. Two more fit underneath. Can you see one big square? Tap “Show the outside”.','four'),
  ],
  guided:[
    predict('halves','Circle','Which shape will these two halves make when their straight sides meet?'),
    build('halves',[0,0],'Make a circle. Fit the straight sides together.'),
    build('pair',[0,0],'Join the squares to make a long rectangle.',true),
    build('diagonal',[1,0],'Turn a triangle so its long side fits the sloping line. Make a square.'),
    build('four',[0,0,0,0],'Build a bigger square. Use all four squares.'),
  ],
  check:[
    predict('pair','Long rectangle','Imagine sliding these squares together. What shape will they make?'),
    build('tall',[0,0],'Make a tall rectangle from two squares. Then take it apart.',true),
    build('other',[0,1],'Make a square from these triangles. Match the long sides.'),
  ],
  retry:[
    predict('tall','Long rectangle','Imagine sliding these squares together from top to bottom. What shape will they make?'),
    build('pair',[0,0],'Make a wide rectangle. Find the join and separate the squares.',true),
    build('diagonal',[2,1],'Rebuild the square. Turn the triangles to fit the line between them.'),
  ],
};
