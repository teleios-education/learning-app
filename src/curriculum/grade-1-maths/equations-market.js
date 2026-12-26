const join=(a,b)=>({kind:'join',a,b});
const take=(a,b)=>({kind:'take',a,b});
const balance=(left,right)=>({kind:'balance',left,right});

export const translator={
  id:'M05-L048', title:'Equation Translator', short:'Equation Translator', type:'equation-translator', art:['🧸','⚖️','🟰'],
  intro:'Use the toys to tell a number story. Write it with numbers and signs.',
  model:'Three bears and two more make five. Take two bears away and three are left. Both sides of the equals sign show the same amount.',
  teaching:[
    {scene:'join',title:'Put the bears together',text:'There are 3 bears on the shelf. Add 2 more. Now there are 5 bears. The plus sign tells us to add.'},
    {scene:'sell',title:'Two bears go home',text:'Start with all 5 bears. A child buys 2. Move those 2 bears into the bag. Count the bears still on the shelf.'},
    {scene:'minus',title:'Write the take-away story',text:'We started with 5. We took away 2. There are 3 left. The minus sign means take away. Read it with me. Five minus two equals three.'},
    {scene:'equal',title:'What does equals mean?',text:'Imagine a balance with a pan on each side. Each bear weighs the same. Put 5 on the left and 3 and 2 on the right. Both sides have 5, so the pans stay level.'},
    {scene:'reverse',title:'The total can come first',text:'We can write 5 on the left of the equals sign. Read it aloud. Five equals three plus two. Each side still means five.'},
    {scene:'unequal',title:'Do they match?',text:'Two and one make 3. Two and two make 4. The side with more bears goes down. We cannot put an equals sign between 3 and 4.'},
    {scene:'same',title:'Two ways to make 4',text:'Add one bear to the left. Three plus one makes 4. Two plus two also makes 4. Now the two sides match. We can use the equals sign.'},
  ],
  guided:[join(3,2),take(5,2),balance([5],[3,2]),balance([3,1],[2,2])],
  check:[join(4,2),take(6,2),balance([4,1],[2,3])],
  retry:[join(5,2),take(7,3),balance([7],[5,2])],
};

export const market={
  id:'M05-L049', title:'Tens and Ones Market', short:'Tens and Ones Market', type:'market-totals', art:['🏪','🪵','📋'],
  intro:'Help two market stalls count their sticks.',
  model:'Twelve and fourteen have two bundles altogether. Two loose sticks and four more make six. That gives twenty-six.',
  teaching:[
    {scene:'bundle',title:'One bundle holds 10 sticks',text:'Here are 12 sticks. We tie 10 together and leave 2 loose. Put the bundle under Tens. Put the loose sticks under Ones.'},
    {scene:'line',title:'Line up the sticks',text:'One stall has 12 sticks. The other has 14. Put the bundles under the bundles. Put the loose sticks under the loose sticks.'},
    {scene:'loose',title:'Add the loose sticks',text:'Look at Ones. Two loose sticks and 4 more make 6. Write 6 in the Ones box.'},
    {scene:'tied',title:'Count the bundles',text:'Look at Tens. One bundle and one more make 2 bundles. That means 20 sticks. With 6 loose sticks, we have 26.'},
    {scene:'check',title:'Check the market label',text:'Now add 14 and 23. Four and three make 7 loose sticks. We have 3 bundles. That is 37 sticks. Check the label so nobody gets the wrong number of sticks.'},
    {scene:'empty',title:'No loose sticks',text:'Add 20 and 20. Both stalls have only bundles. Write 0 under Ones. Four bundles and no loose sticks make 40.'},
  ],
  guided:[[12,15],[14,23],[20,20]],
  check:[[23,15],[16,12],[10,30]],
  retry:[[14,25],[13,14],[10,20]],
};
