const pencils = (sizes, shifts) => ({ kind:'pencils', sizes, shifts });
const towers = (sizes, find) => ({ kind:'towers', sizes, find });
const draw = (size, goal) => ({ kind:'draw', size, goal });
const build = size => ({ kind:'build', size });

export const longShort = {
  id:'M09-L102', type:'long-short', title:'Long and Short', short:'Long and Short', art:['✏️','🖍️','🧱'],
  intro:'Which pencil is longer?', model:'Line up the ends. Look at which pencil reaches further.',
  teaching:[
    {scene:'offset',title:'Which pencil is longer?',text:'The blue tip sticks out. Look where the blue pencil starts. What will happen if I slide it back?'},
    {scene:'aligned',title:'Start at the same line',text:'Now the ends on the left touch the line. The red pencil reaches further. Red is longer. Blue is shorter.'},
    {scene:'order',title:'Shortest to longest',text:'I line up all three. Blue is shortest, so I choose it first. Gold comes next. Red is longest.'},
    {scene:'lift',title:'Which tower is taller?',text:'The blue tower stands on a book. Its top is higher. Let’s move it to the floor to check.'},
    {scene:'floor',title:'Stand on the same floor',text:'Now red reaches higher. It is taller. Blue and gold stop at the same height. They are equally tall.'},
    {scene:'line',title:'Draw from the dot',text:'The top line crosses 4 squares. I start at the green dot and stop after 3 squares. My line is shorter. I could stop after 2 squares too.'},
    {scene:'longer',title:'Make it longer',text:'I move the end past the top line. My line crosses 5 squares now. It is longer than 4 squares.'},
    {scene:'build',title:'Build a taller tower',text:'My tower has 3 blocks, just like the red one. I add a block. Now I have 4. My tower is taller.'},
  ],
  guided:[pencils([5,2,3],[0,4,1]),towers([3,5,3],'same'),draw(3,'longer'),draw(3,'shorter'),build(2)],
  check:[pencils([4,6,2],[3,0,4]),towers([5,3,5],'shortest'),towers([2,4,4],'same'),draw(5,'shorter'),build(3)],
  retry:[pencils([2,4,5],[4,1,0]),towers([2,4,4],'shortest'),towers([3,3,5],'same'),draw(4,'shorter'),build(4)],
};
