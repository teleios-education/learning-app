import {note,stack,noteTeaching,showNote,createNoteRound} from './naira-notes.js';
import {panel,actions,button,pick,token,wallet,line} from './coin-board.js';

const names=['Ada','Tobi','Bisi'];
const total=values=>values.reduce((sum,n)=>sum+n,0);
const k=n=>n+'k';
const tag=({icon,name,price,naira})=>`<span class="shop-tag"><span aria-hidden="true">${icon}</span>${name}<b>${naira?'₦'+price:k(price)}</b></span>`;
const goods=items=>'<div class="shop-goods">'+items.map(tag).join('')+'</div>';
const coins=values=>values.map(v=>token(k(v))).join('');
const box=body=>'<div class="shop-till" data-basket="till"><b>Till</b><div>'+body+'</div></div>';
const purses=(rows,reveal=true)=>'<div class="shop-purses">'+rows.map((row,i)=>
  wallet(row.map(k),names[i]+(reveal?' · '+k(total(row)):''))).join('')+'</div>';
const choices=options=>actions(options.map(n=>pick(n,k(n))).join(''));
const equation=values=>'<b>'+values.map(k).join(' + ')+' = '+k(total(values))+'</b>';

const noteTag=product=>goods([{...product,naira:true}]);
const noteSum=values=>values.map(n=>'₦'+n).join(' + ')+' = ₦'+total(values);
const noteTray=()=>actions([5,10,20].map(n=>pick(n,note(n)+'₦'+n,'₦'+n)).join(''));
function teachingArt(s){
  if(s.notes)return noteTeaching(s);
  if(s.product)return panel(noteTag(s.product)+box(s.exchange?stack([20]):'Empty')+
    '<div class="till-example" data-values="'+s.demo.join(',')+'">'+stack([5,10,20])+'</div>'+
    button('pay-example',s.exchange?'Swap':'Pay')+'<strong role="status"></strong>');
  let body=s.items?goods(s.items):'';
  if(s.guess)body+=actions(s.guess.map(n=>button('guess-price',k(n))).join(''))+'<div class="shop-result"></div>';
  if(s.till)body+=box(coins(s.till)||'Empty')+(s.till.length?equation(s.till):'');
  if(s.extra)body+=box(coins([10,5])+button('take-one','1k'));
  if(s.steps)body+=line(...s.steps,5);
  if(s.predict)body+=purses([[10,10],[5,5,5]],false)+actions(['Ada','Tobi'].map(name=>button('guess-most',name)).join(''));
  if(s.wallets)body+=purses(s.wallets);
  if(s.trade)body+=purses([[10],[10]])+button('shop-swap','Swap');
  return panel(body+'<strong role="status"></strong>');
}
function demonstrate(b){
  const area=b.closest('.ng-coins');
  const status=area.querySelector('[role=status]');
  switch(b.dataset.action){
    case 'pay-example':{
      const example=area.querySelector('.till-example');
      const values=example.dataset.values.split(',').map(Number);
      area.querySelector('.shop-till>div').innerHTML=stack(values);
      status.textContent=noteSum(values);
      example.remove();
      b.remove();
      break;
    }
    case 'guess-price':
      area.querySelector('.shop-result').innerHTML=box(coins([10,5]))+equation([10,5]);
      status.textContent=b.textContent==='15k'?'Yes! Together they cost 15 kobo.':'Count on 5 from 10. That makes 15 kobo.';
      break;
    case 'take-one':
      status.textContent='Now we have exactly 15 kobo!';
      b.remove();
      break;
    case 'guess-most':
      area.querySelector('.shop-purses').outerHTML=purses([[10,10],[5,5,5]]);
      status.textContent='Ada has 20 kobo. That is more than 15 kobo.';
      break;
    case 'shop-swap':{
      const changed=b.dataset.changed!=='yes';
      b.dataset.changed=changed?'yes':'no';
      area.querySelector('.shop-purses').outerHTML=purses([[10],changed?[5,5]:[10]]);
      status.textContent='Each wallet is still worth 10 kobo!';
    }
  }
}

