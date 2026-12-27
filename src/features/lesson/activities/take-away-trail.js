import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums rock-trail">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const rocks=(n,more=false)=>n+(more?' more':'')+(n===1?' rock':' rocks');
const acrossTen=(a,b)=>a>10&&a-b<10;
function trail(start,removed,active=false) {
  function box(offset) {
    const cells=Array.from({length:10},(_,i)=>{
      const number=offset+i;
      if(number>=start) return '<span class="empty"></span>';
      if(removed.includes(number)) return '<span class="cleared"></span>';
      return active?`<button id="rock-${number}" data-rock="${number}" data-drag-icon="🪨" aria-label="Move rock ${number+1}">🪨</button>`:'<span>🪨</span>';
    });
    return '<div class="rock-frame">'+cells.join('')+'</div>';
  }
  return '<strong>🌲 Trail · '+rocks(start)+' at first</strong>'+box(0)+(start>10?box(10):'')+
    '<div class="rock-bank" data-basket="bank"><b>Moved aside</b><div>'+('🪨'.repeat(removed.length)||'No rocks yet')+'</div></div>';
}
const last=(a,n)=>Array.from({length:n},(_,i)=>a-i-1);
const path=(a,b,end)=>`<div class="rock-hops"><b>${a}</b><span>− ${a-10} →</span><b>10</b><span>− ${b-(a-10)} →</span><b>${end}</b></div>`;
function teachingArt(scene) {
  if(scene==='small') return wrap(trail(6,last(6,2))+maths('6 − 2 = 4'));
  if(scene==='stay') return wrap(trail(16,last(16,3))+maths('16 − 3 = 13'));
  if(scene==='jumps') return wrap(path(13,5,8)+maths('5 = 3 + 2')+maths('13 − 5 = 8'));
  const [moved,label]={thirteen:[0,'13 − 5 = ?'],reach:[3,'13 − 3 = 10'],split:[3,'3 + 2 = 5'],eight:[5,'10 − 2 = 8']}[scene];
  return wrap(trail(13,last(13,moved))+maths(label));
}
export function createTrail({task,state,report,error,finishRound}) {
  let phase,removed;
  function reset() {
    removed=[];
    phase=acrossTen(...task())?'first':'clear';
  }
  function prompt() {
    const [a,b]=task();
    if(phase==='first') return 'Take '+b+' from '+a+'. First, how many rocks must you move to leave 10? Choose a number.';
    if(phase==='second') return 'You moved '+rocks(a-10)+'. You need to move '+b+' in all. How many more must you move?';
    if(phase==='clear') return 'Move '+rocks(b-removed.length,removed.length>0)+' off the trail. Tap a rock or drag it to “Moved aside”.';
    return 'How many rocks are left on the trail? Choose the answer.';
  }
  function board() {
    const [a,b]=task(),done=state.roundDone;
    let art=trail(a,removed,phase==='clear');
    if(phase==='clear') return wrap(art+maths('Moved '+removed.length+' of '+b));
    const total=a-b;
    const target=phase==='first'?a-10:phase==='second'?b-(a-10):total;
    const text=phase==='first'?a+' − ? = 10':phase==='second'?(a-10)+' + ? = '+b:a+' − '+b+' = '+(done?total:'?');
    if(phase==='total'&&acrossTen(a,b)) art+=path(a,b,done?total:'?');
    art+='<div class="match-drop" data-basket="result">'+maths(text)+'</div>';
    if(done) return wrap(art);
    const numbers=[target-1,target,phase==='second'?b:target+1];
    const shift=(a+b+removed.length)%3;
    return wrap(art+lineCards([...numbers.slice(shift),...numbers.slice(0,shift)]));
  }
  function clue() {
    const [a,b]=task();
    if(phase==='first') return 'Keep the full box of 10. Count the extra rocks in the next box.';
    if(phase==='second') return 'You already moved '+(a-10)+'. Count on from '+(a-10)+' to '+b+'. Count the steps on your fingers.';
    if(phase==='clear') return 'Tap each rock you want to move. Leave the others on the trail.';
    return 'Count the rocks still in the boxes. Leave out the rocks you moved aside.';
  }
  function handle({dataset:d}) {
    if(state.roundDone||phase!=='clear') return;
    const [a,b]=task(),i=Number(d.rock);
    if(!Number.isInteger(i)||i<0||i>=a||removed.includes(i)) return;
    removed.push(i);
    if(removed.length===b) phase='total';
    const next=last(a,a).find(j=>!removed.includes(j));
    report('',phase==='total'?'instruction':'rock-'+next);
  }
  function answer(n) {
    if(state.roundDone||phase==='clear') return;
    const [a,b]=task();
    const expected=phase==='first'?a-10:phase==='second'?b-(a-10):a-b;
    if(n!==expected) return error(clue(),'answer-'+n);
    if(phase==='total') return finishRound(a+' minus '+b+' equals '+n+'!');
    removed=last(a,removed.length+n);
    phase=phase==='first'?'second':'total';
    report(phase==='second'?'You reached 10!':'You moved '+(a-10)+' and then '+n+'.','instruction');
  }
  function drop(d,target) {
    if(target==='bank'&&d.rock!==undefined) handle({dataset:d});
    if(target==='result'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,prompt,board,teachingArt,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
