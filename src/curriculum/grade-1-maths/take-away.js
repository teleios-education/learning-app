export const pond = {
  id:'M06-L024', title:'Duck Pond Take-Away', short:'Duck Pond Take-Away', type:'subtract-pond', art:['🦆','💧','🌾'],
  intro:'Watch the ducks swim away. Count the ducks still in the pond.',
  model:'Start with seven ducks. Two swim away. Five ducks are left. Seven minus two equals five.',
  teaching:[
    {scene:'seven',title:'Start with 7 grapes',text:'Count the grapes on the plate. There are 7. I am going to take 2 off the plate.'},
    {scene:'some',title:'What is left?',text:'I moved 2 grapes to the bowl. Count only the grapes still on the plate. There are 5 left.'},
    {scene:'minus',title:'Read the minus sign',text:'Minus means take away. The 7 tells us how many we had. The 2 tells us how many we took away. Seven minus two equals five.'},
    {scene:'all',title:'Take them all away',text:'Now take all 5 grapes off the plate. The plate is empty. Five minus five equals zero.'},
    {scene:'none',title:'Take away zero',text:'Start again with 5 grapes. This time, leave them all on the plate. We took away zero, so we still have 5.'},
    {scene:'ducks',title:'From grapes to ducks',text:'Five ducks are in the pond. Two swim to the grass. The 2 on the grass have left. How many are still in the water?'},
    {scene:'water',title:'Count the ducks in the water',text:'One, two, three. There are 3 ducks left in the pond. Five minus two equals three.'},
  ],
  guided:[[7,2],[7,7],[7,0]],
  check:[[9,3],[4,0],[4,4],[8,3]],
  retry:[[8,4],[6,0],[5,5],[7,3]],
};

export const backward = {
  id:'M06-L025', title:'Backward Rocket', short:'Backward Rocket', type:'subtract-rocket', art:['🚀','🌕','⭐'],
  intro:'Fly the rocket back along the number line. Each jump takes away one.',
  model:'Start at seven. One jump back lands on six. Two jumps land on five. Seven minus two equals five.',
  teaching:[
    {scene:'start',title:'Start on 7',text:'Let’s work out 7 minus 2. The rocket starts on 7. The word “Start” marks this spot. We have made zero jumps.'},
    {scene:'first',title:'One jump back',text:'The smaller numbers are on the left. Move one space to the left. We land on 6. That is our first jump.'},
    {scene:'second',title:'Two jumps back',text:'Jump left again. We land on 5. We counted two jumps because 7 was our starting spot. Seven minus two equals five.'},
    {scene:'zero',title:'Land on zero',text:'Start on 3. Jump back 3 spaces. Two, one, zero. Three minus three equals zero.'},
  ],
  guided:[[7,2],[6,1],[3,3]],
  check:[[10,4],[9,1],[7,3],[5,5]],
  retry:[[8,3],[8,1],[9,4],[4,4]],
};
