import {traceArt,startTrace} from './trace-and-label.js';
import {createNoteRound,noteTeaching,showNote} from './naira-notes.js';
import {picture,words} from './coin-pictures.js';

import {panel,actions,button,pick,token,wallet} from './coin-board.js';
const pair=(a,b,named=false)=>'<div class="ng-pair">'+wallet(a,named?'Ada':'')+wallet(b,named?'Tobi':'')+'</div>';
const stamp=v=>v+' · '+words(v);
const path=v=>v==='10k'?'M40 12 L60 12 78 22 88 40 88 60 78 78 60 88 40 88 22 78 12 60 12 40 22 22 Z':'M50 12 A38 38 0 1 1 49.99 12 Z';
function paper(v,colour,mode){
  return `<div class="coin-paper coin-paper-${colour}"><b>${colour==='white'?'White':'Brown'} paper</b>
    <svg class="ng-pad ${mode}" viewBox="0 0 100 100" aria-label="Coin outline on ${colour} paper">
    <path d="${path(v)}" fill="none" stroke="#907456" stroke-dasharray="2 2"/>
    <path class="ng-ink" d="${path(v)}" fill="none" stroke="#16714b" stroke-width="3" pathLength="100"/>
    <circle cx="${v==='10k'?40:50}" cy="12" r="4" fill="#115838"/>
    ${mode==='drawing'||mode==='blank'?'':'<text x="50" y="56" text-anchor="middle" font-size="17">'+v+'</text>'}</svg></div>`;
}
function teachingArt(s){
  if(s.notes)return noteTeaching(s);
  if(s.coin)return panel('<div data-sample="'+s.coin+'">'+picture(s.coin)+'</div><b>'+s.label+'</b>'+(s.flip?button('flip-sample','Turn over')+'<span role="status"></span>':''));
  if(s.pair)return panel('<div class="ng-pair">'+s.pair.map(v=>'<div>'+picture(v)+'<b>'+stamp(v)+'</b></div>').join('')+'</div>');
  if(s.traceLesson)return traceArt();
  if(s.outline)return panel(picture(s.outline)+'<div class="ng-pair">'+['brown','white'].map(c=>paper(s.outline,c,'demo')).join('')+'</div>'+button('watch-trace','Watch again'));
  const demo=s.guess||s.remove;
  return panel('<div class="ng-demo">'+pair(s.left,s.right,demo)+'</div>'+
    (s.guess?actions(['Ada','Tobi','Both have the same'].map(v=>button('guess-wallet',v)).join('')):
    s.trade?button('trade-token','Swap'):s.remove?button('take-token','Take away 5k'):'<strong>Same value</strong>')+'<b role="status"></b>');
}
function demonstrate(b){
  const area=b.closest('.ng-coins');
  const status=area.querySelector('[role=status]');
  switch(b.dataset.action){
    case 'watch-trace':
      for(const a of area.getAnimations({subtree:true})){a.cancel();a.play();}
      break;
    case 'flip-sample':{
      const coin=area.querySelector('[data-sample]');
      const back=coin.dataset.back!=='yes';
      coin.dataset.back=back?'yes':'no';
      coin.innerHTML=picture(coin.dataset.sample,back);
      status.textContent='It is still worth 10 kobo!';
      break;
    }
    case 'guess-wallet':
      status.textContent='Ada has 10k. Tobi has 5k + 5k. Both have 10k!';
      break;
    case 'trade-token':{
      const changed=b.dataset.changed!=='yes';
      b.dataset.changed=changed?'yes':'no';
      area.querySelector('.ng-demo').innerHTML=pair(['10k'],changed?['5k','5k']:['10k']);
      status.textContent='Each wallet still has 10 kobo!';
      break;
    }
    case 'take-token':{
      const take=b.textContent==='Take away 5k';
      area.querySelector('.ng-demo').innerHTML=pair(['10k'],take?['5k']:['5k','5k'],true);
      status.textContent=take?'Tobi has 5k left. Ada has more.':'Both have 10k again!';
      b.textContent=take?'Put back 5k':'Take away 5k';
    }
  }
}

