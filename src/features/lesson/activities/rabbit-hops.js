import { sticks, strip } from './stick-street.js';
import { lineCards } from './number-line.js';

function chart(active,extend=true) {
  const size=active<=40?40:100;
  const cell=n=>`<b class="${n===active?'here':''}">${n}</b>`;
  return `<div class="meadow-chart" aria-label="Numbers 1 to ${size}">
    ${Array.from({length:size},(_,i)=>cell(i+1)).join('')}
    ${size===100 && extend?cell(101)+cell(102):''}</div>`;
}

function example(scene) {
  switch(scene) {
    case 'zero':return strip(0,5,0)+strip(1,5,1);
    case 'row':return chart(30)+strip(28,32,30)+sticks(30);
    case 'reverse':return strip(31,28,29)+sticks(29);
    case 'chart':return chart(99,false)+sticks(99);
    case 'hundred':return strip(98,102,100)+sticks(100);
    case 'beyond':return strip(99,102,101)+sticks(101);
    case 'home':return strip(102,98,98)+sticks(98);
  }
}

export function createRabbitHops({task,state,report,error,finishRound}) {
  let current;
  function reset() { current=task().start; }
  const direction=()=>Math.sign(task().end-task().start);
  function teachingArt(scene) {
    return '<section class="rabbit-field meadow"><strong>🐇</strong>'+example(scene)+'</section>';
  }
  function board() {
    const {start,end}=task(), step=direction();
    const done=state.roundDone;
    const stones=Array.from({length:Math.abs(end-start)+1},(_,i)=>{
      const n=start+i*step;
      const ahead=(n-current)*step;
      return `<li class="hop-stone ${ahead===0?'rabbit-here':''}" ${ahead===1?'data-basket="hop"':''}>
        ${ahead===0?'<span>🐇</span>':''}${ahead<=0?n:ahead===1?'?':'·'}</li>`;
    }).join('');
    const next=current+step;
    const choices=[next-1,next,next+1].sort((a,b)=>a%3-b%3);
    const guide=start<5 ? strip(0,6,current) : chart(current);
    return `<section class="rabbit-field meadow">
      <strong>Start at ${start} · ${step>0?'Count up':'Count back'} to ${end}</strong>
      <ol class="meadow-path">${stones}</ol>
      ${done?'<strong>🏡 Home!</strong>':'<b>Tap or drag a number to the yellow stone.</b>'+lineCards(choices)}
      ${state.stage==='guided' && current>=28 ? sticks(current):''}
      <details class="line-guide" ${state.stage==='guided' && !done?'open':''}>
        <summary>See the numbers</summary>${guide}</details>
    </section>`;
  }
  function hintText() {
    return 'Start at '+current+'. '+(direction()>0?'Count one more.':'Count back one step.');
  }
  function answer(n) {
    if (state.roundDone) return;
    if (n!==current+direction()) return error(hintText(),'answer-'+n);
    current=n;
    if (current===task().end) return finishRound('You helped the rabbit hop from '+task().start+' to '+current+'!');
    report('','instruction');
  }
  function drop(source,target) {
    if (target==='hop') answer(Number(source.answer));
  }
  return {reset,teachingArt,prompt:()=>task().clue,board,answer,drop,hint:()=>report(hintText(),'hint'),handle(){}};
}
