import {panel,tools,choices} from './shape-art.js';
import {strip} from './model-art.js';
import {note} from './naira-notes.js';
import {token} from './coin-board.js';
import {teachingPanel} from './survey-art.js';

const fruit={5:'🍊 Orange',10:'🍌 Banana',15:'🥭 Mango',20:'🍍 Pineapple'};
const tag=n=>fruit[n]+' · ₦'+n;
const shelf=(...ns)=>strip(ns.map(n=>'<span class="fruit-price">'+tag(n)+'</span>').join(''));
const noteCard=n=>'<span class="fruit-note">'+note(n)+'₦'+n+'</span>';
const cash=(...ns)=>strip(ns.map(noteCard).join(''));
const coins=(...ns)=>strip(ns.map(n=>token(n+'k')).join(''));
const kobo=t=>['coins','refund'].includes(t.kind);
export const label=(t,n)=>kobo(t)?n+'k':'₦'+n;
export const total=values=>values.reduce((sum,n)=>sum+n,0);
export function marketTarget({kind,a,b}){
  if(kind==='coins')return a;
  if(kind==='pay')return a+b;
  if(kind==='cheaper')return Math.min(a,b);
  return b-a;
}
function demo(scene,shown=false){
  const views={
    cheap:[shelf(...(shown?[5]:[5,10,15,20])),shown?'₦5 is less than ₦10. The orange costs less.':'Look for ₦5 and ₦10.','Find the cheaper fruit'],
    pay:[shelf(5,10)+(shown?cash(5,10):''),shown?'₦5 + ₦10 = ₦15. Just enough!':'What is the total?','Pay with two notes'],
    short:[strip('Price · ₦15')+(shown?cash(10,5):cash(10)),shown?'₦10 + ₦5 = ₦15. I needed ₦5 more.':'I have ₦10.','Add what is missing'],
    change:[shelf(5)+(shown?cash(5,5):cash(10)),shown?'₦5 for the orange and ₦5 back make ₦10.':'I pay ₦10.','Show the change'],
    coins:[shown?coins(20,5):coins(20),shown?'20k + 5k = 25k.':'Start with 20k.','Add 5k'],
    refund:[strip('⭐ Sticker · 6k')+coins(1,1,1,...(shown?[1]:[])),shown?'6k + 4k = 10k. I need 4k back.':'6k + 3k = 9k. One coin is missing.','Add 1k']
  };
  return teachingPanel(views[scene],shown);
}
export function shopPrompt({kind,a,b,c}){
  switch(kind){
    case 'cheaper':return 'Which fruit costs less? Tap its name.';
    case 'pay':return 'Buy both fruits. Tap or drag notes to pay the exact price. Then tap Check.';
    case 'short':return 'Your fruit costs '+b+' naira. You have '+a+' naira. Do you have enough?';
    case 'change':return 'You pay '+b+' naira for the '+fruit[a].split(' ')[1].toLowerCase()+'. How much change should you get?';
    case 'coins':return 'Make '+a+' kobo. Tap or drag play coins into the tray. Then tap Check.';
    case 'refund':return 'A sticker costs '+a+' kobo. You pay '+b+' kobo. The shop gives you '+c+' kobo back. Is that right?';
  }
}
const btn=(key,text,extra='')=>'<button id="shop-'+key+'" data-shop="'+key+'" class="quiet" '+extra+'>'+text+'</button>';
export function payment(t,values,done=false){
  const isCoin=kobo(t);
  const denominations=isCoin?[1,5,10,20]:[5,10,20];
  const tray=strip(values.length?values.map(n=>label(t,n)).join(' + '):'Put money here');
  const bank=denominations.map(n=>btn(n,isCoin?token(n+'k'):noteCard(n),'data-drag-icon="'+label(t,n)+'"')).join('');
  return '<div class="fruit-tray" data-basket="pay">'+tray+'</div>'+(done?'':tools(bank)+tools(btn('undo','Undo')+btn('check','Check')));
}
export function createMarketMission({task,state,lesson,narration,activity,report,error,finishRound}){
  let values,phase;
  function reset(){values=[];phase='start';}
  function prompt(){
    if(phase==='short')return 'How many more naira do you need?';
    if(phase==='refund')return 'Fix the change. How many kobo should the shop give back in all?';
    if(phase==='verify')return 'Which sum shows that the price and the change make what you paid?';
    return shopPrompt(task());
  }
  function clue(){
    const {kind,a,b}=task();
    if(phase==='verify')return 'Add the change to the price. Look for the amount you paid.';
    if(kind==='cheaper')return 'Choose the smaller price.';
    if(kind==='refund'&&phase==='start')return 'Add the price to what the shop gave you. Does that make '+b+' kobo?';
    if(kind==='short')return 'Start at '+a+'. Count up to '+b+'.';
    if(kind==='pay'||kind==='coins')return 'Add the values in your tray. Tap Undo to take the last one back.';
    return 'Count from '+a+' up to '+b+'. Each step is money you get back.';
  }
  function options(){
    const t=task(),{a,b,kind}=t,n=marketTarget(t);
    if(phase==='verify')return (b===10?[n,n+5]:[n+5,n]).map(x=>label(t,a)+' + '+label(t,x)+' = '+label(t,b));
    if(kind==='cheaper')return [a,b].map(x=>fruit[x]);
    if(phase==='start'&&['short','refund'].includes(kind))return (state.stage==='guided')?['No','Yes']:['Yes','No'];
    const set=kobo(t)?[n-1,n,n+1]:[0,5,10];
    return set.map((_,i)=>label(t,set[(i+state.round+Number(state.alternate))%3]));
  }
  function board(){
    const t=task(),{kind,a,b,c}=t;
    let art;
    if(kind==='pay'||kind==='cheaper')art=shelf(a,b);
    if(kind==='coins')art=strip('Play coins · '+a+'k');
    if(kind==='short')art=strip('Cost · ₦'+b)+cash(...(a===15?[10,5]:[a]));
    if(kind==='change')art=shelf(a)+strip('Paid · ₦'+b);
    if(kind==='refund')art=strip('⭐ Price · '+a+'k　Paid · '+b+'k')+strip((state.roundDone?'Correct change · '+(b-a):'Shop gave you · '+c)+'k');
    return panel(art+(['pay','coins'].includes(kind)?payment(t,values,state.roundDone):state.roundDone?'':choices(options())));
  }
  function answer(i){
    const t=task(),{kind,a,b}=t,target=marketTarget(t);
    const wrong=()=>error(clue(),'answer-'+i);
    if(phase==='start'&&['refund','short'].includes(kind)){
      if(options()[i]!=='No')return wrong();
      phase=kind;
      return report('You spotted the problem!','instruction');
    }
    if(kind==='cheaper'){
      if([a,b][i]!==target)return wrong();
      return finishRound(tag(target)+' costs less.');
    }
    if(phase==='verify'){
      if(i!==Number(b!==10))return wrong();
      return finishRound('₦'+a+' + ₦'+target+' = ₦'+b+'. Your change is right!');
    }
    if(options()[i]!==label(t,target))return wrong();
    if(kind==='change'){phase='verify';return report('You get ₦'+target+' back.','instruction');}
    finishRound(kind==='short'?'You need ₦'+target+' more.':a+'k + '+target+'k = '+b+'k. The change is right!');
  }
  function handle({dataset:{demo:reveal,shop}}){
    narration.stop();
    if(reveal!==undefined){
      activity.querySelector('.shape-lab').outerHTML=demo(lesson().teaching[state.round].scene,reveal==='1');
      return activity.querySelector('#record-demo').focus({preventScroll:true});
    }
    if(state.roundDone||!shop)return;
    const t=task(),target=marketTarget(t);
    if(shop==='check'){
      if(total(values)!==target)return error('You have '+label(t,total(values))+'. '+(total(values)>target?'Take some money back.':'Add a little more.'),'shop-check');
      return finishRound('Exactly '+label(t,target)+'! You paid the right amount.');
    }
    if(shop==='undo')values.pop();
    else if(total(values)>=target)return report('Tap Check or Undo.','shop-check');
    else values.push(Number(shop));
    report('','shop-'+shop);
  }
  return {reset,answer,prompt,board,handle,teachingArt:s=>demo(s),hint:()=>report(clue(),'hint'),drop:(source,target)=>{if(target==='pay')handle({dataset:source});}};
}