export const sameTokens=(a,b)=>a.length===b.length&&[...a].sort().join() === [...b].sort().join();
export function createCoinStudio({activity,task,state,report,error,finishRound}){
  const notes=createNoteRound({state,task,report,error,finishRound});
  const isNote=()=>['note','trade'].includes(task().kind);
  let back,traced,first,current,marks;
  function reset(){
    if(isNote())return notes.reset();
    back=task().back;
    traced=false;
    marks=new Set();
    first=[];
    current=[];
  }
  function prompt(){
    if(isNote())return notes.prompt();
    const t=task();
    if(t.kind==='identify'&&back)return 'Turn the coin over. Which label shows its value?';
    if(t.kind==='identify')return 'Which label shows the value of this coin?';
    if(traced)return 'Choose the label for your outline.';
    if(first.length)return 'Make '+t.amount+' kobo again. Use a different mix of coins.';
    return t.prompt;
  }
  function board(){
    if(isNote())return notes.board();
    const t=task(),done=state.roundDone;
    if(t.kind==='build'){
      const total=current.reduce((sum,n)=>sum+n,0);
      const tray=t.token?[t.token]:[1,5,10];
      return panel('<strong>Goal · '+t.amount+'k</strong>'+
        (first.length?wallet(first.map(n=>n+'k'),'First wallet ✓'):'')+
        '<div class="ng-target" data-basket="wallet">'+wallet(current.map(n=>n+'k'),(first.length?'Second wallet':'My wallet')+' · '+total+'k')+'</div>'+
        (done?'':'<b>Tap a coin or drag it to your wallet.</b>'+actions(tray.map(n=>pick(n,token(n+'k'),n+'k')).join(''))+
          actions(button('undo-token','Undo')+button('empty-wallet','Clear wallet')+'<button class="primary" data-action="check-wallet">Check my wallet</button>')));
    }
    if(t.kind==='swap')return panel(wallet(t.from)+(done?wallet(t.to,'Same value'):actions(t.choices.map((v,i)=>pick(i,wallet(v))).join(''))));
    const photo=picture(t.value,back,t.angle);
    const labels=actions(t.choices.map((v,i)=>pick(i,stamp(v),v)).join(''));
    if(t.kind==='identify')return panel('<div data-basket="label">'+photo+'</div>'+(done?'<b>'+stamp(t.value)+'</b>':
      button('flip-coin','Turn over')+(back?'':'<small>Tap a label or drag it to the coin.</small>'+labels)));
    return panel('<div class="ng-reference">'+photo+'</div><div data-basket="label">'+paper(t.value,t.paper,done?'done':traced?'blank':'drawing')+'</div>'+
      (done?'':traced?labels:actions(button('restart-outline','Start over')+button('real-paper','Use real paper'))+
      '<div class="ng-real" hidden>Trace around a card coin on '+t.paper+' paper. Write its value inside.'+button('paper-finished','I traced it')+'</div>'));
  }
  function finishTrace(){
    traced=true;
    report('Choose the value you saw on the coin.','instruction');
  }
  function afterRender(){
    const demo=activity.querySelector(".trace-lesson");
    if(demo)return startTrace(demo);
    const svg=activity.querySelector('.ng-pad.drawing');
    if(!svg)return;
    const line=svg.querySelector('.ng-ink');
    const samples=Array.from({length:48},(_,i)=>line.getPointAtLength(i*line.getTotalLength()/48));
    const paint=()=>line.setAttribute('stroke-dasharray',samples.map((_,i)=>marks.has(i)?'1 0':'0 1').join(' '));
    line.setAttribute('pathLength','48');
    paint();
    function draw(e){
      if(!svg.hasPointerCapture(e.pointerId))return;
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      samples.forEach(({x,y},i)=>{if(Math.hypot(x-p.x,y-p.y)<9)marks.add(i);});
      paint();
    }
    svg.onpointerdown=e=>{if(e.isPrimary){svg.setPointerCapture(e.pointerId);draw(e);}};
    svg.onpointermove=draw;
    svg.onpointerup=e=>{
      if(!svg.hasPointerCapture(e.pointerId))return;
      draw(e);
      if(marks.size>=46)finishTrace();
      else report('Follow the dotted parts to finish the outline.','instruction');
    };
  }
  function clue(){
    const t=task();
    if(t.kind==='trace'&&!traced)return 'Slide your finger around the edge. Fill in the dotted parts.';
    if(t.kind==='build')return t.token?'Count on in steps of '+t.token+'.':first.length&&!first.includes(10)?'Try using a 10k coin this time.':'Try swapping a 10k coin for two 5k coins.';
    if(t.kind==='swap')return t.from.includes('50k')||t.to.includes('50k')?'Two 50 kobo coins make one naira.':'Two 1 naira coins make two naira.';
    return back?'Tap Turn over to find the value.':'Look for the big number. Look for kobo or naira. The k means kobo. The ₦ sign means naira.';
  }
  function answer(n){
    if(isNote())return notes.answer(n);
    if(state.roundDone)return;
    const t=task();
    if(t.kind==='build'){
      if(!(t.token?[t.token]:[1,5,10]).includes(n))return;
      if(current.length>=t.amount)return report('Your wallet is full. Try Undo.','instruction');
      current.push(n);
      return report('','answer-'+n);
    }
    if(back||(t.kind==='trace'&&!traced))return;
    const match=t.kind==='swap'?sameTokens(t.choices[n],t.to):t.choices[n]===t.value;
    if(!match)return error(clue(),'answer-'+n);
    return finishRound(t.kind==='swap'?'Both wallets are worth the same!':'Yes! '+t.value+' means '+words(t.value)+'.');
  }
  function handle(b){
    const action=b.dataset.action;
    if(b.closest?.('.trace-lesson'))return;
    if(action.startsWith('note-'))return showNote(b);
    if(['flip-sample','watch-trace','guess-wallet','trade-token','take-token'].includes(action))return demonstrate(b);
    if(isNote())return notes.handle(b);
    if(state.roundDone)return;
    const t=task();
    switch(action){
      case 'flip-coin':back=!back;break;
      case 'real-paper':activity.querySelector('.ng-real').hidden=false;return;
      case 'paper-finished':return finishTrace();
      case 'restart-outline':marks.clear();break;
      case 'undo-token':current.pop();break;
      case 'empty-wallet':current=[];break;
      case 'check-wallet':{
        const total=current.reduce((a,b)=>a+b,0);
        if(total!==t.amount)return error('You have '+total+'k. '+(total<t.amount?'Add more.':'Take a coin out. Try Undo.'),'instruction');
        if(t.ways===2&&!first.length){
          first=current;
          current=[];
          return report('Your first wallet is safe. Make the same amount another way.','instruction');
        }
        if(sameTokens(first,current))return error('These are the same coins. '+clue(),'instruction');
        return finishRound(first.length?'Different coins, same value!':'You made '+total+' kobo!');
      }
      default:return;
    }
    report('','instruction');
  }
  function drop(source,target){
    if(isNote())return notes.drop(source,target);
    if(target===(task().kind==='build'?'wallet':'label'))answer(Number(source.answer));
  }
  return {reset,prompt,teachingArt,board,afterRender,answer,handle,drop,hint:()=>isNote()?notes.hint():report(clue(),'hint')};
}
