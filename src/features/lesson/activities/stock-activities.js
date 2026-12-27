import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums roll-shop">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const bun='<i class="bakery-roll" aria-hidden="true"></i>';
function tray(before,packed,active=false){
  const cells=Array.from({length:before},(_,i)=>{
    if(packed.includes(i)) return '<span class="sold-space"></span>';
    return active?`<button id="roll-${i}" data-roll="${i}" data-drag-icon="🥖" aria-label="Pack roll ${i+1}">${bun}</button>`:
      '<span>'+bun+'</span>';
  });
  return '<div class="roll-tray" data-basket="tray">'+cells.join('')+'</div>';
}
function bag(n,ready=false){
  const body='🛍️ '+(ready?'Put '+n+' back':'In the bag · '+n);
  return ready?'<button class="quiet bakery-bag" data-drag-icon="🛍️" data-unpack id="unpack">'+body+'</button>':
    '<div class="bakery-bag" data-basket="bag"><b>'+body+'</b></div>';
}
function order(before,goal,filled=false){
  const slots=Array.from({length:goal},(_,i)=>{
    const extra=i>=before;
    return '<span class="'+(extra?'delivery-gap':'')+'">'+(!extra||filled?bun:'')+'</span>';
  });
  return '<b>Order · '+goal+' rolls</b><div class="roll-order">'+slots.join('')+'</div>';
}
function teachingArt(scene){
  const packed=[7,8,9];
  switch(scene){
    case 'open':return wrap(tray(10,[])+maths('10 rolls'));
    case 'sold':return wrap(tray(10,packed)+bag(3)+maths('10 − 3 = 7'));
    case 'claim':return wrap(tray(10,packed)+maths('7 left · 1 more needed'));
    case 'back':return wrap(tray(10,[])+maths('7 + 3 = 10'));
    case 'order':return wrap(order(4,9)+maths('4 + □ = 9'));
    case 'more':return wrap(order(4,9,true)+maths('4 + 5 = 9'));
    case 'undo':return wrap(order(4,9)+maths('9 − 5 = 4'));
  }
}

