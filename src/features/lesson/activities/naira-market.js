import {panel,actions,button,pick} from './coin-board.js';
import {note} from './naira-notes.js';

const cost=items=>items.reduce((sum,item)=>sum+item[2],0);
const tag=([icon,name,n])=>`<span class="shop-tag"><span>${icon}</span>${name}<b>₦${n}</b></span>`;
const goods=html=>'<div class="shop-goods market-stock">'+html+'</div>';
const receipt=items=>'<div class="market-receipt"><strong>My receipt</strong>'+
  items.map(([icon,name,n])=>`<div><span>${icon} ${name}</span><b>₦${n}</b></div>`).join('')+
  '<div><strong>Total</strong><strong>₦'+cost(items)+'</strong></div></div>';
const exampleNote=(n,title)=>'<div class="market-note"><b>'+title+' · ₦'+n+'</b>'+note(n)+'</div>';

export function marketExample(items){
  return panel(goods(items.map(tag).join(''))+button('pack-example','Add to basket')+
    '<div class="market-example" hidden>'+receipt(items)+'<b>₦5 + ₦10 = ₦15</b>'+button('pay-example','Pay ₦20')+
    '<div class="market-example" hidden>'+exampleNote(20,'I paid')+button('change-example','Show my change')+
    '<div class="market-example" hidden>'+exampleNote(5,'My change')+'<b>₦15 + ₦5 = ₦20</b></div></div></div><strong role="status"></strong>');
}
export function revealMarket(b){
  const area=b.closest('.ng-coins');
  const message={
    'pack-example':'Five and ten make fifteen naira. Pay with twenty naira.',
    'pay-example':'You paid twenty naira. How much should you get back?',
    'change-example':'You get five naira back. Fifteen and five make twenty.',
  };
  if(b.dataset.action==='pack-example')area.querySelector('.shop-goods').hidden=true;
  b.nextElementSibling.hidden=false;
  b.remove();
  area.querySelector('[role=status]').textContent=message[b.dataset.action];
}

export function createNairaMarket({task,state,report,error,finishRound}){
  let selected=[];
  const reset=()=>{selected=[];};
  function clue(){
    const t=task();
    if(t.kind==='pack')return 'Look at the shopping list. Choose one of each item.';
    if(t.kind==='payNotes')return 'Find 20 on the note you want to pay with.';
    return 'Start at the total on your receipt. Count up to twenty in fives.';
  }
  function board(){
    const t=task(),done=state.roundDone;
    const items=t.want.map(i=>t.goods[i]);
    if(t.kind==='pack'){
      if(done)return panel(receipt(selected.map(i=>t.goods[i])));
      const stock=goods(t.goods.map((item,i)=>selected.includes(i)?'':pick(i,tag(item),item[0])).join(''));
      return panel('<b>Shopping list · '+items.map(item=>item[0]).join(' + ')+'</b>'+stock+
        '<div class="market-basket" data-basket="basket">🛒 '+(selected.length?selected.map(i=>t.goods[i][1]+' · ₦'+t.goods[i][2]).join(' + '):'My basket')+'</div>');
    }
    const paying=t.kind==='payNotes';
    const due=cost(items),change=20-due;
    let body=receipt(items);
    if(done)return panel(body+exampleNote(paying?20:change,paying?'You paid':'Your change')+
      (paying?'':'<b>₦'+due+' + ₦'+change+' = ₦20</b>'));
    if(!paying)body+='<b>You paid ₦20</b>';
    const target=paying?'pay':'change';
    const box=paying?'Till':t.offer?exampleNote(t.offer,'Replace this change'):'My change';
    return panel(body+'<div class="market-basket" data-basket="'+target+'">'+box+'</div>'+
      actions((paying?[5,20,10]:[5,10]).map(n=>pick(n,note(n)+'₦'+n,'₦'+n)).join(''))+
      (paying?'':'<small>Tap a note or drag it to the box.</small>'));
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(t.kind==='pack'){
      if(selected.includes(n))return;
      if(!t.want.includes(n))return error(clue(),'instruction');
      selected.push(n);
      if(selected.length<2)return report('One item is in your basket. Find the other one.','instruction');
      const items=selected.map(i=>t.goods[i]);
      return finishRound('You spent '+cost(items)+' naira. Tell someone what you bought and how much each item cost.');
    }
    if(t.kind==='payNotes')return n===20?finishRound('You paid twenty naira. Now check your change.'):error(clue(),'instruction');
    const due=cost(t.want.map(i=>t.goods[i]));
    if(n+due!==20)return error('That makes '+(n+due)+' naira. You paid twenty. '+clue(),'instruction');
    finishRound('You spent '+due+' naira and got '+n+' naira back. That makes twenty!');
  }
  function drop(source,target){
    if(target===({pack:'basket',payNotes:'pay',checkNotes:'change'})[task().kind])answer(Number(source.answer));
  }
  return {reset,board,answer,drop,clue};
}
