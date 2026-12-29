import {noteExample,revealPayment,noteCounterBoard,noteClue} from './naira-counter.js';
import {panel,actions,button,pick,token,line} from './coin-board.js';

const outcomes=['I need more','Just enough','I’ll have money left'];
const priceTag=t=>`<div class="shop-goods"><span class="shop-tag"><span aria-hidden="true">${t.icon}</span>${t.name}<b>${t.naira?"₦"+t.price:t.price+"k"}</b></span></div>`;
const coins=n=>token('1k').repeat(n);
const tray=(label,n,target=false)=>`<div class="counter-tray" ${target?'data-basket="tray"':''}><b>${label}</b><div>${coins(n)||'0k'}</div></div>`;
function strip(price,amount){
  const cells=Array.from({length:price},(_,i)=>i<amount?token('1k'):'<span class="counter-hole"></span>').join('');
  return `<div class="counter-tray" data-basket="tray"><b>Price · ${price}k</b><div class="price-strip">${cells}</div></div>`+
    (amount>price?tray('Left over',amount-price):'');
}
const receipt=(price,change)=>`<strong>${price}k + ${change}k = ${price+change}k</strong>`;
function teachingArt(s){
  let body=priceTag(s);
  if(s.example)return panel(body+noteExample(s));
  if(s.preview)body+=actions(s.preview.map(n=>button('try-wallet','👛 '+n+'k')).join(''))+'<div class="counter-demo"></div>';
  if(s.fill)body+='<div class="counter-demo">'+strip(s.price,s.fill)+'</div>'+button('fill-hole','Add 1k');
  if(s.amount)body+=strip(s.price,s.amount);
  if(s.pay)body+='<div class="counter-demo">'+tray('I pay',10)+'</div>'+button('demo-pay','Pay');
  if(s.jumps)body+=line(6,10,4)+'<strong>10k − 6k = 4k</strong>'+tray('My change',4);
  if(s.fix)body+='<div class="counter-demo">'+tray('My change',3)+receipt(6,3)+'</div>'+button('fix-coin','Add 1k');
  if(s.exact)body+=tray('The shop keeps',5)+tray('My change',0)+receipt(5,0);
  return panel(body+'<strong role="status"></strong>');
}
function demonstrate(b){
  const area=b.closest('.ng-coins'),demo=area.querySelector('.counter-demo');
  const status=area.querySelector('[role=status]');
  switch(b.dataset.action){
    case 'try-wallet':{
      const amount=Number(b.textContent.match(/\d+/)[0]);
      demo.innerHTML=strip(8,amount);
      status.textContent=amount===5?'3 spaces are empty. We need 3 more kobo.':amount===8?'Just enough! Each space has a coin.':'We can pay and keep 2 kobo.';
      return;
    }
    case 'fill-hole':{
      const n=demo.querySelectorAll('.ng-token').length+1;
      demo.innerHTML=strip(8,n);
      status.textContent=n===8?'8 kobo! We added 3 coins.':n+' kobo. Keep going!';
      if(n<8)return;
      break;
    }
    case 'demo-pay':
      demo.innerHTML=tray('The shop keeps',6)+tray('My change',4);
      status.textContent='I get 4 kobo back!';
      break;
    case 'fix-coin':
      demo.innerHTML=tray('My change',4)+receipt(6,4);
      status.textContent='Now the price and the change make 10 kobo!';
      break;
  }
  b.remove();
}

