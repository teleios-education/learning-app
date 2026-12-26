import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums bear-shop">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const sum=parts=>parts.reduce((a,b)=>a+b,0);
const bears=n=>'<span class="bear-row" role="img" aria-label="'+n+' bears">'+('<i>🧸</i>').repeat(n)+'</span>';
function shelf(n,bag) {
  return '<div class="bear-shelf" data-basket="shelf"><b>On the shelf</b>'+bears(n)+'</div>'+
    (bag?'<div class="bear-bag" data-basket="bag"><b>🛍️ In the bag</b>'+bears(bag)+'</div>':'');
}
function scale(left,right,show=true) {
  const pan=parts=>'<div class="bear-pan">'+parts.map(bears).join('')+maths(parts.join(' + '))+'</div>';
  const equal=sum(left)===sum(right);
  return '<div class="bear-scale '+(equal?'':'tilted')+'">'+pan(left)+'<b>'+(show&&equal?'=':'?')+'</b>'+pan(right)+'</div>';
}
function teachingArt(scene) {
  return wrap({
    join:bears(3)+maths('+')+bears(2)+maths('3 + 2 = 5'),
    sell:shelf(3,2)+maths('5 at first · 3 left'),
    minus:shelf(3,2)+maths('5 − 2 = 3'),
    equal:scale([5],[3,2])+maths('5 = 5'),
    reverse:scale([5],[3,2])+maths('5 = 3 + 2'),
    unequal:scale([2,1],[2,2])+maths('3 is less than 4'),
    same:scale([3,1],[2,2])+maths('3 + 1 = 2 + 2'),
  }[scene]);
}

const signs={'+':'plus','−':'minus','=':'equals'};
export function createTranslator({state,task,report,error,finishRound}) {
  let phase,filled,formula;
  function reset() {
    const {kind,a,b}=task();
    filled=[];
    phase=kind==='balance'?'left':'act';
    formula=kind==='join'?[a,'+',b,'=',a+b]:kind==='take'?[a,'−',b,'=',a-b]:[];
  }
  function prompt() {
    const {kind,a,b}=task();
    if(phase==='act') return kind==='join'
      ?'The shelf has '+a+' bears. Add '+b+' more. Tap the new bears or drag them to the shelf.'
      :'The shop has '+a+' bears. A child buys '+b+'. Tap the group of '+b+' or drag it to the bag.';
    if(phase==='left') return 'Count the bears on the left side of the balance. How many are there?';
    if(phase==='right') return 'Now count the bears on the right. How many are there?';
    if(phase==='why') return 'Why can we put an equals sign between the two sides?';
    if(!filled.length) return kind==='join'?'Build an addition sentence. Choose either group to start.':'Build a take-away sentence. How many bears did we have at first?';
    return [null,kind==='join'?'We put the groups together. Which sign means add?':'Some bears left. Which sign means take away?',
      kind==='join'?'Choose the number in the other group.':'How many bears went into the bag?',
      'Which sign means both sides have the same amount?',kind==='join'?'How many bears are there altogether?':'How many bears are still on the shelf?'][filled.length];
  }
  function balanceBoard() {
    const {left,right}=task(),n=sum(left);
    let html=scale(left,right,phase==='why');
    if(state.roundDone) return wrap(html+maths(left.join(' + ')+' = '+right.join(' + ')));
    if(phase==='why') {
      const reasons=['Both sides have '+n+' bears.','The right side has more bears.'];
      const options=reasons.map((text,i)=>`<button class="quiet" data-reason="${i}">${text}</button>`);
      return wrap(html+(left[0]%2?options:options.reverse()).join(''));
    }
    const choices=phase==='left'?[n+1,n-1,n]:[n,n+1,n-1];
    return wrap(html+'<div class="bear-count" data-basket="count">'+maths(phase==='left'?'Left = ?':'Left = '+n+' · Right = ?')+'</div>'+lineCards(choices));
  }
  function board() {
    const {kind,a,b}=task();
    if(kind==='balance') return balanceBoard();
    const join=kind==='join';
    if(phase==='act') {
      const group='<button class="quiet move-bears" data-action="move-bears" data-drag-icon="🧸"><b>'+(join?'New bears':'Sold')+'</b>'+bears(b)+'</button>';
      return wrap(join?shelf(a)+group:'<b>On the shelf</b><div class="bear-sale">'+bears(a-b)+group+'</div><div class="bear-bag" data-basket="bag">🛍️ Bag</div>');
    }
    const picture=join?'<div class="bear-sale">'+bears(a)+bears(b)+'</div>':shelf(a-b,b);
    const slots=formula.map((_,i)=>`<span class="${i===filled.length?'next-slot':''}">${filled[i]??'□'}</span>`).join('');
    const line='<div class="bear-line" data-basket="slot">'+slots+'</div>';
    if(state.roundDone) return wrap(picture+line);
    const numbers=[...new Set(formula.filter(Number.isInteger))].sort((a,b)=>a-b);
    const palette=filled.length%2?Object.keys(signs):numbers;
    return wrap(picture+line+'<div class="sum-tools">'+palette.map(v=>
      `<button class="number" data-equation-tile="${v}" data-drag-icon="${v}" aria-label="${signs[v]??v}">${v}</button>`).join('')+'</div>');
  }
  function clue() {
    if(phase==='act') return task().kind==='join'?'Move the new bears to the shelf.':'Move the sold bears to the bag.';
    if(phase==='why') return 'Check the number of bears on each side.';
    if(phase==='left'||phase==='right') return 'Count each bear on the '+phase+' once. Include both colours if you see two groups.';
    if(filled.length%2) return 'Look for the '+signs[formula[filled.length]]+' sign.';
    if(!filled.length) return task().kind==='take'?'Count the bears on the shelf and in the bag.':'Count just one group first.';
    if(filled.length===2) return task().kind==='take'?'Count the bears in the bag.':'Count the group you have not used yet.';
    return task().kind==='take'?'Count only the bears still on the shelf.':'Count both groups together.';
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    if(phase==='act'&&d.action==='move-bears') {
      phase='write';
      return report('','instruction');
    }
    if(phase==='why'&&d.reason!==undefined) {
      if(d.reason!=='0') return error(clue(),'instruction');
      return finishRound('Both sides make '+sum(task().left)+'!');
    }
    if(phase!=='write'||d.equationTile===undefined) return;
    const value=d.equationTile;
    if(!filled.length&&task().kind==='join'&&value===String(formula[2])) {
      [formula[0],formula[2]]=[formula[2],formula[0]];
    }
    if(String(formula[filled.length])!==value) return error(clue(),'instruction');
    filled.push(formula[filled.length]);
    if(filled.length===formula.length) return finishRound('Read it aloud. '+formula.map(v=>signs[v]??v).join(' ')+'.');
    report('','instruction');
  }
  function answer(n) {
    if(state.roundDone||!['left','right'].includes(phase)) return;
    if(n!==sum(task()[phase])) return error(clue(),'answer-'+n);
    phase=phase==='left'?'right':'why';
    report('','instruction');
  }
  function drop(d,target) {
    if(target==='count'&&d.answer!==undefined) answer(Number(d.answer));
    if((target==='slot'&&d.equationTile!==undefined)||
      (target===(task().kind==='join'?'shelf':'bag')&&d.action==='move-bears')) handle({dataset:d});
  }
  return {reset,teachingArt,prompt,board,answer,handle,drop,hint:()=>report(clue(),'hint')};
}