export function createKoboShop({task,state,report,error,finishRound}){
  const notes=createNoteRound({task,state,report,error,finishRound});
  let paid,selected,jumps,priced,first;
  function checkNotes(t){
    const due=t.product.price,amount=total(paid);
    if(amount!==due)return error('You put in '+amount+' naira. '+(amount<due?'You need more.':'Tap Undo to take a note out.'),'instruction');
    if(t.rule==='fives'&&paid.some(n=>n!==5))return error('The price is right! Tap Clear till. Use two fives this time.','instruction');
    if(t.rule==='single'&&!first.length&&paid.length!==1)return error('That adds up! Tap Clear till. Find just one note worth '+due+' naira.','instruction');
    if(first.length&&[...paid].sort().join() === [...first].sort().join())
      return error('Those are the same notes. Tap Clear till. Try a different way.','instruction');
    if(t.rule!=='fives'&&!first.length){
      first=paid;
      paid=[];
      return report('Your first payment is safe.','instruction');
    }
    return finishRound(first.length?'Both ways pay exactly '+due+' naira!':'Two fives make ten naira!');
  }
  function reset(){if(task().kind==='note')return notes.reset();first=[];priced=false;paid=[];selected=[];jumps=0;}
  function prompt(){
    const t=task();
    if(t.kind==='note')return notes.prompt();
    if(t.kind==='note-payment'&&first.length)return 'Pay '+t.product.price+' naira again. '+(t.rule==='single'?'Use smaller notes.':'Use a different mix of notes.');
    if(t.kind==='pay'&&priced)return 'Pay exactly '+total(t.items.map(item=>item.price))+' kobo for both items.';
    if(t.kind==='compare'&&selected.length)return 'Which other wallet has the same amount as '+names[selected[0]]+'’s wallet?';
    if(t.kind==='order'&&selected.length)return 'Which price comes next? Tap it or drag it to the next space.';
    return t.prompt;
  }
  function board(){
    const t=task(),done=state.roundDone;
    switch(t.kind){
      case 'note':return notes.board();
      case 'note-payment':return panel(noteTag(t.product)+
        (first.length?'<b>✓ First payment · '+first.map(n=>'₦'+n).join(' + ')+'</b>':'')+
        box(paid.length?stack(paid):'Put notes here')+
        (done?'<b>'+noteSum(paid)+'</b>':'<b>Tap a note or drag it to the till.</b>'+noteTray()+
        actions((paid.length?button('undo-payment','Undo')+button('clear-payment','Clear till'):'')+
        '<button class="primary" data-action="check-till">Check my payment</button>')));
      case 'read':return panel(wallet(t.coins.map(k),'My wallet')+(done?equation(t.coins):choices(t.options)));
      case 'pay':{
        if(t.options&&!priced)return panel(goods(t.items)+choices(t.options));
        const prices=t.items.map(item=>item.price);
        const tray=actions([1,5,10].map(n=>pick(n,token(k(n)),k(n))).join(''));
        return panel(goods(t.items)+box(coins(paid)||'Put coins here')+
          (done?(prices.length>1?equation(prices):'<b>Paid '+k(total(paid))+'</b>'):
          (t.help?'<strong>In the till · '+k(total(paid))+'</strong>':'')+
          '<b>Tap a coin or drag it to the till.</b>'+tray+
          actions(button('undo-payment','Undo')+button('clear-payment','Clear till')+
            '<button class="primary" data-action="check-till">Check my payment</button>')));
      }
      case 'compare':return panel(done?purses(t.wallets):'<div class="shop-purses">'+t.wallets.map((row,i)=>{
        const card=wallet(row.map(k),names[i]);
        return selected.includes(i)?'<div class="shop-kept">'+card+'✓</div>':pick(i,card);
      }).join('')+'</div>');
      case 'order':return panel('<div class="shop-goods">'+selected.map(i=>tag(t.items[i])).join('')+
        (done?'':'<b class="shop-slot" data-basket="shelf">Next</b>')+'</div>'+
        (done?'':actions(t.items.map((item,i)=>selected.includes(i)?'':pick(i,tag(item),k(item.price))).join(''))));
      case 'gap':{
        const a=t.low.price,b=t.high.price;
        return panel(goods([t.low,t.high])+line(a,b,done?b-a:jumps)+(done?
          '<strong>'+k(b)+' − '+k(a)+' = '+k(b-a)+'</strong>':
          '<button class="quiet" id="shop-step" data-action="shop-jump">'+(jumps===b-a?'Start again':'Jump one step')+'</button>'+choices(t.options)));
      }
    }
  }
  function clue(){
    const t=task();
    switch(t.kind){
      case 'note-payment':
        if(t.rule==='fives')return 'Tap the five naira note twice.';
        if(first.length){
          if(first.includes(20))return 'Try swapping the twenty for two tens.';
          return first.includes(10)?'Swap one ten for two fives.':'Swap two fives for one ten.';
        }
        return t.rule==='single'?'Find the note with the same number as the price.':'Look for ₦ on the price tag. Count the notes as you add them.';
      case 'read':return 'Start with the biggest coin. Count on as you add each other coin.';
      case 'pay':return t.options&&!priced?'Start at the bigger price. Count on by the smaller price.':'Add the prices first. Then count your coins. Tap Undo to take out the last one.';
      case 'compare':return t.goal==='equal'?'Add the coins in each wallet. Look for two totals that match.':
        'Count the money in each wallet. Look for the '+(t.goal==='most'?'biggest':'smallest')+' total.';
      case 'order':return 'Choose the smallest price still below the shelf.';
      case 'gap':return 'Start at '+t.low.price+'. Count the jumps to '+t.high.price+'. Count the arrows, one at a time.';
    }
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    const wrong=()=>error(clue(),'answer-'+n);
    switch(t.kind){
      case 'note':return notes.answer(n);
      case 'note-payment':
        if(![5,10,20].includes(n))return;
        if(total(paid)>=t.product.price)return report('Check your payment or tap Undo.','instruction');
        paid.push(n);
        return report('','answer-'+n);
      case 'read':return n===total(t.coins)?finishRound('The coins are worth '+n+' kobo altogether!'):wrong();
      case 'pay':
        if(t.options&&!priced){
          if(n!==total(t.items.map(item=>item.price)))return wrong();
          priced=true;
          return report('','instruction');
        }
        if(![1,5,10].includes(n))return;
        if(total(paid)+n>25)return report('That would be more than 25 kobo. The coin stayed out of the till.','instruction');
        paid.push(n);
        return report('','answer-'+n);
      case 'compare':{
        if(selected.includes(n))return;
        const values=t.wallets.map(total);
        if(t.goal==='equal'){
          if(!values.some((v,i)=>i!==n&&v===values[n]))return wrong();
          selected.push(n);
          if(selected.length===1)return report('','instruction');
          return finishRound(names[selected[0]]+' and '+names[n]+' both have '+values[n]+' kobo!');
        }
        const target=t.goal==='most'?Math.max(...values):Math.min(...values);
        return values[n]===target?finishRound(names[n]+' has the '+t.goal+' money with '+target+' kobo.'):wrong();
      }
      case 'order':{
        if(selected.includes(n))return;
        const next=Math.min(...t.items.filter((_,i)=>!selected.includes(i)).map(item=>item.price));
        if(t.items[n].price!==next)return wrong();
        selected.push(n);
        return selected.length===t.items.length?finishRound('The prices go from cheapest to most expensive!'):report('','instruction');
      }
      case 'gap':return n===t.high.price-t.low.price?finishRound(n+' jumps! The '+t.low.name.toLowerCase()+' costs '+n+' kobo less.'):wrong();
    }
  }
  function handle(b){
    if(b.dataset.action.startsWith('note-'))return showNote(b);
    if(['pay-example','guess-price','take-one','guess-most','shop-swap'].includes(b.dataset.action))return demonstrate(b);
    if(state.roundDone)return;
    const t=task();
    switch(b.dataset.action){
      case 'undo-payment':paid.pop();break;
      case 'clear-payment':paid=[];break;
      case 'check-till':{
        if(t.kind==='note-payment')return checkNotes(t);
        const due=total(t.items.map(item=>item.price)),amount=total(paid);
        if(amount!==due)return error('You put in '+amount+' kobo. '+(amount<due?'Add more coins.':'Tap Undo to take a coin out.'),'instruction');
        return finishRound('You paid exactly '+due+' kobo!');
      }
      case 'shop-jump':
        jumps=jumps===t.high.price-t.low.price?0:jumps+1;
        return report(jumps?jumps+(jumps===1?' jump':' jumps'):'','shop-step');
      default:return;
    }
    report('','instruction');
  }
  function drop(source,target){
    if(task().kind==='note')return notes.drop(source,target);
    if((['pay','note-payment'].includes(task().kind)&&target==='till')||(task().kind==='order'&&target==='shelf'))answer(Number(source.answer));
  }
  return {reset,prompt,board,answer,handle,drop,teachingArt,hint:()=>task().kind==='note'?notes.hint():report(clue(),'hint')};
}
