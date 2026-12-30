const step=(scene,title,text)=>({scene,title,text});
export const clockNumbers=[12,3,6,9];
export const sizes=['a quarter','a half','a three-quarter','a whole'];
export const way=d=>d>0?'clockwise':'anticlockwise';
function turn(start,steps){
  const goal=sizes[Math.abs(steps)-1]+' turn '+way(steps);
  return {start,steps,goal,prompt:`Start at ${clockNumbers[start]}. Make ${goal}. Which number will the arrow point to? Tap the number.`};
}
export const robot={
  id:'M14-L075',title:'Turn the Robot',short:'Turn the Robot',type:'clock-robot',art:['🤖','🕒','🔄'],
  intro:'Turn the robot with the clock hand.',model:'Each tap turns the arrow through one of four equal parts.',
  teaching:[
    step('clock','Clockwise','Watch the robot’s arrow. It moves like the hands of a clock. We call this clockwise. Tap Clockwise four times. Count the coloured parts.'),
    step('reverse','Anticlockwise','Start at 12 again. Go the other way, towards 9. We call this anticlockwise. Tap Anticlockwise four times.'),
    step('compare','Two ways to reach 9','Will both arrows stop at 9? Try three quarters clockwise. Then try one quarter anticlockwise. Look at how much of each circle is coloured.'),
    step('new','Start at 3','Guess where a half turn will end. Tap Anticlockwise twice. Count two parts from 3.'),
  ],
  guided:[turn(0,1),turn(1,-2),turn(0,3),turn(2,-4)],
  check:[turn(2,-1),turn(3,2),turn(1,-3),turn(0,4),turn(3,1),turn(0,-2),turn(2,3),turn(1,-4)],
  retry:[turn(3,-1),turn(2,2),turn(0,-3),turn(1,4),turn(1,1),turn(3,-2),turn(0,3),turn(2,-4)],
};

// Squares run from 0 to 15 across four rows. F moves one square, L and R turn in place.
const predict=(start,face,pond,goal,route)=>({start,face,pond,goal,route,kind:'predict',
  prompt:'Where will Chidi stop? Follow the cards in your head. Tap the square where you think the chest is hidden.'});
const fix=(start,face,pond,goal,route,wrong)=>({start,face,pond,goal,route,wrong,kind:'fix',
  prompt:'One card sends Chidi the wrong way. Tap Go to find it.'});
const plan=(start,face,pond,goal,home=false)=>({start,face,pond,goal,kind:home?'home':'plan',
  prompt:(home?'Guide Chidi back to the flag.':'Help Chidi reach the chest.')+' Stay out of the pond. Tap or drag cards into the box. Then tap Go.'});
export const treasure={
  id:'M14-L122',title:'Treasure Map Adventure',short:'Treasure Map Adventure',type:'treasure-map',art:['🗺️','🪙','🏝️'],
  intro:'Help Chidi find the treasure and get home.',model:'A step moves you one square. A turn changes the way you face.',
  teaching:[
    step('walk','Find the chest','The arrow shows where Chidi faces. Step means move one square forwards. Right means turn a quarter to the right. Tap Next card to see what each card does.'),
    step('fix','Fix a wrong turn','Chidi needs to go right. What happens if he turns left? Watch the arrow. Change just the wrong card.'),
    step('back','Find the way back','Start at the chest. Two right turns make a half turn. Now walk back along the same path. Watch when Chidi turns left.'),
    step('build','Make your own path','Each card tells Chidi what to do. Tap Add to put the cards in order. Tap Go to watch Chidi walk around the pond.'),
  ],
  guided:[predict(13,0,9,10,'RFLF'),fix(12,1,14,9,'FLF','FRF'),plan(12,1,14,9),plan(9,0,14,12,true)],
  check:[predict(12,1,6,7,'FFFLFF'),fix(3,2,11,5,'FRFF','FLFF'),plan(12,1,6,7),plan(7,0,6,12,true)],
  retry:[predict(3,3,5,8,'FFFLFF'),fix(15,3,13,10,'FRF','FLF'),plan(3,3,5,8),plan(8,2,5,3,true)],
};
