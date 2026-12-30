const step=(scene,title,text)=>({scene,title,text});
const hide=(toy,kind,goal,clue,flip=false)=>({kind,toy,goal,flip,prompt:'Put '+toy+' '+clue+'.'});
const book=(toy,goal,flip=false)=>({kind:'book',toy,goal,flip,prompt:'Is '+toy+' above or below the book?'});
const lid=(toy,flip=false)=>({kind:'lid',toy,flip,prompt:'Which toy is resting on top of a box? Tap the toy.'});
function hiding(toy,flip=false){
  return [
    hide(toy,'box','inside','inside the box',flip),
    hide(toy,'chair','beside','beside the chair',flip),
    hide(toy,'facing','behind','behind the chair',flip),
    hide(toy,'box','outside','outside the box',!flip),
    hide(toy,'chairs','between','between the chairs',!flip),
    hide(toy,'facing','front','in front of the chair',!flip),
    book(toy,'above',flip),book(toy,'below',!flip),lid(toy,flip),
  ];
}
export const teddy={
  id:'M14-L119',title:'Where Is Teddy?',short:'Where Is Teddy?',type:'toy-positions',art:['🧸','📦','🐰'],
  intro:'Let’s play hide and seek with Teddy.',model:'Look at the box first. Where is Teddy?',
  teaching:[
    step('box','In or out?','Teddy is inside the box. Can you see his ears? Tap Take Teddy out. Now he is outside the box.'),
    step('gap','Is Teddy touching the box?','Teddy sits on top of the box. Tap Lift Teddy. Now he is above the box. Look at the gap! The box is below him.'),
    step('book','Above and below','Teddy is above the book. Where will he be if we move him down past the book? Tap Move down.'),
    step('chair','Beside and between','Teddy sits beside a chair. That means next to it. Tap Add a chair. Now Teddy is between two chairs.'),
    step('facing','Which way does the chair face?','The arrow points out from the seat. Teddy is in front of the chair. Tap Hide Teddy. He moves behind the back of the chair.'),
    step('count-box','How many bears?','Two bears are inside the box. One is outside. Guess how many bears there are altogether. Tap Count. Then see what happens when one comes out.'),
  ],
  guided:[...hiding('Teddy').slice(0,6),hide('Teddy','gap','top','on top of the box'),{...book('Teddy','below'),prompt:'Give a friend a clue. Is Teddy above or below the book?'},lid('Teddy'),groups('Teddy',3,1,-1)],
  check:[...hiding('Bunny',true),groups('Bunny',2,3,1)],retry:[...hiding('Panda'),groups('Panda',1,3,1)],
};

const plate=(toy,goal,flip=false)=>({kind:'plate',toy,goal,flip,prompt:'Put the '+toy+' to the '+goal+' of the plate.'});
const shelf=(toy,goal,flip=false)=>({kind:'shelf',toy,goal,flip,prompt:'Help Ada tidy up. Put the '+toy+' on the '+goal+' shelf.'});
const distance=(goal,flip=false,variant=0)=>({kind:'distance',goal,flip,variant,
  prompt:'Which toy is '+(goal==='near'?'closer to':'farther from')+' the basket? Tap it.'});
const order=(n,side,place,variant=0)=>({kind:'order',n,side,place,variant,
  prompt:'Give one toy a star. Tap the '+['','first','second','third','fourth','fifth'][place]+' toy from the '+side+'.'});
export const sides={
  id:'M14-L120',title:'Left, Right and Where?',short:'Left, Right and Where?',type:'toy-positions',art:['🖐️','🧺','🥁'],
  intro:'Help Ada put her things away.',model:'Find the plate. Look to its left and then to its right.',
  teaching:[
    step('hands','Your left and right','Hold your hands out in front of you. Keep your palms down. Wiggle your left hand. Tap Show right and wiggle your right hand.'),
    step('plate','Set the table','The cup is on the left of the plate. Tap Move right. The cup changes sides. The plate stays still.'),
    step('shelf','Three shelves','The car is on the top shelf. Tap Move down. The middle shelf is between the other two. Move down again to find the bottom shelf.'),
    step('distance','Near and far','The ball is near the basket. The drum is far away. Tap Move basket. Which toy is closer now? Look for the smaller gap.'),
    step('order','Start at the flag','Count from the right. The drum is first. The ball is second. The car is third. Tap Count from left. Is the car still third?'),
    step('many','Three or third?','Three toys have stars. Tap Show third. Count from the flag on the left. This time only the third toy gets a star.'),
    step('count-gaps','How many steps?','Start at the duck. Each move to the next toy is one step. Tap Step to count the gaps. Compare the walks to the car and the ball.'),
  ],
  guided:[plate('cup','left'),plate('cup','right'),shelf('car','top'),shelf('drum','middle'),shelf('ball','bottom'),
    distance('near',true),distance('far'),order(6,'right',3),order(6,'left',3),walks(['boat','car','ball','duck','drum','train'],2,5,true)],
  check:[plate('apple','right',true),shelf('book','middle',true),distance('far',true,1),shelf('ball','top',true),
    plate('cup','left',true),distance('near',false,2),shelf('drum','bottom',true),order(6,'right',4,1),order(6,'left',3,1),walks(['car','kite','duck','rocket','drum','ball'],3,6)],
  retry:[plate('banana','right'),shelf('car','middle'),distance('far',false,2),shelf('drum','top'),
    plate('apple','left'),distance('near',true,1),shelf('book','bottom'),order(5,'right',2,2),order(5,'left',4,2),walks(['plane','train','ball','boat','car'],2,4)],
};

export function groups(toy,inside,outside,delta){
  const name={Teddy:'bear',Bunny:'rabbit',Panda:'panda'}[toy];
  const total=inside+outside;
  const destination=delta>0?'inside':'outside';
  return {kind:'groups',toy,inside,outside,delta,name,total,destination,parts:[
    {key:'sum',prompt:'How many '+name+'s are there altogether?',options:delta>0?[total,inside,total+1,outside]:[inside,outside,total,total+1],answer:total},
    {key:'move',prompt:'Move one '+name+' '+destination+' the box. Drag it or tap it.'},
    {key:'again',prompt:'How many '+name+'s are there now?',options:[total+1,total-1,total],answer:total},
    {key:'why',prompt:'Why are there still '+total+' '+name+'s?',options:['One went away.','One changed places.','One more came.'],answer:'One changed places.'},
  ]};
}
export function walks(names,near,far,more=false){
  const ask=(place,key)=>({key,prompt:'Start at the '+names[0]+'. How many steps to the '+names[place-1]+'?',answer:place-1,options:key==='near'?[place,place-1,place-2]:[place-1,place-2,place]});
  const difference=far-near;
  return {kind:'walks',names,near,far,parts:[
    ask(near,'near'),ask(far,'far'),
    {key:'short',prompt:'Which toy takes fewer steps to reach?',options:near===3?[names[far-1],names[near-1]]:[names[near-1],names[far-1]],answer:names[near-1]},
    {key:'difference',prompt:more?'How many more steps does it take to reach the '+names[far-1]+' than the '+names[near-1]+'?':'How many fewer steps does it take to reach the '+names[near-1]+' than the '+names[far-1]+'?',options:[far-1,difference,near-1],answer:difference},
  ]};
}
