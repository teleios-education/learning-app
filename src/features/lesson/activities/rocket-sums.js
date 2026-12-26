import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums star-flight">'+body+'</section>';
const stars=(a,b)=>'<div class="star-groups">'+'⭐'.repeat(a)+'<span>'+'✦'.repeat(b)+'</span></div>';
const sum=(a,b,total='?')=>`<strong class="first-equation">${a} + ${b} = ${total}</strong>`;
function track(start,jumps) {
  const first=Math.min(6,start);
  return '<div class="launch-track" data-basket="launch">'+Array.from({length:5},(_,i)=>{
    const n=first+i;
    return `<span class="${n===start+jumps?'here':n>=start&&n<start+jumps?'past':''}">${n===start+jumps?'<b>🚀</b>':''}${n}</span>`;
  }).join('')+'</div>';
}
const fuel=(n,j)=>'<strong>Fuel '+(n?'⭐'.repeat(Math.max(0,n-j))+'○'.repeat(Math.min(n,j)):'0 stars')+'</strong>';
function teachingArt(scene) {
  if(scene==='stars'||scene==='swap') return wrap(stars(2,6)+sum(2,6,8)+
    (scene==='swap'?'<div class="star-groups"><span>✦✦✦✦✦✦</span>⭐⭐</div>'+sum(6,2,8):''));
  const [a,b,j]={start:[6,2,0],one:[6,2,1],two:[6,2,2],zero:[4,0,0]}[scene];
  return wrap(sum(a,b,b===j?a+b:'?')+track(a,j)+fuel(b,j)+'<strong>'+Array.from({length:j+1},(_,i)=>a+i).join(' → ')+'</strong>');
}

export function createRocketSums({task,state,report,error,finishRound}) {
  let phase,jumps,showStars;
  const start=()=>Math.max(task().a,task().b);
  const distance=()=>Math.min(task().a,task().b);
  function reset() { phase='start'; jumps=0; showStars=false; }
  function prompt() {
    const {a,b}=task();
    if(phase==='start') return 'Add '+a+' and '+b+'. Start the rocket on the bigger number. Which number is bigger?';
    if(phase==='fly') return 'Count on '+distance()+' from '+start()+'. Tap “Jump 1” or drag a star to the track. Then tap “Check”.';
    if(phase==='land') return distance()?'Where did the rocket land? Choose the answer.':'Add zero. Stay where you are. What is the total?';
    if(phase==='swap') return 'Swap the two numbers in '+a+' + '+b+'. Which sum shows them the other way round?';
    return 'Why do both sums have the same answer?';
  }
  function board() {
    const {a,b}=task(),big=start(),small=distance(),total=a+b;
    const support=showStars?stars(a,b):'';
    if(state.roundDone) return wrap(sum(a,b,total)+(task().swap?sum(b,a,total):'')+track(big,jumps));
    if(phase==='start') return wrap(sum(a,b)+support+'<strong data-basket="number">🚀 Start here → ?</strong>'+lineCards([a,b]));
    if(phase==='swap') {
      const wrong=b-1;
      const choices=[b,wrong].map(n=>`<button class="quiet" data-switch="${n}">${n} + ${a}</button>`);
      if(a%2) choices.reverse();
      return wrap(sum(a,b,total)+stars(a,b)+'<div class="sum-tools">'+choices.join('')+'</div>');
    }
    if(phase==='why') return wrap(sum(a,b,total)+stars(a,b)+sum(b,a,total)+
      '<div class="star-groups"><span>'+'✦'.repeat(b)+'</span>'+'⭐'.repeat(a)+'</div>'+
      '<button class="quiet" data-reason="extra">We added a new star.</button><button class="quiet" data-reason="same">We only moved the stars.</button>');
    const flight=sum(a,b)+support+track(big,jumps);
    if(phase==='land') return wrap(flight+'<div data-basket="number">🚀 Total = ?</div>'+
      lineCards(total===10?[9,10,8]:[total,total+1,total-1]));
    return wrap(flight+fuel(small,jumps)+'<div class="sum-tools">'+
      `<button class="quiet" id="fuel-jump" data-action="fuel-jump" data-drag-icon="⭐" ${jumps===small?'disabled':''}>⭐ Jump 1</button>
       <button class="quiet" data-action="undo-flight" ${!jumps?'disabled':''}>Undo</button></div>
       <button class="primary" id="flight-check" data-action="flight-check">Check</button>`);
  }
  function clue() {
    if(phase==='start') return 'Count each group of stars. Start with the group that has more.';
    if(phase==='fly') return 'Use one star for each jump. The starting spot is not a jump.';
    if(phase==='land') return 'Find the number under the rocket. Count both groups of stars to check.';
    return 'Move the second group to the front. Keep every star.';
  }
  function answer(n) {
    if(state.roundDone) return;
    if(phase==='start') {
      if(n!==start()) { showStars=true; return error(clue(),'answer-'+n); }
      phase=distance()?'fly':'land';
      showStars=false;
      return report('','instruction');
    }
    if(phase!=='land') return;
    if(n!==start()+distance()) { showStars=true; return error(clue(),'answer-'+n); }
    if(!task().swap) return finishRound('You landed on '+n+'!');
    phase='swap';
    report('','instruction');
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    if(phase==='fly') {
      if(d.action==='flight-check') {
        if(jumps!==distance()) return error('You still have fuel. Use one star for each jump.','fuel-jump');
        phase='land';
        return report('','instruction');
      }
      if(d.action==='fuel-jump'&&jumps<distance()) jumps++;
      else if(d.action==='undo-flight'&&jumps) jumps--;
      else return;
      return report(state.stage==='guided'?'Now you are on '+(start()+jumps)+'.':'',jumps===distance()?'flight-check':'fuel-jump');
    }
    if(phase==='swap'&&d.switch) {
      if(Number(d.switch)!==task().b) return error(clue(),'instruction');
      phase='why';
      return report('','instruction');
    }
    if(phase==='why'&&d.reason) {
      if(d.reason!=='same') return error('Count each row. Did we get any new stars?','instruction');
      finishRound('The groups swapped places. Both sums make '+(start()+distance())+'!');
    }
  }
  function drop(d,target) {
    if(target==='launch'&&d.action==='fuel-jump') handle({dataset:d});
    if(target==='number'&&d.answer!==undefined) answer(Number(d.answer));
  }
  function hint() {
    showStars=true;
    report(clue(),'hint');
  }
  return {reset,teachingArt,prompt,board,answer,handle,drop,hint};
}
