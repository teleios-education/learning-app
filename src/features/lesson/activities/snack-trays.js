import { lineCards } from './number-line.js';

const fruit=['🍎','🍌','🍐'];
const names=['apple','banana','pear'];
const wrap=body=>'<section class="first-sums fruit-shop">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const sum=groups=>groups.reduce((a,b)=>a+b,0);
function trays(groups,order=groups.map((_,i)=>i),interactive=false,picked=[]) {
  return `<div class="fruit-row" style="--trays:${groups.length}">`+order.map(i=>{
    const n=groups[i],tag=interactive?'button':'div';
    const control=interactive?`id="fruit-${i}" data-fruit="${i}" data-drag-icon="${fruit[i]}" aria-pressed="${picked.includes(i)}"`:'';
    return `<${tag} class="fruit-box ${picked.includes(i)?'picked':''}" ${control} aria-label="${n} ${names[i]}${n===1?'':'s'}">
      <span>${n?('<i>'+fruit[i]+'</i>').repeat(n):'Empty'}</span><b>${n}</b></${tag}>`;
  }).join('')+'</div>';
}
function teachingArt(scene) {
  const example=[6,3,4];
  return wrap({
    two:trays([2,3])+maths('2 + 3 = 5'),
    third:trays([2,3,4],[0,1,2],false,[0,1])+maths('2 + 3 = 5')+maths('5 + 4 = 9'),
    order:trays(example,[0,1,2],false,[0,1])+maths('6 + 3 = 9')+maths('9 + 4 = 13'),
    pair:trays(example,[0,2,1],false,[0,2])+maths('6 + 4 = 10')+maths('10 + 3 = ?'),
    compare:trays(example,[0,2,1],false,[0,2])+maths('10 + 3 = 13')+maths('6 + 3 + 4 = 13')+maths('6 + 4 + 3 = 13'),
    empty:trays([0,8,9])+maths('0 + 8 + 9 = 17')+maths('8 + 9 = 17'),
  }[scene]);
}
export function createSnackTrays({task,state,report,error,finishRound}) {
  let phase,picked;
  const needTen=()=>task().length===3&&task().some((a,i)=>task().some((b,j)=>i!==j&&a+b===10));
  const subtotal=()=>sum(picked.map(i=>task()[i]));
  const others=()=>task().map((_,i)=>i).filter(i=>!picked.includes(i));
  function reset() {
    picked=[];
    phase=task().length===2?'total':task().includes(0)?'empty':'pick';
  }
  function prompt() {
    if(phase==='empty') return 'Which tray adds nothing to our snack shop? Tap the empty tray.';
    if(phase==='pick') {
      if(picked.length) return needTen()?'Which tray goes with '+subtotal()+' to make 10? Tap it or drag it to the box.':'Choose one more tray to add first.';
      return (needTen()?'Find two trays that make 10.':'Choose two trays to add first.')+' Tap each tray or drag it to the box.';
    }
    if(phase==='pair') return 'How many pieces of fruit are on the two green trays? Choose the answer.';
    if(picked.length) return 'Start at '+subtotal()+'. Add the last tray. How many pieces of fruit are there altogether?';
    if(task().includes(0)) return 'Add the two trays with fruit. How many pieces are there altogether?';
    return 'How many pieces of fruit are on both trays altogether? Choose the total.';
  }
  function board() {
    const groups=task(),done=state.roundDone;
    const choosing=phase==='pick'||phase==='empty';
    const order=choosing?groups.map((_,i)=>i):[...picked,...others()];
    let html=trays(groups,order,choosing,picked);
    if(choosing) {
      if(phase==='pick') html+='<div class="fruit-drop" data-basket="pair">'+maths((picked.length?subtotal():'?')+' + ?'+(needTen()?' = 10':''))+'</div>';
      else html+='<div class="fruit-drop" data-basket="pair">Empty tray</div>';
      if(picked.length) html+='<button class="quiet" data-action="undo-fruit">Undo</button>';
      return wrap(html);
    }
    const pair=picked.map(i=>groups[i]).join(' + ');
    const target=phase==='pair'?subtotal():sum(groups);
    const result=done?target:'?';
    if(picked.length) html+=maths(pair+' = '+(phase==='pair'?'?':subtotal()));
    if(phase==='total') {
      const expression=picked.length?subtotal()+' + '+groups[others()[0]]:groups.filter(Boolean).join(' + ');
      html+=maths(expression+' = '+result);
      if(done&&groups.length===3) html+=maths(groups.join(' + ')+' = '+result);
    }
    const numbers=target===18?[16,17,18]:[target-1,target,target+1];
    const shift=(groups[0]+target)%3;
    return wrap('<div class="fruit-work" data-basket="sum">'+html+'</div>'+
      (done?'':lineCards([...numbers.slice(shift),...numbers.slice(0,shift)])));
  }
  function clue() {
    if(phase==='empty') return 'Look for the tray with 0 pieces of fruit.';
    if(phase==='pick') return needTen()?'Count on from one tray to 10. Look for that many more pieces.':'Choose two different trays.';
    if(phase==='pair') return 'Count only the fruit on the green trays.';
    if(picked.length) return 'Count on from '+subtotal()+' once for each piece on the last tray.';
    return 'Count the fruit on one tray. Then count on for the other tray.';
  }
  function handle({dataset:d}) {
    if(state.roundDone||!['pick','empty'].includes(phase)) return;
    if(d.action==='undo-fruit'&&phase==='pick') {
      picked=[];
      return report('','instruction');
    }
    const i=Number(d.fruit);
    if(!others().includes(i)) return;
    if(phase==='empty') {
      if(task()[i]!==0) return error(clue(),'fruit-'+i);
      phase='total';
      return report('Adding zero keeps the same total.','instruction');
    }
    if(picked.length&&needTen()&&subtotal()+task()[i]!==10) {
      const first=subtotal();
      picked=[];
      return error(first+' and '+task()[i]+' make '+(first+task()[i])+'. Try a different pair to make 10.','instruction');
    }
    picked.push(i);
    if(picked.length===2) phase=needTen()?'total':'pair';
    report(phase==='total'?'You made 10! Now add the other tray.':'','instruction');
  }
  function answer(n) {
    if(state.roundDone||!['pair','total'].includes(phase)) return;
    if(n!==(phase==='pair'?subtotal():sum(task()))) return error(clue(),'answer-'+n);
    if(phase==='pair') {
      phase='total';
      return report('','instruction');
    }
    finishRound('You counted '+n+' pieces of fruit!');
  }
  function drop(d,target) {
    if(target==='pair'&&d.fruit!==undefined) handle({dataset:d});
    if(target==='sum'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,prompt,board,teachingArt,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
