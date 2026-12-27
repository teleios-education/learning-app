import { lineCards } from './number-line.js';

const wrap=html=>'<section class="first-sums shell-box">'+html+'</section>';
const equation=text=>'<strong class="ten-sum">'+text+'</strong>';
function parts(icon,shown,hidden) {
  return `<div class="shell-parts">
    <div><b>In sight · ${shown}</b><span>${icon.repeat(shown)}</span></div>
    <div>${hidden===undefined?'<b>Under the cup</b><span class="cover-cup">?</span>':
      '<b>Found · '+hidden+'</b><span>'+icon.repeat(hidden)+'</span>'}</div></div>`;
}
function teachingArt(scene) {
  if(scene==='whole') return wrap('<div class="shell-whole">'+ '🐚'.repeat(8)+'</div>'+equation('8 in all'));
  const examples={cover:'5 + □ = 8',count:'5 → 6 → 7 → 8',join:'5 + 3 = 8',first:'□ + 5 = 8',minus:'8 − □ = 5',fix:'5 + 2 = 7'};
  const extra={count:'1, 2, 3 steps',first:'3 + 5 = 8',minus:'8 − 3 = 5',fix:'5 + 3 = 8'};
  return wrap(parts('🐚',5,scene==='cover'?undefined:3)+equation(examples[scene])+(extra[scene]?equation(extra[scene]):''));
}
function sentence({whole,shown,form},blank) {
  if(form==='minus') return whole+' − '+blank+' = '+shown;
  return (form==='first'?blank+' + '+shown:shown+' + '+blank)+' = '+whole;
}
export function createMystery({task,state,report,error,finishRound}) {
  let opened;
  function reset(){opened=false;}
  function prompt(){
    const {whole,shown,name}=task();
    if(state.roundDone) return 'You found both parts!';
    if(opened) return 'Join the two groups. How many '+name+' are there in all?';
    return 'There are '+whole+' '+name+' in all. You can see '+shown+'. How many are under the cup? Choose a number.';
  }
  function board(){
    const t=task(),hidden=t.whole-t.shown;
    if(state.roundDone) return wrap('<div class="shell-whole">'+t.icon.repeat(t.whole)+'</div>'+
      equation(sentence(t,hidden))+(t.form==='minus'?equation(t.shown+' + '+hidden+' = '+t.whole):''));
    const target=opened?t.whole:hidden;
    const numbers=[target-1,target,target+1];
    const shift=(t.shown+t.whole+Number(opened))%3;
    return wrap(parts(t.icon,t.shown,opened?hidden:undefined)+
      '<div class="match-drop" data-basket="box">'+equation(opened?t.shown+' + '+hidden+' = □':sentence(t,'□'))+'</div>'+
      lineCards(numbers.slice(shift).concat(numbers.slice(0,shift))));
  }
  function clue(){
    const {shown,whole}=task();
    return opened?'Count both groups. Start at '+shown+' and count each one you found under the cup.':
      'Start at '+shown+'. Count up to '+whole+'. Hold up one finger for each step. How many fingers are up?';
  }
  function answer(n){
    if(state.roundDone) return;
    const {whole,shown}=task();
    if(n!==(opened?whole:whole-shown)) return error(clue(),'answer-'+n);
    if(opened) return finishRound(shown+' and '+(whole-shown)+' make '+whole+'. You found them all!');
    opened=true;
    report('You found '+n+' under the cup!','instruction');
  }
  function drop(d,target){if(target==='box'&&d.answer!==undefined) answer(Number(d.answer));}
  return {reset,prompt,teachingArt,board,answer,drop,hint:()=>report(clue(),'hint')};
}
