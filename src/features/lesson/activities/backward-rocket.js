const wrap=body=>'<section class="first-sums return-flight">'+body+'</section>';
const jumps=n=>n+(n===1?' jump':' jumps');
const equation=(start,goal,done)=>`<strong class="ten-sum">${start} − ${goal} = ${done?start-goal:'?'}</strong>`;
function track(start,taken,active=false) {
  const here=start-taken;
  const high=Math.max(5,start-Math.max(0,taken-5));
  const tag=active?'button':'span';
  const cells=Array.from({length:6},(_,i)=>{
    const n=high-5+i,at=n===here;
    const control=active?`id="pad-${n}" data-pad="${n}" data-basket="pad-${n}" ${at?'data-drag-icon="🚀"':''}`:'';
    const style=at?'here':n>here&&n<=start?'visited':'';
    return `<${tag} class="launch-pad ${style}" ${control} aria-label="${at?'Rocket on ':''}${n}${n===start?', start':''}">
      ${at?'<i>🚀</i>':''}<b>${n}</b>${n===start?'<small>Start</small>':''}</${tag}>`;
  }).join('');
  return '<div class="back-track">'+cells+'</div>';
}
function teachingArt(scene) {
  const [start,goal,taken]={start:[7,2,0],first:[7,2,1],second:[7,2,2],zero:[3,3,3]}[scene];
  const path=Array.from({length:taken},(_,i)=>'<span>Jump '+(i+1)+' · '+(start-i-1)+'</span>').join('');
  return wrap(equation(start,goal,taken===goal)+track(start,taken)+
    (taken?'<div class="jump-notes">'+path+'</div>':'<strong>0 jumps</strong>'));
}

export function createBackwardRocket({task,state,report,error,finishRound}) {
  let taken;
  function reset() { taken=0; }
  function prompt() {
    const [start,goal]=task();
    if(!taken) return 'Jump back '+goal+' '+(goal===1?'space':'spaces')+' from '+start+'. Tap the number just to the left of the rocket or drag the rocket there.';
    if(state.stage==='guided') {
      if(taken===goal) return 'You made '+jumps(goal)+'! Tap “Land here”.';
      if(taken>goal) return 'You went too far. Tap “Undo” to go back one step.';
      return 'Make '+(goal-taken)+' more '+(goal-taken===1?'jump':'jumps')+' to the left.';
    }
    return 'Jump back '+goal+' '+(goal===1?'space':'spaces')+' from '+start+'. Tap “Land here” when you finish.';
  }
  function board() {
    const [start,goal]=task();
    const status=state.stage==='guided'||state.roundDone?jumps(taken):'🚩 Started on '+start;
    return wrap(equation(start,goal,state.roundDone)+track(start,taken,!state.roundDone)+
      '<strong aria-live="polite">'+status+'</strong>'+
      (state.roundDone?'':`<div class="sum-tools">
        <button class="quiet" id="step-back" data-action="step-back" ${taken===start?'disabled':''}>← Jump back 1</button>
        <button class="quiet" data-action="undo-jump" ${taken?'':'disabled'}>Undo</button></div>
        <button class="primary" data-action="land" ${taken?'':'disabled'}>Land here</button>`));
  }
  function clue() {
    const [start,goal]=task();
    if(!taken) return 'The start is not a jump. Your first jump lands on '+(start-1)+'.';
    if(taken>goal) return 'You made '+jumps(taken)+'. That is too far. Tap “Undo” to move right one space.';
    if(taken===goal) return 'You made '+jumps(goal)+'. Tap “Land here”.';
    return 'You made '+jumps(taken)+'. Keep jumping left until you make '+jumps(goal)+'.';
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    const [start,goal]=task();
    if(d.action==='land') {
      if(taken!==goal) return error(clue(),'instruction');
      return finishRound(start+' minus '+goal+' equals '+(start-goal)+'. You landed on '+(start-goal)+'!');
    }
    if(d.action==='undo-jump'&&taken) taken--;
    else if(d.action==='step-back'||d.pad!==undefined) {
      if(taken===start) return report('You are on zero. You cannot jump back any more.','instruction');
      if(d.pad!==undefined&&Number(d.pad)!==start-taken-1) {
        return error('Jump one space at a time. Choose the number just to the left of '+(start-taken)+'.','instruction');
      }
      taken++;
    } else return;
    report('',taken===start?'instruction':d.action==='step-back'?'step-back':'pad-'+(start-taken));
  }
  function drop(d,target) {
    if(d.pad===String(task()[0]-taken)&&target.startsWith('pad-')) handle({dataset:{pad:target.slice(4)}});
  }
  return {reset,prompt,board,teachingArt,handle,drop,hint:()=>report(clue(),'hint')};
}
