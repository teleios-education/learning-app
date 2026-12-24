import { lineCards } from './number-line.js';
import { sticks } from './stick-street.js';

const flights = {
  hands:[5,10,15], five:[15,20,25], back5:[25,20,15],
  ten:[10,20,30], forward10:[30,40,50], back10:[50,40,30],
};
const group = (total,size) => size===10 ? sticks(total) :
  '<span class="flight-hands" role="img" aria-label="'+total+' fingers">'+'🖐️'.repeat(total/5)+'</span>';
const wrap = html => '<div class="flight-board">'+html+'</div>';
function teachingArt(scene) {
  const values=flights[scene];
  const size=Math.abs(values[1]-values[0]);
  return wrap((scene==='ten'?'<strong>🖐️🖐️ = 10</strong>':'')+values.map(n=>
    '<div class="flight-example">'+group(n,size)+'<strong>'+n+'</strong></div>').join(''));
}

export function createRocket({task,report,error,finishRound,state}) {
  let index;
  function reset() { index=0; }
  const current=()=>task().from+index*task().step;
  const direction=()=>task().step>0?'on':'back';
  const size=()=>Math.abs(task().step);
  function prompt() {
    return 'Count '+direction()+' in '+(size()===5?'fives':'tens')+' from '+current()+'. Tap or drag the next number to the star.';
  }
  function board() {
    const {from,step,hops}=task();
    const path=Array.from({length:hops+1},(_,i)=>{
      const next=i===index+1;
      const value=i<=index?from+i*step:next?'⭐':'·';
      return '<strong '+(next?'data-basket="star" aria-label="Next stop"':'')+'>'+(i===index?'🚀<br>':'')+value+'</strong>';
    });
    const target=current()+step;
    const cards=[target,target-Math.sign(step)*(size()===5?1:5),current()-step];
    const rotate=(index+from/5)%3;
    return wrap((state.stage==='guided'?group(current(),size())+ '<strong>'+clue()+'</strong>':'')+
      '<div class="flight-path">'+path.join('')+'</div>'+
      (state.roundDone?'':lineCards([...cards.slice(rotate),...cards.slice(0,rotate)])));
  }
  function clue() {
    return (task().step>0?'Add ':'Take away ')+(size()===5?'one hand of 5 fingers.':'one bundle of 10 sticks.');
  }
  function answer(n) {
    if (state.roundDone) return;
    if (n!==current()+task().step) return error('Start at '+current()+'. '+clue(),'answer-'+n);
    index++;
    if (index===task().hops) return finishRound('You counted '+direction()+' to '+n+'!');
    report('','instruction');
  }
  function drop(source,target) {
    if (target==='star' && source.answer!==undefined) answer(Number(source.answer));
  }
  return {reset,teachingArt,prompt,board,answer,drop,hint:()=>report(clue(),'hint')};
}
