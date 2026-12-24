import { sticks } from './stick-street.js';
import { lineCards } from './number-line.js';

const examples = {
  more:[24,1], less:[24,-1], cross:[39,1], open:[40,-1],
  across:[24,1], down:[24,10], twice:[24,20], left:[44,-1], up:[44,-10], back:[44,-20],
};
const piece = n => ({1:'1 stick',10:'1 bundle',20:'2 bundles'})[Math.abs(n)];
const direction = n => n>0 ? 'Add' : 'Take away';
const display = (n,open=false) => `<div class="move-set">${sticks(n,open)}<strong>${n}</strong></div>`;

function houses(start,end,active) {
  const centre=Math.min(start,99);
  return '<div class="house-walk">'+[centre-1,centre,centre+1].map(n=>{
    const goal=n===end;
    const here=n===(active?start:end);
    const rabbit = `<span style="--step:${start-end}">🐇</span>`;
    return `<div class="street-house ${here?'home-base':''} ${goal && active?'waiting':''}"
      ${goal && active?'data-basket="door"':''}>${here?rabbit:'🏠'}<b>${goal && active?'?':n}</b></div>`;
  }).join('')+'</div>';
}

function chart(start,end,active=false) {
  const mid=Math.abs(end-start)===20?(start+end)/2:null;
  const first=Math.max(1,Math.floor((start-1)/10)*10-19);
  const cells=Array.from({length:50},(_,i)=>{
    const n=first+i;
    const style=n===start?'origin':active?'':n===end?'arrived':n===mid?'via':'';
    return active ? `<button class="${style}" id="square-${n}" data-square="${n}" data-basket="square-${n}"
      aria-label="${n===start?'Start at ':''}${n}">${n}</button>` : `<b class="${style}">${n}</b>`;
  }).join('');
  const x=(start-1)%10-(end-1)%10;
  const y=Math.floor((start-1)/10)-Math.floor((end-1)/10);
  return `<div class="jump-chart" style="--x:${x};--y:${y}">${cells}</div>`;
}

function route(start,end) {
  const midway=Math.abs(end-start)===20?' → '+(start+end)/2:'';
  return `<strong class="move-route">${start}${midway} → ${end}</strong>`;
}

function example(scene) {
  if (scene==='contrast') return display(24)+'<strong>Add 1 stick</strong>'+display(25)+
    '<strong>Start at 24 again. Add 1 bundle.</strong>'+display(34);
  if (scene==='undo') return display(25)+'<strong>Take away 1 stick → 24</strong>'+display(34)+
    '<strong>Take away 1 bundle → 24</strong>'+display(24);
  const [start,change]=examples[scene];
  const end=start+change;
  const street=['more','less','cross','open'].includes(scene);
  return display(start,scene==='open')+`<strong>${direction(change)} ${piece(change)}</strong>`+display(end)+
    (street?houses(start,end,false):chart(start,end)+route(start,end));
}

export function createNumberMoves({task,lesson,state,error,report,finishRound}) {
  const street=()=>lesson().type==='number-neighbour';
  let moved;
  function reset() { moved=false; }
  function teachingArt(scene) {
    return '<section class="move-board">'+example(scene)+'</section>';
  }
  function prompt() {
    const {start,change}=task();
    if (street() && moved) return 'Which number goes on the yellow door?';
    if (street()) return 'What is one '+(change>0?'more':'less')+' than '+start+'?';
    if (!moved) return 'Start at '+start+'. '+direction(change)+' '+Math.abs(change)+(Math.abs(change)===1?' stick.':' sticks.')+' Choose what to move.';
    return 'Where do you land? Tap the number or drag the purple button to it.';
  }
  function actions() {
    const {change}=task();
    const moves=street()?[1,-1]:[1,10,20];
    return '<div class="move-tools">'+moves.map(n=>{
      const delta=street()?n:n*Math.sign(change);
      return `<button class="quiet" id="move-${n}" data-move="${delta}" data-drag-icon="${delta>0?'+':''}${delta}">
        ${sticks(Math.abs(delta))}<span>${direction(delta)}<br>${piece(delta)}</span></button>`;
    }).join('')+'</div>';
  }
  function board() {
    const {start,change}=task();
    const end=start+change;
    const done=state.roundDone;
    let html='<strong class="move-origin">Start at '+start+'</strong>';
    if (!moved) {
      html+='<div class="stick-yard" data-basket="sticks">'+sticks(start,street() && change<0 && start%10===0)+'</div>';
      html+=street()?'<b>Choose how to change the sticks.</b>':'<b>One bundle holds 10 sticks.</b>';
      html+=actions();
    } else {
      html+=`<strong>${change>0?'Added':'Took away'} ${piece(change)}</strong>`+sticks(end);
      if (street()) {
        html+=houses(start,end,!done);
        if (!done) html+='<b>Tap a number or drag it to the yellow door.</b>'+
          lineCards((start===100?[98,99,100]:[start-1,start,start+1]).sort((a,b)=>a%3-b%3));
      } else {
        if (!done) html+=`<span class="jump-token" data-drag-icon="🟣">${start}</span>`;
        html+=chart(start,end,!done);
      }
      if (done) html+=route(start,end);
    }
    return '<section class="move-board">'+html+'</section>';
  }
  function clue() {
    const {change,start}=task();
    if (!moved) {
      if (street()) return change>0?'One more means add one stick.':'One less means take one stick away.';
      return Math.abs(change)===1?'Use a single loose stick. A bundle has ten.':
        Math.abs(change)===10?'Ten sticks make one bundle.':'Ten and ten make twenty. How many bundles is that?';
    }
    const way=change>0?'right':'left';
    const vertical=change>0?'down':'up';
    return 'Start at '+start+'. Move '+(Math.abs(change)===1?'one space to the '+way:
      vertical+(Math.abs(change)===10?' one row':' two rows'))+'.';
  }
  function move(delta) {
    if (state.roundDone || moved) return;
    if (delta!==task().change) return error(clue(),'move-'+(street()?delta:Math.abs(delta)));
    moved=true;
    report(state.stage==='guided'?clue():'','instruction');
  }
  function answer(n) {
    if (!moved || state.roundDone) return;
    const {start,change}=task();
    if (n!==start+change) return error(clue(),(street()?'answer-':'square-')+n);
    finishRound('Yes! '+Math.abs(change)+(change>0?' more than ':' less than ')+start+' is '+n+'!');
  }
  function handle({dataset:d}) {
    if (d.move!==undefined) move(Number(d.move));
    if (d.square!==undefined) answer(Number(d.square));
  }
  function drop(source,target) {
    if (target==='sticks' && source.move!==undefined) move(Number(source.move));
    if (target==='door' && source.answer!==undefined) answer(Number(source.answer));
    if (target.startsWith('square-') && source.dragIcon==='🟣') answer(Number(target.slice(7)));
  }
  return {reset,teachingArt,prompt,board,answer,handle,drop,hint:()=>report(clue(),'hint')};
}