export function createShopCheck({state,task,report,error,finishRound}){
  let phase,packed;
  function reset(){phase='sign';packed=[];}
  function model(){
    const {before,goal,sold,claim}=task();
    const add=goal!==undefined;
    return {before,claim,add,change:add?goal-before:sold,after:add?goal:before-sold};
  }
  function prompt(){
    const {before,after,change,add,claim}=model();
    if(state.roundDone) return 'You checked the shop count!';
    switch(phase){
      case 'sign':return add?'Ada has '+before+' rolls. She needs '+after+'. Should she add rolls or take some away?':
        'Ada has '+before+' rolls. She sells '+change+'. Which sign shows what happens to the rolls on the tray?';
      case 'pack':{
        const n=change-packed.length;
        return 'Pack '+n+(packed.length?' more':'')+(n===1?' roll.':' rolls.')+' Tap a roll or drag it to the bag.';
      }
      case 'amount':return add?'How many more rolls will fill the order?':
        (claim?'Ada says '+claim+' rolls are left. Check her count. ':'')+'How many rolls are on the tray?';
      case 'undo':return add?'Which sign takes the new rolls away to check the start?':
        'Put the sold rolls back to check. Tap “Put '+change+' back” or drag the bag to the tray.';
      case 'check':return 'How many rolls did Ada have at the start?';
      case 'why':return 'Why should Ada count the rolls carefully?';
    }
  }
  function board(){
    const {before,after,change,add}=model();
    const done=state.roundDone;
    const restored=done||phase==='check'||phase==='why';
    const solved=restored||phase==='undo';
    const art=add?order(before,after,phase==='undo'):
      tray(before,packed,phase==='pack')+(phase==='pack'||phase==='amount'||phase==='undo'?bag(packed.length,phase==='undo'):'');
    const fact=add?before+' + '+(solved?change:'□')+' = '+after:before+' − '+change+' = '+(solved?after:'□');
    const inverse=after+(add?' − ':' + ')+change+' = '+(done||phase==='why'?before:'□');
    if(done) return wrap(art+maths(fact)+maths(inverse));
    if(phase==='sign'||add&&phase==='undo'){
      const signs='<div class="choices"><button class="quiet" id="stock-add" data-sign="+">+ Add</button>'+
        '<button class="quiet" id="stock-remove" data-sign="−">− Take away</button></div>';
      return wrap(art+(phase==='undo'?maths(fact):'')+signs);
    }
    if(phase==='pack'||phase==='undo') return wrap(art+maths(fact));
    if(phase==='why') return wrap(art+maths(inverse)+'<div class="clue-options">'+
      '<button class="quiet" id="why-look" data-reason="look">To make the rolls look bigger</button>'+
      '<button class="quiet" id="why-order" data-reason="order">To see if there are enough for the next order</button></div>');
    const target=phase==='check'?before:add?change:after;
    const cards=[target-1,target,target+1],offset=(before+change+Number(restored))%3;
    return wrap(art+'<div class="match-drop" data-basket="count">'+maths(restored?inverse:fact)+'</div>'+
      lineCards(cards.slice(offset).concat(cards.slice(0,offset))));
  }
  function clue(){
    const {add,before,after,change}=model();
    switch(phase){
      case 'sign':return add?'The yellow spaces need more rolls. Which sign puts more in?':'When Ada sells rolls, they leave the tray. Which sign takes them away?';
      case 'pack':return 'Put '+change+' in the bag. You have packed '+packed.length+' so far.';
      case 'amount':return add?'Count only the empty yellow spaces.':'Count only the rolls still on the tray. Skip the empty spaces.';
      case 'undo':return add?'We added '+change+'. Use minus to undo that.':'Put the bag of rolls back with the ones on the tray.';
      case 'check':return add?'Count back '+change+' from '+after+'.':'Count on from '+after+' as you put the '+change+' rolls back.';
      case 'why':return 'A customer wants '+before+' rolls. How can Ada tell if she has enough?';
    }
  }
  function advance(next,message=''){
    phase=next;
    report(message,'instruction');
  }
  function handle({dataset:d,id}){
    if(state.roundDone) return;
    const {before,change,add}=model();
    if((phase==='sign'||phase==='undo'&&add)&&d.sign){
      const adding=phase==='sign'&&add;
      if(d.sign!==(adding?'+':'−')) return error(clue(),id);
      return advance(phase==='undo'?'check':add?'amount':'pack');
    }
    if(phase==='pack'&&d.roll!==undefined){
      const i=Number(d.roll);
      if(!Number.isInteger(i)||i<0||i>=before||packed.includes(i)) return;
      packed.push(i);
      if(packed.length===change) return advance('amount');
      const next=Array.from({length:before},(_,j)=>j).find(j=>!packed.includes(j));
      return report('','roll-'+next);
    }
    if(phase==='undo'&&!add&&d.unpack!==undefined){
      packed=[];
      return advance('check');
    }
    if(phase==='why'&&d.reason){
      if(d.reason!=='order') return error(clue(),id);
      finishRound('A careful count tells Ada if she can fill the next order.');
    }
  }
  function answer(n){
    if(state.roundDone||!['amount','check'].includes(phase)) return;
    const {before,after,change,add,claim}=model();
    const correct=phase==='check'?before:add?change:after;
    if(n!==correct) return error(clue(),'answer-'+n);
    if(phase==='amount') return advance('undo',claim?'You fixed the count! There are '+after+' left.':'');
    if(!add&&!claim) return advance('why');
    finishRound('Back to '+before+' rolls. Your count is right!');
  }
  function drop(d,target){
    if(target==='bag'&&d.roll!==undefined||target==='tray'&&d.unpack!==undefined) handle({dataset:d});
    if(target==='count'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,prompt,board,teachingArt,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
