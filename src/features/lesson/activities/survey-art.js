import {panel,tools,choices} from './shape-art.js';
import {caption} from './movement-art.js';

const icons={Bear:'🧸',Robot:'🤖',Duck:'🦆',Rabbit:'🐰',Cat:'🐱',Elephant:'🐘'};
export const face=name=>icons[name]||'🧒🏾';
export const tile=(name,value)=>'<span class="record-card"><span>'+face(name)+' '+name+'</span><b>'+value+'</b></span>';
export const tray=items=>'<div class="record-tray">'+items.join('')+'</div>';
export const draggable=html=>'<div class="record-drag" data-drag-icon="🗂️">'+html+'</div>';
export function bins(labels,groups,active=false){
  return '<div class="record-bins">'+labels.map((label,i)=>{
    const content='<b>'+label+'</b><span>'+groups[i].join('')+'</span>';
    return active?'<button class="quiet" id="answer-'+i+'" data-answer="'+i+'" data-basket="'+i+'">'+content+'</button>':'<div>'+content+'</div>';
  }).join('')+'</div>';
}
export function ruler(name,h,raised=false){
  const wall=h>=90,min=wall?90:0,bottom=raised?1:0;
  return '<div class="survey-measure"><strong>'+name+'</strong>'+
    '<div class="survey-ruler" role="img" aria-label="'+name+' starts at '+bottom+' cm. The top reaches '+(h+bottom)+' cm.">'+
    (raised?'<div class="toy-block"></div>':'')+
    '<div class="survey-height" style="bottom:'+bottom*10+'%;--height:'+(h-min)*10+'%"><span>'+face(name)+'</span></div>'+
    Array.from({length:11},(_,i)=>'<span class="survey-mark" style="--mark:'+i*10+'%"><span>'+(i+min)+' cm</span></span>').join('')+
    '</div><small>'+(wall?'Top of the wall chart · Feet at 0 cm':'Floor · 0 cm')+'</small></div>';
}
export function bars(values){
  return '<div class="toy-bars">'+values.map(([name,h])=>'<div><strong>'+h+' cm</strong><span style="height:'+h*16+'px">'+face(name)+'</span><b>'+name+'</b></div>').join('')+'</div>';
}
const card=(name,n)=>tile(name,n+' years old');
export function surveyDemo(scene,shown){
  const ada=card('Ada',6),tobi=card('Tobi',6),z=card('Zainab',5);
  const two=bins(['5 years old','6 years old'],[[z],[ada,tobi]]);
  switch(scene){
    case 'ask':return [shown?ada:'<div class="friend">👧🏾 Ada</div>',shown?'I am six years old. We write 6 on Ada’s card.':'How old are you, Ada?','Ask'];
    case 'duplicate':return [tray(shown?[ada,tobi]:[ada,ada,tobi]),shown?'Two friends. Two cards.':'Can you spot the extra card?','Check cards'];
    case 'classify':return [shown?two:tray([ada,tobi,z]),shown?'Now the sixes are together.':'Look at the ages on the cards.','Sort by age'];
    case 'different':return [two,'3 children · 2 different ages'];
    case 'equal':return [shown?bins(['5 years old','6 years old'],[[z,card('Chidi',5)],[ada,tobi]]):two,shown?'Two in each group. They are equal!':'Which group will change?','Add Chidi'];
    case 'zero':return [ruler('Bear',8,!shown),shown?'Now Bear starts at 0. He is 8 cm tall.':'The block adds 1 cm.','Remove block'];
    case 'read':return [ruler('Bear',8),tile('Bear','8 cm')];
    case 'wall':return [ruler('Ada',96),'We write 96 cm on Ada’s card.'];
    case 'repeat':return [bars([['Duck',6],['Bear',8],['Robot',8],['Rabbit',9]]),shown?bins(['6 cm','8 cm','9 cm'],[['🦆'],['🧸','🤖'],['🐰']]):'Find the two toys that match.','Group the toys'];
    case 'gap':return [bars([['Duck',6],['Rabbit',9]]),shown?'7, 8, 9. That is 3 steps. 9 − 6 = 3 cm.':'Start at 6.','Count up'];
    case 'band':return [(shown?'':tile('Robot','7 cm'))+bins(['6 to 7 cm','8 to 9 cm'],[shown?['🤖 7 cm']:[],[]]),shown?'7 belongs with 6.':'Look at both ends of each group.','Place the card'];
  }
}
export function teachingPanel([art,note,label],shown){
  return panel(art+caption(note)+(label?tools('<button class="quiet" id="record-demo" data-demo="'+(shown?'0':'1')+'">'+(shown?'Show again':label)+'</button>'):''));
}
export function surveyBoard(step,done){
  return panel(step.art+(step.groups?bins(step.options,step.groups,!done):done?'':choices(step.options)));
}
