const step=(scene,title,text)=>({scene,title,text});
export const drive=(start,facing,forward,back,width=3,skill='street')=>({
  kind:'drive',start,facing,width,skill,forward,back,
  steps:[...Array(forward).fill(1),...Array(back).fill(-1)],
});
const path=(start,end,puddle,moves)=>({kind:'follow',start,end,puddle,moves});
const plan=(start,end,puddle,home=false)=>({kind:home?'return':'plan',start,end,puddle});
export const delivery={
  id:'M14-L074',title:'Toy Delivery Route',short:'Toy Delivery Route',type:'toy-delivery',art:['🚚','📦','🏠'],
  intro:'Help Ada deliver a toy.',model:'The arrow on the van points forwards. Back takes the van the other way.',
  teaching:[
    step('street','Count every move','The van faces right. Tap Forward twice. Then tap Back once. Each move makes a footprint, even if the van visits the same square again.'),
    step('down','Which way now?','This van faces down. Guess where it will go. Tap Forward. The van goes down the map. Tap Back to go up again.'),
    step('follow','Go around the puddle','The parcel can move any way on the map. Each arrow means one square. Tap Next move to follow the arrows to the house.'),
    step('home','Show the way back','Go back to the flag. The last move was down, so go up first. Tap Add to put each arrow in the box. Watch the parcel move.'),
  ],
  guided:[drive(3,3,3,1,4),drive(1,2,1,1),path(3,5,4,[0,1,1,2]),plan(3,5,4),plan(5,3,4,true)],
  check:[drive(2,2,2,1),drive(0,1,3,2,4,'second-street'),path(1,7,4,[3,2,2,1]),plan(1,7,4),plan(7,1,4,true)],
  retry:[drive(4,3,4,1,5),drive(9,3,4,2,5,'second-street'),path(5,3,4,[2,3,3,0]),plan(6,8,7),plan(8,6,7,true)],
};
const compare=(from,to,change)=>({kind:'compare',from,to,change,prompt:'Look at the two pictures. Did the arrow move to a new spot or turn on the same spot?'});
const predict=(from,dir)=>({kind:'predict',from,dir,prompt:'Which picture will the arrow point to after a quarter turn '+(dir>0?'right':'left')+'? Tap the picture.'});
const spin=(from,dir,count,pause)=>({kind:'spin',from,dir,count,pause,prompt:'Make a '+['','quarter','half','','whole'][count]+' turn to the '+(dir>0?'right':'left')+'. Tap Check when you finish.'});
export const firstTurns={
  id:'M14-L121',title:'My First Turns',short:'My First Turns',type:'first-turns',art:['🌳','🚪','🪑'],
  intro:'Stand on one spot. Which way can you turn?',model:'A turn changes which way you face. Stay on the same spot.',
  teaching:[
    step('step','Move or turn?','Tap Move. The arrow goes to a new spot. Tap Turn. The arrow stays on that spot and points a new way.'),
    step('quarter','One quarter turn','The circle has four equal parts. The arrow points to the tree. Tap Turn right. It turns through one part to face the door.'),
    step('half','Two quarters make a half','Start at the tree. Turn right twice. Count the coloured parts. A half turn points you the opposite way.'),
    step('left','Turn the other way','Start at the tree. A left turn goes towards the window. Tap Turn left. Turn left once more to make a half turn.'),
    step('whole','All the way round','Turn right twice. How many blue parts are left? Finish the turn. Then try turning left. Watch the middle stay still.'),
  ],
  guided:[compare(0,0,true),compare(0,1,false),predict(0,1),spin(0,1,1),spin(1,-1,2),spin(0,1,4,1)],
  check:[compare(3,2,false),compare(2,2,true),predict(1,-1),spin(3,1,1),spin(3,1,2),spin(3,1,4,2)],
  retry:[compare(2,1,false),compare(3,3,true),predict(2,-1),spin(2,1,1),spin(0,1,2),spin(2,-1,4,1)],
};
