import {panel,tools} from './shape-art.js';
import {strip,marks,dots} from './model-art.js';
import {teachingPanel} from './survey-art.js';

const buttons=(a,b)=>strip(marks('🔴',a)+marks('🔵',b));
const cover='<span class="mystery-box" data-basket="box">?</span>';
function demo(scene,shown=false){
  const count=shown?8:5;
  const sum=buttons(6,3);
  const views={
    restore:[strip(marks('🥭',count))+(shown?'':strip('Given away '+marks('🥭',3))),shown?'5 + 3 = 8. He started with 8.':'? − 3 = 5','Put 3 back'],
    verify:[dots(8,shown?-3:0,'🥭'),shown?'8 − 3 = 5. It works!':'8 − 3 = ?','Take away 3'],
    total:[sum,shown?'6 + 3 = 9 buttons':'6 + 3 = ?','Count them all'],
    part:[shown?sum:strip(marks('🔴',6)+' ☕'),shown?'7, 8, 9. That’s 3 more! 6 + 3 = 9.':'6 + ? = 9','Lift the cup'],
    first:[shown?sum:strip('☕ '+marks('🔵',3)),shown?'6 were hiding. 6 + 3 = 9.':'? + 3 = 9','Lift the cup'],
    removed:[dots(9,shown?-3:-4),shown?'9 − 3 = 6. We took away 3.':'9 − 4 leaves 5. We need 6 left.','Put one back'],
    receipt:[sum,shown?'6 + 3 = 9. The note was 1 short.':'🧾 6 + 3 = 8. Is that right?','Check the note']
  };
  return teachingPanel(views[scene],shown);
}
export function mysteryAnswer({a,b,kind}){
  if(kind==='first'||kind==='start')return a;
  if(kind==='part'||kind==='removed')return b;
  return a+b;
}
export function mysteryQuestion({kind,a,b,item,price}){
  switch(kind){
    case 'total':return 'What is '+a+' plus '+b+'?';
    case 'first':return 'What number plus '+b+' makes '+(a+b)+'?';
    case 'part':return a+' plus what number makes '+(a+b)+'?';
    case 'removed':return 'I had '+a+' buttons. I have '+(a-b)+' left. How many did I give away?';
    case 'start':return 'I gave away '+b+' '+item+'. I have '+(a-b)+' left. How many did I have at first?';
    case 'receipt':return 'I bought '+a+' red buttons and '+b+' blue ones. The receipt says '+price+'. What total should it show?';
  }
}
function equation({kind,a,b},x){
  return {total:a+' + '+b+' = '+x,receipt:a+' + '+b+' = '+x,first:x+' + '+b+' = '+(a+b),
    part:a+' + '+x+' = '+(a+b),removed:a+' − '+x+' = '+(a-b),start:x+' − '+b+' = '+(a-b)}[kind];
}
const action=(id,label)=>'<button class="quiet" id="mystery-'+id+'" data-mystery="'+id+'">'+label+'</button>';
export function createNumberMystery({task,state,lesson,activity,report,error,finishRound,narration}){
  let reveal,verify;
  function reset(){reveal=false;verify=false;}
  function prompt(){
    if(verify)return 'Check the start. Take away '+task().b+'. How many are left?';
    return mysteryQuestion(task())+' Tap a number or drag it to the box.';
  }
  function clue(){
    const {kind,a,b}=task();
    if(verify)return 'Count only the ones that are still here.';
    if(kind==='start')return 'Put the ones you gave away back with the ones left.';
    if(kind==='removed')return 'Count from '+(a-b)+' up to '+a+'. How many steps?';
    if(kind==='part'||kind==='first')return 'Count the empty spaces. Each needs one button.';
    return 'Count both colours. Touch each button just once.';
  }
  function board(){
    const t=task(),{a,b,kind,icon,price}=t;
    const done=state.roundDone;
    const answer=mysteryAnswer(t);
    const open=done||reveal;
    let art=buttons(a,b);
    if(kind==='part'||kind==='first'){
      const missing=kind==='first'?a:b;
      art=open?art:strip((kind==='part'?marks('🔴',a):'')+marks('○',missing)+(kind==='first'?marks('🔵',b):''));
    }
    if(kind==='removed')art=open?dots(a,-b):strip('Left '+marks('🔴',a-b));
    if(kind==='start')art=verify||done?dots(a,-b,icon):open?strip(marks(icon,a-b)+marks(icon,b)):strip('Left '+marks(icon,a-b))+strip('Given away '+marks(icon,b));
    if(kind==='receipt')art=strip('🧾 '+(done?'Correct total '+answer:'Shop total '+price))+art;
    const expr=verify&&!done?a+' − '+b+' = '+cover:equation(t,done?answer:cover);
    const n=verify?a-b:answer;
    const values=[n-1,n,n+1];
    const tiles=values.map((_,i)=>values[(i+a+state.round+Number(state.alternate))%3]).map(v=>
      '<button class="number" id="mystery-'+v+'" data-answer="'+v+'" data-drag-icon="'+v+'">'+v+'</button>').join('');
    const helper=!open&&!verify&&['first','part','removed','start'].includes(kind)?action('show',kind==='start'?'Put them back':'Show the parts'):'';
    return panel(art+'<div class="mystery-sum">'+expr+'</div>'+(done?'':tools(tiles)+tools(helper)));
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(n!==(verify?t.a-t.b:mysteryAnswer(t)))return error(clue(),'mystery-'+n);
    if(t.kind==='start'&&!verify){verify=true;return report('You found the starting number.','instruction');}
    finishRound(equation(t,mysteryAnswer(t))+'. Both sides match!');
  }
  function handle({dataset}){
    if(dataset.demo!==undefined){
      narration.stop();
      activity.querySelector('.shape-lab').outerHTML=demo(lesson().teaching[state.round].scene,dataset.demo==='1');
      return activity.querySelector('#record-demo').focus({preventScroll:true});
    }
    if(dataset.mystery==='show'){reveal=true;report('Look at both parts.','instruction');}
  }
  return {reset,board,prompt,answer,handle,teachingArt:scene=>demo(scene),hint:()=>report(clue(),'hint'),drop:(source,target)=>{if(target==='box')answer(Number(source.answer));}};
}
