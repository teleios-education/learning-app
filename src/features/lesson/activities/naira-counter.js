import {actions,button,pick,panel} from './coin-board.js';
import {note,stack} from './naira-notes.js';

const money=n=>'₦'+n;
const show=n=>n===0?'<b>₦0</b>':stack(n===15?[10,5]:[n]);
const tray=(title,n)=>'<div class="note-tray"><b>'+title+'</b>'+show(n)+'</div>';
const sum=(a,b)=>'<strong>'+money(a)+' + '+money(b)+' = '+money(a+b)+'</strong>';
const examples={
  short:['You have',10,'Add ₦5',tray('Just enough',15)+sum(10,5),'Five more naira makes fifteen. You can buy the toy!'],
  spare:['You have',20,'Pay',tray('You spend',15)+tray('You keep',5)+sum(15,5),'You have five naira left.'],
  pay:['You pay',20,'Pay',tray('The shop keeps',15)+tray('Your change',5)+sum(15,5),'You get five naira back.'],
  fix:['Wrong change',10,'Give ₦5 instead',tray('Your change',5)+sum(15,5),'The price and the change now make twenty naira.'],
};
export function noteExample(s){
  const [title,n,label]=examples[s.example];
  return '<div class="note-example" data-example="'+s.example+'">'+tray(title,n)+
    (s.example==='fix'?sum(15,10):'')+button('show-payment',label)+'</div>';
}
export function revealPayment(b){
  const area=b.closest('.note-example');
  const [,,,solution,message]=examples[area.dataset.example];
  area.innerHTML=solution+'<strong role="status">'+message+'</strong>';
}

export function noteCounterBoard(t,stage,count,done,tag,outcomes){
  const budget=t.kind==='budget',difference=budget?Math.abs(t.amount-t.price):t.paid-t.price;
  let body='<div class="note-purchase">'+tag+(budget?tray('Your wallet',t.amount):tray('You paid',t.paid))+'</div>';
  if(done){
    if(!budget)return panel(body+tray('Your change',count)+sum(t.price,count));
    const message=t.amount===t.price?'Just enough!':t.amount<t.price?
      'You need '+money(difference)+' more.':'You keep '+money(difference)+'.';
    return panel(body+'<strong>'+message+'</strong>'+(difference?sum(Math.min(t.amount,t.price),difference):''));
  }
  if(stage==='choose')return panel(body+actions(outcomes.map((label,i)=>pick(i,label)).join('')));
  if(stage==='sum'){
    const options=t.paid===20?[10,15,20]:[5,10,15];
    return panel(body+tray('Your change',count)+'<b>'+money(t.price)+' + '+money(count)+' = ?</b>'+
      actions(options.map(n=>pick(n,money(n))).join('')));
  }
  const label=t.offer?'Replace this change':stage==='fill'?'How much more?':stage==='spare'?'How much is left?':'Your change';
  const slot='<div class="note-tray" data-basket="tray"><b>'+label+'</b>'+
    (t.offer?show(t.offer):'Put your answer here')+'</div>';
  return panel(body+slot+'<small>Tap a note or drag it to the dashed box.</small>'+
    actions([5,10].map(n=>pick(n,note(n)+money(n),money(n))).join('')+
      (budget?'':pick(0,'No change'))));
}

export function noteClue(t,stage){
  if(stage==='choose')return 'Compare the money in your wallet with the price. Which is bigger? Are they the same?';
  if(stage==='fill')return 'Start at '+t.amount+' naira. Count up to '+t.price+' in fives. How much did you add?';
  if(stage==='spare')return 'Count up from the price to what you have. Each jump is five naira.';
  if(stage==='sum')return 'Add your change to the price. The answer should match the money you paid.';
  return t.price===t.paid?'You paid the exact price. Does the shop owe you anything?':
    'Start at '+t.price+' naira. Count up to '+t.paid+' in fives. How much did you add?';
}