export function createKoboChange({task,state,report,error,finishRound}){
  let stage,count,steps;
  function reset(){
    stage=task().kind==='budget'?'choose':'return';
    count=task().offer??0;
    steps=0;
  }
  function prompt(){
    if(task().naira&&stage==='fill')return 'You need more money. Choose the note that will give you just enough.';
    switch(stage){
      case 'fill':return 'Fill each empty space. Tap or drag a 1k coin to add it. Then check your coins.';
      case 'spare':return 'How much money will you have left after you pay?';
      case 'sum':return 'Check your change. Add the price and the change. How much is that altogether?';
      default:return task().prompt;
    }
  }
  function clue(){
    if(task().naira)return noteClue(task(),stage);
    if(stage==='choose')return 'Match a coin to each space. Are there gaps? Do you have any coins left over?';
    if(stage==='fill')return 'Count the empty spaces. Put one coin in each space.';
    if(stage==='spare')return 'Count only the coins outside the price box.';
    if(stage==='sum')return 'Start at the price. Count on once for each coin you get back.';
    return 'Start at the price. Count the jumps to the amount paid. Each jump is 1 kobo back.';
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(t.naira)return noteCounterBoard(t,stage,count,done,priceTag(t),outcomes);
    let body=priceTag(t);
    if(t.kind==='budget'){
      body+='<b>I started with '+t.amount+'k</b>'+strip(t.price,t.amount+count);
      if(stage==='choose'&&!done)body+=actions(outcomes.map((label,i)=>pick(i,label)).join(''));
      if(stage==='spare'&&!done)body+=actions([1,2,3].map(n=>pick(n,n+'k')).join(''));
      if(stage==='fill')body+='<b>Added · '+count+'k</b>';
    }else{
      body+='<b>I paid '+t.paid+'k</b>'+tray('My change',count,true);
      if(done)body+=receipt(t.price,count);
      else if(stage==='sum'){
        body+='<b>'+t.price+'k + '+count+'k = ?</b>';
        const start=Math.min(t.paid-1,8);
        body+=actions([start,start+1,start+2].map(n=>pick(n,n+'k')).join(''));
      }else if(t.price<t.paid){
        body+=line(t.price,t.paid,steps)+actions(button('count-hop',steps===t.paid-t.price?'Count again':'Jump once'));
      }
    }
    if(!done&&(stage==='fill'||stage==='return')){
      if(stage==='return')body+='<small>Tap or drag a coin to My change. If I paid exactly, choose “No change”.</small>';
      const limit=stage==='fill'?t.price-t.amount:t.paid;
      body+=actions((count<limit?pick(1,'Add '+token('1k'),'🪙'):'')+(count?button('take-back','Remove 1k'):'')+
        button('check-coins',stage==='fill'?'Check my coins':count?'Check my change':'No change'));
    }
    return panel(body);
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(stage==='choose'){
      const gap=t.amount-t.price;
      if(n!==Math.sign(gap)+1)return error(clue(),'instruction');
      if(!gap)return finishRound('Just enough! You can pay and have nothing left.');
      stage=gap<0?'fill':'spare';
    }else if(t.naira&&stage==='fill'){
      if(n+t.amount!==t.price)return error(clue(),'instruction');
      return finishRound('You needed '+n+' more naira. Now you have exactly '+t.price+' naira!');
    }else if(t.naira&&stage==='return'){
      if(t.price+n!==t.paid){
        const feedback=t.price+n<t.paid?'That is too little change. ':'That is too much change. ';
        return error(feedback+clue(),'instruction');
      }
      count=n;
      stage='sum';
    }else if(stage==='spare'){
      if(n!==t.amount-t.price)return error(clue(),'instruction');
      return finishRound('You can pay and keep '+n+(t.naira?' naira!':' kobo!'));
    }else if(stage==='sum'){
      if(n!==t.paid)return error(clue(),'instruction');
      return finishRound('Yes! The price and the change make '+n+(t.naira?' naira.':' kobo.'));
    }else if(n===1&&count<(stage==='fill'?t.price-t.amount:t.paid))count++;
    report('','instruction');
  }
  function handle(b){
    const action=b.dataset.action;
    if(action==='show-payment')return revealPayment(b);
    if(['try-wallet','fill-hole','demo-pay','fix-coin'].includes(action))return demonstrate(b);
    if(state.roundDone)return;
    const t=task();
    if(t.naira)return;
    if(action==='count-hop'){
      steps=steps===t.paid-t.price?0:steps+1;
      return report(steps?steps+(steps===1?' jump':' jumps'):'','instruction');
    }
    if(action==='take-back'&&count>0)count--;
    else if(action==='check-coins'){
      if(stage==='fill'){
        if(t.amount+count!==t.price)return error(clue(),'instruction');
        return finishRound('You needed '+count+' more kobo. Now you have exactly '+t.price+' kobo!');
      }
      if(stage!=='return')return;
      if(t.price+count!==t.paid)return error('The price and change make '+(t.price+count)+' kobo. I paid '+t.paid+' kobo. '+
        (t.price+count<t.paid?'Give me more.':'Take a coin back.'),'instruction');
      stage='sum';
    }else return;
    report('','instruction');
  }
  function drop(source,target){
    if(target==='tray'&&(['fill','return'].includes(stage)||(task().naira&&stage==='spare')))answer(Number(source.answer));
  }
  return {reset,prompt,board,answer,handle,drop,teachingArt,hint:()=>report(clue(),'hint')};
}
