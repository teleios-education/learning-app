const step=(title,text,scene)=>({title,text,scene});
const story=(kind,a,b,item,icon,text)=>({kind,a,b,item,icon,text});
const models={
  id:'M16-L078', type:'maths-model', title:'Choose a Maths Model', short:'Choose a Maths Model', art:['🍊','✏️','🐸'],
  intro:'Show a story in two ways.',model:'Each dot stands for one thing. You can also show what happens with jumps.',
  teaching:[
    step('One dot for each orange','Ada has 5 oranges. She gets 3 more. How many are there now? Tap Show dots. Each dot stands for one orange.','oranges'),
    step('Jump forwards','Start at 5. The first jump lands on 6. Jump forwards 3 times. Where will you land?','forward'),
    step('When some go away','7 birds sit on a branch. 2 fly away. Cross out 2 dots. Count the dots that are left.','cross'),
    step('Jump back','Start at 7. Jump back to 6, then to 5. We went back 2 steps. We have 5 birds left.','back'),
    step('Make up a story','7 − 2 means start with 7 and take away 2. I had 7 apples. I ate 2. I have 5 left. What else could you use?','invent')
  ],
  guided:[story('join',4,2,'buttons','🔵','I have 4 buttons. I find 2 more. How many do I have now?'),story('take',8,3)],
  check:[story('join',6,4,'birds','🐦','6 birds are in a tree. 4 more land. How many birds are there now?'),story('take',9,3)],
  retry:[story('join',3,5,'cars','🚗','3 cars are parked. 5 more arrive. How many cars are here now?'),story('take',7,4)]
};
const actions={
  id:'M16-L125', type:'maths-model', title:'Which Maths Do I Need?', short:'Which Maths Do I Need?', art:['🐚','🧺','🍽️'],
  intro:'What happens in each story?', model:'Choose what to do. Show your idea with the objects.',
  teaching:[
    step('Join','I have 4 shells. I find 3 more. I put them together. How many shells do I have now?','join'),
    step('Take away','I have 7 shells. I give 2 away. I take those 2 out. How many are left?','take'),
    step('Compare','I have 7 shells. Ada has 5. How many more do I have? Match them in pairs. Count just the shells without a partner.','compare'),
    step('Make groups','I fill 3 bags. I put 2 shells in each bag. To find the total, count all the shells.','groups'),
    step('Share','I have 6 shells. I share them between 3 friends. Give each friend one shell at a time. Count the shells for just one friend.','share'),
    step('Which number do I want?','Look at the same 3 bags. There are 6 shells altogether. There are 2 in each bag. Can you point to just one share?','each')
  ],
  guided:[
    story('join',5,2,'apples','🍎','Ada has 5 apples. She gets 2 more. How many does she have now?'),
    story('take',8,3,'balls','⚽','There are 8 balls. I give 3 away. How many are left?'),
    story('groups',2,4,'cakes','🧁','There are 2 plates. Each has 4 cakes. How many cakes are there in all?'),
    story('share',8,2,'cakes','🧁','Share 8 cakes equally between 2 plates. How many go on each plate?'),
    story('compare',6,4,'stars','⭐','I have 6 stars. Ada has 4. How many more stars do I have?')
  ],
  check:[
    story('compare',8,5,'cars','🚗','I have 8 cars. Ada has 5. How many more cars do I have?'),
    story('share',12,4,'berries','🍓','Put 12 berries on 4 plates. Each plate gets the same number. How many go on each plate?'),
    story('join',6,3,'birds','🐦','6 birds sit in a tree. 3 more arrive. How many birds are there now?'),
    story('groups',3,4,'buns','🧁','There are 3 rows of buns. Each row has 4 buns. How many buns are there in all?'),
    story('take',9,4,'mangoes','🥭','I have 9 mangoes. I give 4 to Ada. How many do I have left?')
  ],
  retry:[
    story('compare',9,7,'shells','🐚','I have 9 shells. Ada has 7. How many more shells do I have?'),
    story('share',10,5,'apples','🍎','Put 10 apples on 5 plates. Each plate gets the same number. How many go on each plate?'),
    story('join',4,4,'boats','⛵','4 boats are on the lake. 4 more sail in. How many boats are there now?'),
    story('groups',2,5,'eggs','🥚','There are 2 rows of eggs. Each row has 5 eggs. How many eggs are there in all?'),
    story('take',7,3,'pencils','✏️','I have 7 pencils. I give 3 away. How many are left?')
  ]
};
export const modelStories=[models,actions];
