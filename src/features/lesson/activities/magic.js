import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums magic-cups">'+body+'</section>';
const cup=(n,move=false)=>`<div class="berry-cup" ${move?'data-basket="cup"':''}>
  ${n==='?'?'Hidden':n?'🟣'.repeat(n):'Empty'}<b>${n}</b></div>`;
const cups=(a,b,move=false)=>`<div class="sum-parts">${cup(a)}${cup(b,move)}</div>`;
const sum=(a,b,n)=>`<strong class="first-equation">${a} + ${b} = ${n}</strong>`;
const range=n=>Array.from({length:n+1},(_,i)=>i);
function record(n,last) {
  return '<div class="berry-record">'+range(last).map(i=>`<span>${i} + ${n-i} = ${n}</span>`).join('')+'</div>';
}
function teachingArt(scene) {
  const [a,b,n]={eight:[5,3,8],move:[4,4,8],grow:[3,5,8],empty:[0,8,8],hide:[4,'?',6],show:[4,2,6]}[scene];
  const cue={move:'5 + 3 → Move 1 right',grow:'4 + 4 → Move 1 right',hide:'4 → 5 → 6'}[scene];
  return wrap('👾 '+n+' berries'+cups(a,b)+(cue?'<strong>'+cue+'</strong>':'')+sum(a,b,n));
}

export function createMagic({task,state,report,error,finishRound}) {
  let index,phase,explore,guess;
  function reset() {
    index=0;
    guess=0;
    phase=task().kind==='move'?'predict':task().kind;
    explore=8;
  }
  function parts() {
    const {whole,left,side}=task();
    const a=phase==='pairs'?index:left;
    return side==='left'?['?',whole-a]:[a,'?'];
  }
  function prompt() {
    const {whole,side}=task();
    if(phase==='predict') return 'There are 5 berries on the left and 3 on the right. Move one to the right in your head. How many will be on the left?';
    if(phase==='move') return 'Find every way to share 8 berries. Tap “Move 1” or drag a berry to the right cup.';
    if(phase==='look') return 'You found all the pairs for 8! Choose another number to see its pairs, or tap “Done”.';
    if(phase==='pairs') return 'Make '+whole+' berries for the monster. How many go in the right cup? Choose a number below.';
    return 'There are '+whole+' berries altogether. How many are hiding in the '+side+' cup? Tap or drag berries to show your answer. Then tap “Check”.';
  }
  function expected() {
    if(phase==='predict') return 4;
    const [a,b]=parts();
    return task().whole-(a==='?'?b:a);
  }
  function options() {
    const n=expected(),max=task().whole;
    const start=Math.min(max-2,Math.max(0,n-1));
    const list=[start,start+1,start+2];
    const shift=(max+index*2+n)%3;
    return '<div class="berry-target">'+lineCards([...list.slice(shift),...list.slice(0,shift)])+'</div>';
  }
  function board() {
    const {whole,left}=task();
    const title='<strong>👾 '+whole+' berries altogether</strong>';
    if(phase==='predict') return wrap(title+'<div data-basket="answer">'+cups(5,3)+'</div>'+'<strong>Move 1 →</strong>'+options());
    if(phase==='move') return wrap(title+cups(8-index,index,true)+sum(8-index,index,8)+
      '<button class="primary" data-action="move-berry" id="move-berry" data-drag-icon="🟣">🟣 Move 1 →</button>'+record(8,index));
    if(phase==='look') return wrap('<strong>Pairs for '+explore+'</strong>'+
      (state.roundDone?'':'<div class="sum-tools">'+range(10).slice(1).map(n=>
        `<button class="quiet" data-whole="${n}" aria-pressed="${n===explore}">${n}</button>`).join('')+'</div>')+
      record(explore,explore)+(state.roundDone?'':'<button class="primary" data-action="end-pairs">Done</button>'));
    if(state.roundDone) return wrap(title+(phase==='pairs'?record(whole,whole):cups(left,whole-left)+sum(left,whole-left,whole)));
    const [a,b]=parts();
    if(phase==='hide') return wrap(title+cups(a,b)+sum(a,b,whole)+
      '<div class="berry-guess" data-basket="guess">My answer · '+guess+'<div>'+'🟣'.repeat(guess)+'</div></div>'+
      '<div class="sum-tools"><button class="quiet" id="add-berry" data-action="add-berry" data-drag-icon="🟣" '+(guess===whole?'disabled':'')+'>🟣 Add 1</button>'+
      '<button class="quiet" data-action="undo-berry" '+(!guess?'disabled':'')+'>Undo</button></div>'+
      '<button class="primary" data-action="check-berries" id="check-berries">Check</button>');
    return wrap(title+'<div class="berry-destination" data-basket="answer">'+cups(a,b)+sum(a,b,whole)+'</div>'+options()+
      (phase==='pairs'&&index?record(whole,index-1):''));
  }
  function hintText() {
    if(phase==='predict') return 'Start with 5. Take 1 away. What is left?';
    if(phase==='move') return 'Move one berry at a time until the left cup is empty.';
    if(phase==='look') return 'Each sum shows two parts that make the number you chose.';
    const known=parts().find(x=>x!=='?');
    if(known===task().whole) return 'All the berries are in one cup. What number means empty?';
    return 'Count on from '+known+' to '+task().whole+'. Hold up a finger for each step. Count your fingers.';
  }
  function answer(n) {
    if(state.roundDone||!['predict','pairs','hide'].includes(phase)) return;
    if(phase==='hide'&&n!==guess) return;
    if(n!==expected()) {
      if(phase==='hide') return error(n>expected()?'That is too many. Tap Undo to take one away.':hintText(),'check-berries');
      return error(hintText(),'answer-'+n);
    }
    if(phase==='predict') {
      phase='move';
      return report('Yes! Four and four make eight. Now start with all 8 on the left.','move-berry');
    }
    const {whole,left}=task();
    if(phase==='pairs') {
      if(index===whole) return finishRound('You found all '+(whole+1)+' pairs for '+whole+'!');
      index++;
      return report((index-1)+' plus '+n+' makes '+whole+'. Try the next pair.','instruction');
    }
    finishRound(left+' plus '+(whole-left)+' makes '+whole+'!');
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    if(phase==='hide') {
      if(d.action==='check-berries') return answer(guess);
      if(d.action==='add-berry'&&guess<task().whole) guess++;
      else if(d.action==='undo-berry'&&guess) guess--;
      else return;
      return report('',guess===task().whole?'check-berries':'add-berry');
    }
    if(phase==='move'&&d.action==='move-berry') {
      if(++index===8) phase='look';
      return report('',phase==='look'?'instruction':'move-berry');
    }
    if(phase==='look'&&d.whole) {
      explore=Number(d.whole);
      return report('','instruction');
    }
    if(phase==='look'&&d.action==='end-pairs') finishRound('You moved the berries. The total stayed the same!');
  }
  function drop(d,target) {
    if(target==='guess'&&d.action==='add-berry') handle({dataset:d});
    if(target==='cup'&&d.action==='move-berry') handle({dataset:d});
    if(target==='answer'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,teachingArt,prompt,board,answer,handle,drop,hint:()=>report(hintText(),'hint')};
}
