import {createNairaMarket,marketExample,revealMarket} from './naira-market.js';
import {panel,actions,button,pick,token,wallet} from './coin-board.js';

const stall=[
  ['🍌','Banana',3],['✏️','Pencil',5],['🍊','Orange',4],['🚗','Car',8],['🍪','Biscuit',2],
];
const price=i=>stall[i][2];
const itemName=i=>(i===2?'an ':'a ')+stall[i][1].toLowerCase();
const icon=i=>stall[i][0];
const tag=([emoji,name,value])=>`<span class="shop-tag"><span>${emoji}</span>${name}<b>${value}k</b></span>`;
const goods=html=>'<div class="shop-goods market-stock">'+html+'</div>';
const stock=()=>goods(stall.map(tag).join(''));
const playCoins=n=>'<div class="market-coins">'+token('1k').repeat(n)+'</div>';
const basket=items=>'<div class="market-basket" data-basket="basket">🛒 '+(items.length?
  items.map(i=>icon(i)+' '+price(i)+'k').join(' + '):'My basket')+'</div>';
const both=basket([0,2])+basket([1,4]);
function teachingArt(s){
  if(s.naira)return marketExample(s.naira);
  if(s.stall)return panel(stock());
  if(s.pairs)return panel(stock()+button('show-pairs','Show both baskets'));
  if(s.story)return panel(goods(tag(stall[1])+tag(stall[4]))+'<b>5k + 2k = 7k</b>');
  if(s.change)return panel(basket([1,4])+'<b>I paid 10k</b>'+playCoins(2)+'<b>7k + 2k = 9k</b>'+button('market-fix','Add 1k'));
  return panel('<b>I had 10k</b>'+playCoins(10)+button('put-aside','Put 4k aside'));
}
const demos={
  'show-pairs':both+'<b>3k + 4k = 7k<br>5k + 2k = 7k</b>',
  'market-fix':basket([1,4])+playCoins(3)+'<b>7k + 3k = 10k</b>',
  'put-aside':'<b>Left over · 4k</b>'+playCoins(4)+'<b>Spent · 6k</b>'+playCoins(6)+'<b>6k + 4k = 10k</b>',
};
export function createKoboMarket({state,task,report,error,finishRound}){
  const naira=createNairaMarket({state,task,report,error,finishRound});
  const useNotes=()=>['pack','payNotes','checkNotes'].includes(task().kind);
  let items,back,paid,aside;
  function reset(){
    naira.reset();
    items=[];
    back=task().back;
    paid=false;
    aside=false;
  }
  function prompt(){
    if(paid)return 'The shopkeeper gave you '+task().back+' kobo back. Fix the change. Then check it.';
    return task().prompt;
  }
  function clue(){
    if(useNotes())return naira.clue();
    switch(task().kind){
      case 'pair':return 'Add both prices. Does that make '+task().cost+' kobo?';
      case 'story':return 'Look for one price for each number in your story.';
      case 'cheap':return 'Find the smallest price on the stall.';
      case 'short':return 'Count up from 7 to 8. How many jumps did you make?';
      case 'missing':return 'Put the change aside. Count what you spent.';
      case 'change':return paid?'Add the cost and the change. They should make '+task().paid+' kobo.':'Count the money in each purse.';
    }
  }
  function board(){
    if(useNotes())return naira.board();
    const t=task(),done=state.roundDone;
    switch(t.kind){
      case 'cheap':
      case 'pair':
      case 'story':{
        const shop=goods(stall.map((item,i)=>done||items.includes(i)?'':pick(i,tag(item),icon(i))).join(''));
        if(t.kind==='cheap')return panel(done?tag(stall[4]):shop);
        return panel('<b>'+(t.kind==='pair'?t.cost+'k':t.a+'k + '+t.b+'k')+'</b>'+shop+basket(items)+
          (items.length&&!done?actions(button('undo-item','Undo')+(items.length===2?button('check-basket','Check my basket'):'')):''));
      }
      case 'short':return panel(tag(stall[3])+wallet(['5k','1k','1k'],'I have 7k')+
        (done?'':actions([0,1,2].map(n=>pick(n,n+'k')).join(''))));
      case 'missing':{
        const hidden=stall.find(([,name])=>name.toLowerCase()===t.item);
        const cost=t.paid-t.left;
        return panel(tag([hidden[0],hidden[1],done?cost:'?'])+'<b>I paid '+t.paid+'k · I got '+t.left+'k back</b>'+
          (aside||done?'<b>Change</b>'+playCoins(t.left)+'<b>Spent</b>'+playCoins(cost):
            playCoins(t.paid)+button('set-aside','Put '+t.left+'k aside'))+
          (done?'':actions([3,4,5,6].map(n=>pick(n,n+'k')).join(''))));
      }
      case 'change':{
        const cost='<b>Shopping · '+t.cost+'k</b>';
        if(!paid)return panel(cost+actions([8,9,10].map(n=>pick(n,wallet(['5k',...Array(n-5).fill('1k')]),'👛')).join(''))+
          '<div class="market-basket" data-basket="pay">Pay here</div>');
        return panel(cost+'<b>I paid '+t.paid+'k</b><div class="counter-tray">My change · '+back+'k'+playCoins(back)+'</div>'+
          (done?'<b>'+t.cost+'k + '+back+'k = '+t.paid+'k</b>':actions(
            (back<t.paid?button('plus-change','Add 1k'):'')+(back?button('minus-change','Remove 1k'):'')+button('test-change','Check my change'))));
      }
    }
  }
  function answer(n){
    if(useNotes())return naira.answer(n);
    if(state.roundDone)return;
    const t=task();
    switch(t.kind){
      case 'cheap':return n===4?finishRound('The biscuit costs just 2 kobo!'):error(clue(),'instruction');
      case 'short':return n===1?finishRound('One more kobo makes 8!'):error(clue(),'instruction');
      case 'missing':return n===t.paid-t.left?finishRound('You spent '+n+' kobo and got '+t.left+' kobo back.'):error(clue(),'instruction');
      case 'change':
        if(paid)return;
        if(n!==t.paid)return error(clue(),'instruction');
        paid=true;
        break;
      default:
        if(!stall[n]||items.includes(n)||items.length===2)return;
        items.push(n);
    }
    report('','instruction');
  }
  function handle(b){
    const action=b.dataset.action;
    if(['pack-example','pay-example','change-example'].includes(action))return revealMarket(b);
    if(demos[action]){
      b.closest('.ng-coins').innerHTML=demos[action];
      return;
    }
    if(state.roundDone)return;
    const t=task();
    switch(action){
      case 'undo-item':items.pop();break;
      case 'set-aside':aside=true;break;
      case 'plus-change':if(paid&&back<t.paid)back++;break;
      case 'minus-change':if(paid&&back>0)back--;break;
      case 'test-change':
        if(!paid)return;
        if(t.cost+back!==t.paid)return error('That makes '+(t.cost+back)+' kobo. '+clue(),'instruction');
        return finishRound('You got '+back+' kobo back. The price and change match your payment!');
      case 'check-basket':{
        if(items.length!==2)return;
        const [a,c]=items.map(price);
        if(t.kind==='pair'&&a+c!==t.cost)return error('That costs '+(a+c)+' kobo. Tap Undo to change your basket.','instruction');
        if(t.kind==='story'&&![a,c].every(n=>n===t.a||n===t.b))return error(clue()+' Tap Undo to change your basket.','instruction');
        return finishRound('You bought '+itemName(items[0])+' and '+itemName(items[1])+' for '+(a+c)+' kobo!');
      }
      default:return;
    }
    report('','instruction');
  }
  function drop(source,target){
    if(useNotes())return naira.drop(source,target);
    if((target==='basket'&&['pair','story'].includes(task().kind))||(target==='pay'&&task().kind==='change'))answer(Number(source.answer));
  }
  return {reset,prompt,board,answer,handle,drop,teachingArt,hint:()=>report(clue(),'hint')};
}
