const match=(a,b,icon,story)=>({kind:'match',a,b,icon,story});
const create=(a,b)=>({kind:'create',a,b});
export const stories={
  id:'M05-L023', title:'Tell It, Build It', short:'Tell It, Build It', art:['🦆','🧸','🚗'], type:'add-story',
  intro:'Tell a story with pictures. Turn it into a number sentence.',
  model:'Four ducks swim in a pond. Three more join them. Four plus three makes seven.',
  teaching:[
    {scene:'pond',title:'A story at the pond',text:'Four ducks are swimming. Three more come to join them. How many ducks will be in the pond?'},
    {scene:'join',title:'Show what happened',text:'Move the 3 new ducks into the pond. Now all the ducks are together. Did any swim away? No!'},
    {scene:'draw',title:'Draw both groups',text:'Draw 4 dots for the ducks we saw first. Draw 3 more for the ducks that joined them. Each dot stands for one duck.'},
    {scene:'sign',title:'Which sign fits?',text:'Plus means we put the groups together. Minus means we take some away. More ducks joined, so we use plus.'},
    {scene:'seven',title:'Tell it with numbers',text:'Count all the dots. There are 7. We can write the story like this. Four plus three equals seven.'},
    {scene:'picture',title:'Tell a story from a picture',text:'Look at the toy bears. I can say, “Two bears are on a shelf. Three more arrive.” The first group has 2 bears. The new group has 3.'},
    {scene:'toys',title:'Make your own story',text:'Try 3 plus 1. I pick cars. My shop has 3 cars. I get 1 more. I draw 3 dots and 1 dot. Now I have 4 cars.'},
  ],
  guided:[{kind:'picture',a:3,b:4,icon:'🐇'},match(2,3,'🧸','There are 2 bears on a shelf. We put 3 more on it.'),create(3,2)],
  check:[match(5,6,'🐦','There are 5 birds in a tree. Then 6 more fly in.'),create(6,2)],
  retry:[match(4,6,'🐟','There are 4 fish in a pool. Then 6 more swim in.'),create(4,5)],
};

export const snackTrays={
  id:'M05-L047', title:'Three Snack Trays', short:'Three Snack Trays', art:['🍎','🍌','🍐'], type:'snack-trays',
  intro:'Help the snack shop count the fruit on the trays.',
  model:'Put six and four together first. That makes ten. Three more make thirteen.',
  teaching:[
    {scene:'two',title:'Start with two trays',text:'Here are 2 apples and 3 bananas. Count them together. Two plus three makes five.'},
    {scene:'third',title:'Add the last tray',text:'Now add 4 pears. Start at 5. Count on. Six, seven, eight, nine. There are 9 pieces of fruit.'},
    {scene:'order',title:'Can we make it easier?',text:'Here we have 6 apples, 3 bananas and 4 pears. In order, 6 plus 3 makes 9. Then 9 plus 4 makes 13.'},
    {scene:'pair',title:'Find a pair that makes 10',text:'Look at the same fruit. Move the pears beside the apples. Six and four make ten. We still have the bananas to add.'},
    {scene:'compare',title:'Same fruit, same total',text:'Ten plus three makes thirteen. We got 13 both ways. Moving the trays did not change how much fruit we had.'},
    {scene:'empty',title:'An empty tray',text:'One tray is empty. It adds zero. Count just the 8 bananas and 9 pears. We have 17 pieces of fruit.'},
  ],
  guided:[[2,3,4],[6,3,4],[0,8,9],[1,8]],
  check:[[1,3,4],[7,2,3],[0,9,9],[7,8]],
  retry:[[2,4,3],[8,5,2],[9,0,8],[8,8]],
};
