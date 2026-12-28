const level = (name,amounts,full=4) => ({kind:'level',name,amounts,full});
const build = (full,part,start=0) => ({kind:'build',full,part,start});
const lessonStep = (scene,title,text) => ({scene,title,text});

export const fullOrEmpty = {
  id:'M09-L106', title:'Full or Empty?', short:'Full or Empty?', type:'capacity', art:['🥛','💧','🫗'],
  intro:'Help Ada share a drink.', model:'Count the equal spaces from the bottom of the jar.',
  teaching:[
    lessonStep('empty','An empty jar','This jar holds 4 cups. Each space holds one cup. There is no water yet. The jar is empty.'),
    lessonStep('quarter','A quarter full','I pour in 1 cup. The water fills 1 of the 4 equal spaces. That is a quarter. We write it like this, ¼.'),
    lessonStep('half','Half full','I pour in one more cup. Now 2 spaces are full and 2 are empty. The water is halfway up. We write half like this, ½.'),
    lessonStep('full','Full to the line','I pour in 2 more cups. All 4 spaces are filled. The jar is full.'),
    lessonStep('nearly','Nearly full','I pour 1 cup back out. Now there is a little space at the top. The jar is nearly full.'),
    lessonStep('splash','Look at the bottom','I thought both jars were empty. Look again! The jar on the right has a little water. It is nearly empty.'),
    lessonStep('eight','A bigger jar','This jar holds 8 cups. I split it into 4 equal parts. Each part holds 2 cups. So 2 cups make a quarter and 4 cups make half.'),
  ],
  guided:[
    build(4,2),build(4,4,2),
    level('empty',[0,0.35]),level('nearly empty',[0,0.35]),
    level('full',[3,4]),level('nearly full',[3,4]),
    build(8,4,1),build(8,2,2),
  ],
  check:[
    level('nearly full',[8,7,1],8),level('empty',[0.5,4,0],8),
    level('full',[8,7,0],8),level('nearly empty',[0,0.5,7],8),
    build(8,4),build(8,2),
  ],
  retry:[
    level('nearly full',[3,0,4]),level('empty',[0,0.3,4]),
    level('full',[0,4,3]),level('nearly empty',[0.3,0,3]),
    build(4,4),build(4,2),
  ],
};

const measure = (...sizes) => ({kind:'measure',sizes});
const topUp = (full,start) => ({kind:'topUp',full,start});
const glasses = (tall,wide) => ({kind:'glasses',tall,wide});
const read = amount => ({kind:'ml',amount});

export const fillLab = {
  id:'M09-L060', title:'Fill-to-the-Line Lab', short:'Fill-to-the-Line Lab', type:'capacity', art:['🪣','💧','🥛'],
  intro:'Help Ada make a drink for her family.', model:'Use the same scoop each time to see how much fits.',
  teaching:[
    lessonStep('now','How much is inside?','The water reaches the second line. There are 2 scoops inside now. The jug can hold 5 scoops when it is full.'),
    lessonStep('top','How many more?','I count the empty spaces above the water. I pour in 3 more scoops. Now the jug is full.'),
    lessonStep('back','Pour back to check','I pour 3 scoops back out. I have 2 left. The jug still holds 5 scoops when full. We call that its capacity.'),
    lessonStep('order','Which holds the least?','I fill each jug with the same scoop. I put the jugs in order. The smallest holds 3 scoops. Next comes 4. The biggest holds 5.'),
    lessonStep('difference','How many more fit?','I line up the scoops. The big jug holds 5. The small jug holds 3. I count 2 extra scoops in the big jug.'),
    lessonStep('same','Is there more in the tall glass?','I pour 2 scoops into each glass. The water looks higher in the tall glass. Both have the same amount!'),
    lessonStep('more','Count the scoops','I add 1 scoop to the wide glass. Now it has 3 scoops. The tall glass has 2. The wide glass has more water.'),
    lessonStep('marks','Read the water line','We can measure water in millilitres. We write ml. Count up from the bottom. 50, 100, 150. The water reaches 150 millilitres.'),
  ],
  guided:[measure(2,4,3),topUp(6,4),glasses(2,2),glasses(2,3),read(100),read(150)],
  check:[measure(5,3),topUp(5,1),glasses(3,3),glasses(2,4),read(200)],
  retry:[measure(4,6),topUp(6,3),glasses(1,1),glasses(3,2),read(150)],
};
