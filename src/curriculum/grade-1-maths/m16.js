import {shop,adventure} from './finale.js';
import {modelStories} from './model-stories.js';
const step=(title,text,scene)=>({title,text,scene});
const puzzle=(kind,a,b,extra={})=>({kind,a,b,...extra});
const receipt=(a,b,price)=>puzzle('receipt',a,b,{price});
const lost=(a,b,item,icon)=>puzzle('start',a,b,{item,icon});
const mystery={
  id:'M16-L126',type:'number-mystery',title:'The Missing Number Mystery',short:'The Missing Number Mystery',art:['🥭','🔍','🧾'],
  intro:'Find the number that is hiding.',model:'Put it back in the box. Do both sides match?',
  teaching:[
    step('How many at first?','Tobi gave away 3 mangoes. He has 5 left. Put the 3 back to find out how many he had at first.','restore'),
    step('Check the start','We think Tobi had 8 mangoes. Take 3 away again. Do we get 5?','verify'),
    step('Hide the total','I have 6 red buttons and 3 blue buttons. The box hides the total. Count both groups.','total'),
    step('Hide a part','There are 9 buttons. I see 6 red ones. How many are under the cup? Count up from 6 to 9.','part'),
    step('Hide the first part','Now I can see 3 blue buttons. There are still 9 in all. Which number goes before the plus sign?','first'),
    step('How many went away?','I had 9 buttons. I have 6 left. Did I take away 4? Try it. Then fix the mistake.','removed'),
    step('Check a receipt','A receipt is a note from a shop. I bought 6 red buttons and 3 blue ones. The note says 8 buttons. Count them to check.','receipt')
  ],
  guided:[puzzle('total',4,3),puzzle('part',5,2),puzzle('first',5,2),puzzle('removed',7,2),lost(7,2,'apples','🍎'),receipt(5,2,8)],
  check:[puzzle('total',8,4),puzzle('part',7,5),puzzle('first',7,5),puzzle('removed',12,5),lost(13,4,'oranges','🍊'),receipt(7,5,11)],
  retry:[puzzle('total',6,4),puzzle('part',6,4),puzzle('first',6,4),puzzle('removed',10,4),lost(10,4,'pears','🍐'),receipt(6,4,9)]
};
const picnic={
  id:'M16-L079',type:'picnic-measure',title:'Plan a Toy Picnic',short:'Plan a Toy Picnic',art:['🧺','🧸','📏'],
  intro:'Help the toys get ready for a picnic.',model:'Check what fits. Measure the food and drink. Share the snacks fairly.',
  teaching:[
    step('Will it fit?','The tray is 5 blocks wide. The box is 4 blocks wide. I line up the left ends. Will the box fit?','fit'),
    step('Mind the gap','I left a gap between the blocks. That makes the row look too long. Slide the blocks together.','gap'),
    step('Pack the lighter bag','I put a bag on the scale. I add equal cubes until both sides are level. The bag that needs fewer cubes is lighter.','mass'),
    step('Fill the jugs','I fill each jug to its line. I use the same cup each time. Which jug needs more cups of water?','water'),
    step('When shall we eat?','At 2 o’clock the long hand points to 12. Half an hour later it points to 6. The short hand moves halfway from 2 to 3.','clock'),
    step('A fair share','I have 8 sandwiches for 4 toys. Give each toy one sandwich. Keep going until all the sandwiches are shared.','deal'),
    step('Half a cake','Cut one cake into 2 equal pieces. Each piece is one half. Are these two pieces the same size?','half'),
    step('A quarter of a cake','Cut both halves in half again. Now we have 4 equal pieces. Each piece is one quarter.','quarter')
  ],
  guided:[puzzle('fit',6,5),puzzle('mass',4,2),puzzle('water',3,2),puzzle('clock',3,1),puzzle('deal',6,3),puzzle('cake',2,0),puzzle('cake',4,0)],
  check:[puzzle('fit',7,6),puzzle('mass',3,5),puzzle('water',4,6),puzzle('clock',4,0),puzzle('deal',12,4),puzzle('cake',2,1),puzzle('cake',4,1)],
  retry:[puzzle('fit',4,5),puzzle('mass',3,1),puzzle('water',5,2),puzzle('clock',5,0),puzzle('deal',8,2),puzzle('cake',2,2),puzzle('cake',4,2)]
};
export const m16=[...modelStories,mystery,picnic,shop,adventure];
