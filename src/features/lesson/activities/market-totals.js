import { sticks } from './stick-street.js';
import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums stick-market">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const ones=n=>n%10;
const tens=n=>Math.floor(n/10);

function mat(a,b,phase) {
  const total=a+b;
  const highlight=phase==='loose'?'ones':phase==='tied'?'tens':phase;
  const cell=(n,part)=>{
    const digit=part==='ones'?ones(n):tens(n);
    const value=part==='ones'?digit:digit*10;
    return '<td class="'+(highlight===part?'count-this':'')+'">'+(value?sticks(value):'')+'<b>'+digit+'</b></td>';
  };
  const row=(n,name)=>'<tr><th scope="row">'+name+'<br>'+n+'</th>'+cell(n,'tens')+cell(n,'ones')+'</tr>';
  const result=part=>{
    if(phase===part) return '<td class="market-gap" data-basket="digit">?</td>';
    if((phase==='ones'||phase==='loose')&&part==='tens') return '<td>□</td>';
    return cell(total,part);
  };
  return '<table class="market-mat"><thead><tr><th>Sticks</th><th>Tens</th><th>Ones</th></tr></thead><tbody>'+
    row(a,'Stall A')+(b?row(b,'Stall B'):'')+
    (phase==='show'?'':'<tr class="market-result"><th scope="row">In all</th>'+result('tens')+result('ones')+'</tr>')+
    '</tbody></table>';
}
function teachingArt(scene) {
  if(scene==='bundle') return wrap(sticks(12)+mat(12,0,'show')+maths('10 + 2 = 12'));
  if(scene==='line') return wrap(mat(12,14,'show')+maths('12 + 14 = ?'));
  if(scene==='loose') return wrap(mat(12,14,'loose')+maths('2 + 4 = 6'));
  if(scene==='tied') return wrap(mat(12,14,'tied')+maths('12 + 14 = 26'));
  if(scene==='check') return wrap(mat(14,23,'done')+maths('14 + 23 = 37'));
  return wrap(mat(20,20,'done')+maths('20 + 20 = 40')+
    '<details class="market-extra"><summary>Extra · What if we get 10 loose sticks?</summary>'+
    '<p>Start with 27 sticks. Add 5 loose sticks.</p>'+sticks(27)+maths('+')+sticks(5)+
    '<p>Now we have 12 loose sticks. Tie 10 into a new bundle. Leave 2 loose.</p>'+sticks(32)+
    '<p>We have 3 bundles and 2 loose sticks.</p>'+maths('27 + 5 = 32')+'</details>');
}
export function createMarketTotals({state,task,report,error,finishRound}) {
  let phase;
  function reset() { phase='ones'; }
  function prompt() {
    const [a,b]=task();
    if(phase==='ones') return 'Add '+a+' sticks and '+b+' sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.';
    if(phase==='tens') return 'How many bundles are there altogether? Choose the number for Tens.';
    return 'Check the sticks in the bottom row. Which label shows the total for both stalls?';
  }
  function expected() {
    const [a,b]=task();
    return phase==='ones'?ones(a+b):phase==='tens'?tens(a+b):a+b;
  }
  function board() {
    const [a,b]=task(),total=a+b;
    const label=phase==='label';
    const target=expected();
    const start=Math.min(label?38:7,Math.max(0,target-1));
    const numbers=[start,start+1,start+2];
    const shift=(a+target)%3;
    const sentence=maths(a+' + '+b+' = '+(state.roundDone?total:'?'));
    return wrap(mat(a,b,phase)+(label?'<div class="market-label" data-basket="digit">'+sentence+'</div>':sentence)+
      (state.roundDone?'':lineCards([...numbers.slice(shift),...numbers.slice(0,shift)])));
  }
  function clue() {
    const [a,b]=task();
    if(phase==='ones') return ones(a+b)===0?'There are no loose sticks. Which number means none?':'Count the loose sticks at stall A. Count on for the loose sticks at stall B.';
    if(phase==='tens') return 'Each green tie marks one bundle. Count the ties at stall A and stall B.';
    return 'Each bundle holds 10 sticks. Count in tens first. Then add the loose sticks.';
  }
  function answer(n) {
    if(state.roundDone) return;
    const [a,b]=task(),total=a+b;
    if(n!==expected()) return error(clue(),'answer-'+n);
    if(phase==='label') return finishRound('Read the label aloud. '+a+' plus '+b+' equals '+total+' sticks.');
    const feedback=phase==='ones'?ones(a)+' + '+ones(b)+' = '+n+' loose sticks.':n+' bundles hold '+n*10+' sticks.';
    phase=phase==='ones'?'tens':'label';
    report(feedback,'instruction');
  }
  function drop(d,target) {
    if(target==='digit'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,teachingArt,prompt,board,answer,drop,hint:()=>report(clue(),'hint')};
}
