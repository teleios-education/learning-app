import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums plum-picnic">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
function trays(count,capacity,added=0) {
  function tray(start) {
    const cells=Array.from({length:10},(_,i)=>{
      const index=start+i;
      return '<span class="'+(index<count&&index>=count-added?'fresh':'')+'">'+(index<count?'<i></i>':'')+'</span>';
    });
    return '<div class="plum-tray">'+cells.join('')+'</div>';
  }
  return tray(0)+(capacity>10?tray(10):'');
}
function teachingArt(scene) {
  const [count,capacity,label,added=0]={
    plums:[9,9,'9 − 0 = ?'],none:[9,9,'9 − 0 = 9'],all:[0,9,'9 − 9 = 0'],
    add:[16,16,'16 + 0 = 16'],stay:[16,16,'16 − 0 = 16'],empty:[0,16,'16 − 16 = 0'],
    double:[20,20,'10 + 10 = 20',10],ones:[14,14,'11 + 3 = 14',3],remove:[6,18,'18 − 10 = 8'],
  }[scene];
  const away=capacity-count;
  return wrap(trays(count,capacity,added)+(away?'<b>🧺 In the basket · '+away+'</b>':'')+
    maths(label)+(scene==='remove'?maths('8 − 2 = 6'):''));
}

export function createOperations({state,task,report,error,finishRound}) {
  let moved,phase;
  function model(){
    const [a,b,op]=task(),add=op==='+';
    const result=add?a+b:a-b;
    return {a,b,op,add,result,all:result===0,zero:b===0};
  }
  function reset(){
    moved=0;
    const {all,zero}=model();
    phase=all||zero?'answer':'move';
  }
  function prompt(){
    const {a,b,add,all,zero}=model();
    if(state.roundDone) return 'You counted the plums!';
    if(phase==='why') return all?'Why are there no plums left?':'Why did the number of plums stay the same?';
    if(phase==='move'){
      const left=b-moved;
      return (add?'Add ':'Take away ')+left+(moved?' more':'')+(left===1?' plum.':' plums.')+' Tap a card or drag it to the tray.';
    }
    if(zero||all) return 'There are '+a+' plums. '+(add?'Add ':'Take away ')+b+'. How many plums are '+(a>10?'on the trays?':'on the tray?');
    return 'How many plums are on the trays? Choose a number.';
  }
  function board(){
    const {a,b,op,add,result,zero,all}=model();
    const revealed=state.roundDone||phase==='why';
    const count=revealed?result:add?a+moved:a-moved;
    const sum=maths(a+' '+op+' '+b+' = '+(revealed?result:'□'));
    const art='<div class="picnic-target" data-basket="tray">'+trays(count,Math.max(a,result),add?moved:0)+'</div>';
    const tally=!add&&a>count?'<b>🧺 In the basket · '+(a-count)+'</b>':'';
    if(state.roundDone) return wrap(art+tally+sum);
    if(phase==='move'){
      const cards=[1,10].map(n=>'<button class="quiet" id="move-'+n+'" data-move="'+n+'" data-drag-icon="'+op+n+'">'+
        (add?'Add ':'Take away ')+n+'</button>').join('');
      return wrap(art+tally+sum+'<b>'+moved+' of '+b+' moved</b><div class="clue-options">'+cards+'</div>');
    }
    if(phase==='why'){
      const reasons=add?['I added no plums.','I added all the plums.']:['I took away no plums.','I took away all the plums.'];
      return wrap(art+tally+sum+'<div class="clue-options">'+reasons.map((text,i)=>
        '<button class="quiet" id="why-'+i+'" data-why="'+i+'">'+text+'</button>').join('')+'</div>');
    }
    const choices=zero||all?[0,a,a-1]:[result-1,result,result===20?10:result+1];
    const offset=(a+b+Number(add))%3;
    return wrap(art+tally+'<div class="match-drop" data-basket="sum">'+sum+'</div>'+lineCards(choices.slice(offset).concat(choices.slice(0,offset))));
  }
  function clue(){
    const {a,b,add,all,zero}=model();
    if(all) return 'All '+a+' go into the basket. Which number means none are left?';
    if(zero) return (add?'Adding zero puts no new plums on the tray.':'Taking away zero leaves every plum on the tray.')+' Count the plums you started with.';
    if(phase==='move') return b-moved<10?'You need fewer than 10. Move one plum at a time.':'One full tray holds 10. You can move 10 together.';
    return 'Count only the plums on the trays. Each full tray holds 10.';
  }
  function handle({dataset:d}){
    if(state.roundDone) return;
    const {a,b,all}=model();
    if(phase==='why'&&d.why!==undefined){
      if(Number(d.why)!==Number(all)) return error(clue(),'why-'+d.why);
      return finishRound(all?'All '+a+' went into the basket. None are left!':'No plums moved. All '+a+' stayed!');
    }
    if(phase!=='move'||d.move===undefined) return;
    const n=Number(d.move);
    if(![1,10].includes(n)||n>b-moved) return error(clue(),'instruction');
    moved+=n;
    if(moved===b) phase='answer';
    report('',phase==='answer'?'instruction':'move-'+n);
  }
  function answer(n){
    if(state.roundDone||phase!=='answer') return;
    const {a,add,b,all,zero,result}=model();
    if(n!==result) return error(clue(),'answer-'+n);
    if(zero||all){
      phase='why';
      return report('','instruction');
    }
    finishRound(a+(add?' plus ':' minus ')+b+' equals '+result+'!');
  }
  function drop(d,target){
    if(target==='tray'&&d.move!==undefined) handle({dataset:d});
    if(target==='sum'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,prompt,board,teachingArt,answer,handle,drop,hint:()=>report(clue(),'hint')};
}
