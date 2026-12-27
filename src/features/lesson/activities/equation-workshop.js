import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums bird-box">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
function birds(total,part,add,hide=''){
  const second=total-part;
  function bar(label,n,key){
    const hidden=hide===key;
    return '<div class="bird-bar '+key+'"><b>'+label+' · '+(hidden?'?':n)+'</b><span>'+
      (hidden?'□':'🐦'.repeat(n))+'</span></div>';
  }
  return '<div class="bird-model"><b>'+(add?'In all':'At first')+' · '+(hide==='whole'?'□':total)+'</b><div>'+
    bar(add?'At first':'Stayed',part,'known')+bar(add?'Came':'Flew away',second,'extra')+'</div></div>';
}
function teachingArt(scene){
  const [whole,part,hidden,first,second]={
    birds:[7,5,'whole','□ − 2 = 5'],back:[7,5,'','5 + 2 = 7'],prove:[7,5,'','7 − 2 = 5'],
    join:[7,5,'','5 + 2 = 7','7 − 2 = 5'],gone:[7,5,'','7 − 2 = 5','5 + 2 = 7'],
    flip:[16,7,'whole','7 = □ − 9'],rebuild:[16,7,'','7 + 9 = 16'],test:[16,7,'','7 = 16 − 9'],
  }[scene];
  return wrap(birds(whole,part,scene==='join',hidden)+maths(first)+(second?maths(second):''));
}
function problem([kind,a,b]){
  const add=kind==='add',start=kind==='start'||kind==='flip';
  const whole=add?a+b:a,part=add?a:a-b;
  const sentence=n=>add?a+' + '+n+' = '+whole:kind==='gone'?a+' − '+n+' = '+part:
    kind==='flip'?part+' = '+n+' − '+b:n+' − '+b+' = '+part;
  const check=n=>add?whole+' − '+b+' = '+n:start?n+' + '+b+' = '+whole:part+' + '+b+' = '+n;
  return {kind,add,start,whole,part,b,sentence,check,missing:start?a:b,proof:add||start?part:whole};
}
export function createEquationWorkshop({state,task,report,error,finishRound}){
  let verifying;
  function reset(){verifying=false;}
  function prompt(){
    const {kind,whole,part,b,add,start}=problem(task());
    if(state.roundDone) return 'Both sides match!';
    if(verifying&&start) return 'You started with '+whole+' birds. '+b+' flew away. How many stayed?';
    if(verifying) return add?'Take away the birds that came. How many were here at first?':
      'Check by bringing back the birds that flew away. How many were there at first?';
    if(kind==='add') return part+' birds were here. Now there are '+whole+'. How many came?';
    if(kind==='gone') return whole+' birds were here. '+part+' stayed. How many flew away?';
    return b+' birds flew away. '+part+' stayed. How many were here at first?';
  }
  function board(){
    const {whole,part,add,start,missing,proof,check,sentence}=problem(task());
    const done=state.roundDone;
    const art=birds(whole,part,add,done?'':verifying?(add||start?'known':'whole'):start?'whole':'extra');
    if(done) return wrap(art+maths(sentence(missing))+maths(check(proof)));
    const expected=verifying?proof:missing;
    const choices=[expected-1,expected,expected+1];
    const offset=(whole+part+Number(verifying))%3;
    const sum=verifying?check('□'):sentence('□');
    return wrap(art+'<div class="match-drop" data-basket="blank">'+maths(sum)+'</div>'+
      lineCards(choices.slice(offset).concat(choices.slice(0,offset))));
  }
  function clue(){
    const {whole,part,b,add,start}=problem(task());
    if(verifying&&(add||start)) return 'Start with '+whole+' birds. Count back '+b+' steps.';
    if(start||verifying&&!add) return 'Put the '+b+' birds back with the '+part+' that stayed. Count both groups.';
    return 'Count on from '+part+' to '+whole+'. Hold up one finger for each step.';
  }
  function answer(n){
    if(state.roundDone) return;
    const {missing,proof}=problem(task());
    if(n!==(verifying?proof:missing)) return error(clue(),'answer-'+n);
    if(verifying) return finishRound('It fits! You checked the missing number.');
    verifying=true;
    report('You filled the box! Now check it.','instruction');
  }
  function drop(d,target){if(target==='blank'&&d.answer!==undefined) answer(Number(d.answer));}
  return {reset,prompt,board,teachingArt,answer,drop,hint:()=>report(clue(),'hint')};
}
