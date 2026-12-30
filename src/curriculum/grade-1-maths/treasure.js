const step=(scene,title,text)=>({scene,title,text});
export const clockNumbers=[12,3,6,9];
export const sizes=['a quarter','a half','a three-quarter','a whole'];
export const way=d=>d>0?'clockwise':'anticlockwise';
function turn(start,steps){
  const goal=sizes[Math.abs(steps)-1]+' turn '+way(steps);
  return {start,steps,goal,prompt:`Start at ${clockNumbers[start]}. Make ${goal}. Which number will the arrow point to? Tap the number.`};
}
function compare(start,end){
  return {kind:'compare',start,end,prompt:'Go from '+clockNumbers[start]+' to '+clockNumbers[end]+'. Which way takes fewer quarter turns?'};
}
export const robot={
  id:'M14-L075',title:'Turn the Robot',short:'Turn the Robot',type:'clock-robot',art:['🤖','🕒','🔄'],
  intro:'Turn the robot with the clock hand.',model:'Each tap turns the arrow through one of four equal parts.',
  teaching:[
    step('clock','Clockwise','Watch the robot’s arrow. It moves like the hands of a clock. We call this clockwise. Tap Clockwise four times. Count the coloured parts.'),
    step('reverse','Anticlockwise','Start at 12 again. Go the other way, towards 9. We call this anticlockwise. Tap Anticlockwise four times.'),
    step('compare','Two ways to reach 9','Start at 12. Tap Clockwise three times. Then tap Anticlockwise once on the other clock. Which way takes fewer quarter turns?'),
    step('equal','Two equal turns','Go from 12 to 6 both ways. Count the yellow parts on each clock. Does one way take fewer quarter turns?'),
  ],
  guided:[turn(0,1),turn(1,-2),turn(0,3),turn(2,-4),turn(1,-1),turn(0,2),turn(3,-3),turn(2,4),compare(2,3),compare(1,3)],
  check:[turn(2,-1),turn(3,2),turn(1,-3),turn(0,4),turn(3,1),turn(0,-2),turn(2,3),turn(1,-4),compare(1,2),compare(3,1)],
  retry:[turn(3,-1),turn(2,2),turn(0,-3),turn(1,4),turn(1,1),turn(3,-2),turn(0,3),turn(2,-4),compare(3,0),compare(2,0)],
};

// Squares run from 0 to 15 across four rows. F moves one square, L and R turn in place.
export const island={start:13,face:0,pond:4,goal:6,short:'FFRF',long:'RFFLFFLF'};
const crossing={start:12,face:1,pond:6,goal:7,short:'FFFLFF',long:'LFFFRFFFRF'};
const mirror={start:15,face:3,pond:5,goal:4,short:'FFFRFF',long:'RFFFLFFFLF'};
function expedition(map,wrong){
  const {start,goal,short,long}=map;
  const cards=' Tap or drag cards into the box. Then tap Go.';
  const steps=route=>route.split('F').length-1;
  return [
    {...map,kind:'predict',route:short,prompt:'Where will Chidi stop? Follow the cards in your head. Tap the square where the chest is hidden.'},
    {...map,kind:'plan',limit:steps(long),prompt:'Reach the chest in '+steps(long)+' steps. Follow the dotted path.'+cards},
    {...map,kind:'plan',limit:steps(short),prompt:'Find a shorter way to the chest. Take '+steps(short)+' steps. Stay out of the pond.'+cards},
    {...map,kind:'compare',prompt:'How many steps does Chidi take on the purple path?'},
    {...map,kind:'fix',route:short,wrong,prompt:'One card sends Chidi the wrong way. Tap Go to find it.'},
    {start:goal,goal:start,face:map===island?1:0,pond:map.pond,kind:'home',prompt:'Guide Chidi back to the flag. Stay out of the pond.'+cards},
  ];
}
export const treasure={
  id:'M14-L122',title:'Treasure Map Adventure',short:'Treasure Map Adventure',type:'treasure-map',art:['🗺️','🪙','🏝️'],
  intro:'Help Chidi find the treasure and get home.',model:'A step moves you one square. A turn changes the way you face.',
  teaching:[
    step('walk','Count Chidi’s steps','The arrow shows where Chidi faces. Tap Next card. Count one step for each square he walks. Does he change squares when he turns?'),
    step('build','Another way to the chest','Try the longer path. Tap Add to see Chidi follow each card. A turn changes the way he faces. Only Step moves him to a new square.'),
    step('paths','How many steps can we save?','Both paths lead to the chest. Match each footprint on the short path with one on the long path. Count the extra footprints.'),
    step('fix','Fix a wrong turn','Chidi needs to go right. What happens if he turns left? Watch the arrow. Change just the wrong card.'),
    step('back','Find the way back','Start at the chest. Two right turns make a half turn. Now walk back along the same path. Watch when Chidi turns left.'),
  ],
  guided:expedition(island,'FFLF'),
  check:expedition(crossing,'FFFRFF'),
  retry:expedition(mirror,'FFFLFF'),
};
