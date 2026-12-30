import {countingModels,createToyCounting} from './toy-counting.js';
import {room,token,hands,toyNames} from './toy-room.js';
import {panel,tools,choices} from './shape-art.js';

export const indexFromEnd=(n,side,place)=>side==='left'?place-1:n-place;
const digits=['1st','2nd','3rd','4th','5th','6th'];
const frame=(art,controls='')=>'<div class="toy-room"><svg viewBox="0 0 320 220" aria-hidden="true">'+art+'</svg>'+controls+'</div>';
const demos={
  box:[['inside','Take Teddy out','Teddy is inside the box.'],['outside','Put Teddy in','Now Teddy is outside the box.']],
  gap:[['top','Lift Teddy','Teddy touches the top.'],['above','Lower Teddy','The box is below Teddy. See the gap?']],
  book:[['above','Move down','Teddy is above the book.'],['below','Move up','Teddy is below the book.']],
  chair:[['beside','Add a chair','Teddy is beside one chair.'],['between','Take a chair away','Teddy is between the chairs.']],
  facing:[['front','Hide Teddy','Teddy is in front of the seat.'],['behind','Bring Teddy back','Teddy is behind the chair.']],
  hands:[['left','Show right','This is your left hand.'],['right','Show left','This is your right hand.']],
  plate:[['left','Move right','The cup is on the left.'],['right','Move left','Now it is on the right.']],
  shelf:[['top','Move down','Top shelf'],['middle','Move down','Middle shelf'],['bottom','Back to the top','Bottom shelf']],
  distance:[['near','Move basket','The ball is closer.'],['far','Move basket back','Now the drum is closer.']],
  order:[['right','Count from left','The car is third from the right.'],['left','Count from right','The car is fourth from the left.']],
  many:[['left','Show third','Three toys get stars.'],['left','Show three','Only the third toy gets a star.']],
};
const hints={
  inside:'Look for the opening in the box.',outside:'Find a place away from the box.',
  front:'Look where the arrow points. That is the front.',behind:'Find the tall back of the chair. Look on that side.',
  beside:'Find the place next to the chair, near the floor.',between:'Find the gap with a chair on each side.',
  above:'Look higher than the book.',below:'Look lower than the book.',
  top:'Find the highest shelf.',middle:'Find the shelf with one above it and one below it.',bottom:'Find the lowest shelf.',
  left:'Hold out your left hand. Look on that side of the plate.',right:'Hold out your right hand. Look on that side of the plate.',
  near:'Look for the smaller gap to the basket.',far:'Look for the bigger gap to the basket.',
};
function hintFor(t){
  if(t.kind==='gap'||t.kind==='lid')return 'Look for the top of the box. The toy must touch it.';
  if(t.kind==='order')return 'Start at the flag on the '+t.side+'. Count the first toy as one.';
  return hints[t.goal];
}
function row(t,show,many=false){
  const goal=indexFromEnd(t.n,t.side,t.place);
  return '<div class="toy-row">'+toyNames[t.variant].slice(0,t.n).map((name,i)=>{
    const rank=t.side==='left'?i:t.n-i-1;
    const label=show&&rank<t.place?digits[rank]:'';
    const marked=show&&(many?rank<3:goal===i);
    const inside='<span>'+(rank===0?'🚩':'')+'</span><span class="toy-star">'+(marked?'⭐':'')+'</span>'+token(name)+'<strong style="--count:'+rank+'">'+label+'</strong>';
    return show?'<div>'+inside+'</div>':'<button aria-label="'+name+'" id="answer-'+i+'" data-answer="'+i+'">'+inside+'</button>';
  }).join('')+'</div>';
}
function lessonPicture(key,i){
  if(countingModels[key])return countingModels[key](i);
  const [at,label,caption]=demos[key][i];
  let scene;
  if(key==='hands')scene=frame(hands(i===1));
  else if(key==='many'||key==='order')scene=row({n:6,variant:0,side:at,place:key==='order'&&i?4:3},true,key==='many'&&!i);
  else{
    const kind=key==='chair'&&i?'chairs':key;
    const toy=key==='plate'?'cup':key==='shelf'?'car':'Teddy';
    scene=frame(room({kind,toy,flip:key==='distance'&&i===1,demo:true},at)[0]);
  }
  return panel(scene+'<p class="toy-caption" aria-live="polite">'+caption+'</p>'+tools('<button class="quiet" data-toy-step="'+((i+1)%demos[key].length)+'">'+label+'</button>'));
}
const isFind=t=>['lid','distance'].includes(t.kind);
function places(t){
  if(t.kind==='book')return t.flip?['below','above']:['above','below'];
  return room(t,null)[1].map(p=>p[0]);
}
export function accepts(t,i){
  if(t.kind==='order')return indexFromEnd(t.n,t.side,t.place)===i;
  const goal=t.kind==='lid'?(t.flip?'right':'left'):t.goal;
  return places(t)[i]===goal;
}
function result(t){
  if(t.kind==='order'){
    const i=indexFromEnd(t.n,t.side,t.place);
    return 'The '+toyNames[t.variant][i]+' is '+digits[i]+' from the left and '+digits[t.n-1-i]+' from the right.';
  }
  if(t.kind==='distance')return t.goal==='near'?'That toy is closer to the basket.':'That toy is farther from the basket.';
  if(t.kind==='lid')return 'The toy touches the top of the box!';
  if(t.kind==='book')return t.toy+' is '+t.goal+' the book.';
  if(t.kind==='shelf')return 'The '+t.toy+' is on the '+t.goal+' shelf.';
  return t.prompt.replace('Put '+t.toy,t.toy+' is').replace('Put the '+t.toy,'The '+t.toy+' is');
}
export function createToyPositions(context){
  const {lesson,state,task,activity,report,error,finishRound}=context;
  const counting=createToyCounting(context);
  let ready;
  function reset(){ready=false;counting.reset();}
  function board(){
    const t=task(),done=state.roundDone;
    if(t.parts)return counting.board();
    if(t.kind==='order')return panel(row(t,done));
    const [art,slots]=room(t,done?t.goal:null);
    if(t.kind==='book')return panel(frame(art)+(done?'':choices(places(t).map(s=>s==='above'?'Above':'Below'))));
    const find=isFind(t);
    const targets=slots.map(([id,x,y],i)=>{
      if(done&&!find)return '';
      if(done&&!accepts(t,i))return '';
      const pos='style="left:'+x/3.2+'%;top:'+y/2.2+'%"';
      if(done)return '<span class="toy-found" '+pos+'>✓</span>';
      const label=find?(x<160?'Left toy':'Right toy'):'Place '+(i+1)+', '+id;
      return '<button class="toy-place '+(find?'pick-toy':'')+'" id="answer-'+i+'" data-answer="'+i+'" data-basket="'+i+'" aria-label="'+label+'" '+pos+'>'+(find?'':'+')+'</button>';
    }).join('');
    const tray=done||find?'':'<p class="toy-caption">'+(ready?'Tap a + to put it there.':'Drag to a + or tap a +.')+'</p><button id="toy-source" aria-label="Pick up '+t.toy+'" aria-pressed="'+ready+'" data-drag-icon="◆" data-action="pick-toy">'+token(t.toy)+'</button>';
    return panel(frame(art,targets)+tray);
  }
  function answer(i){
    const t=task();
    if(t.parts)return counting.answer(i);
    if(!accepts(t,i))return error(hintFor(t),'answer-'+i);
    finishRound(result(t));
  }
  function handle(b){
    if(b.dataset.shift)return counting.shift(b.dataset.shift,task().destination);
    if(b.dataset.toyStep!==undefined){
      activity.querySelector('.shape-lab').outerHTML=lessonPicture(lesson().teaching[state.round].scene,Number(b.dataset.toyStep));
      activity.querySelector('[data-toy-step]').focus({preventScroll:true});
    }else if(b.dataset.action==='pick-toy'){
      ready=true;report('','toy-source');
    }
  }
  return {reset,teachingArt:key=>lessonPicture(key,0),board,answer,handle,prompt:()=>task().parts?counting.prompt():task().prompt,
    hint:()=>task().parts?counting.hint():report(hintFor(task()),'hint'),
    drop:(source,target)=>task().parts?counting.shift(source.shift,target):answer(Number(target))};
}
