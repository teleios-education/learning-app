import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums match-rows">'+body+'</section>';
const scenes={
  tea:['cups','plates','☕','<i class="tea-plate"></i>'],
  stars:['Ada’s stars','Tomi’s stars','⭐','🌟'],
  pens:['pens','lids','<i class="ink-pen"></i>','<i class="pen-lid"></i>'],
  winter:['hats','scarves','🧢','🧣'],
};
function groups({a,b,scene},paired=[],active=false,highlight=true) {
  const [first,second,top,bottom]=scenes[scene];
  const cells=Array.from({length:Math.max(a,b)},(_,i)=>{
    const done=paired.includes(i),both=i<Math.min(a,b);
    const kind=done?'matched':!both&&highlight?'alone':'';
    const move=active&&!done;
    const tag=move?'button':'div';
    const controls=move?`id="pair-${i}" data-pair="${i}" data-drag-icon="${scene==='pens'?'🖊️':top}"`:'';
    return `<${tag} class="match-cell ${kind}" ${controls} aria-label="Column ${i+1}, ${both?'two items':'one item'}">
      <span>${i<a?top:''}</span><span data-basket="partner-${i}">${i<b?bottom:''}</span></${tag}>`;
  }).join('');
  return `<div class="match-key"><b>${scene==='stars'?top+' Ada has '+a:a+' '+first}</b><b>${scene==='stars'?bottom+' Tomi has '+b:b+' '+second}</b></div><div class="match-grid">${cells}</div>`;
}
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
function teachingArt(scene) {
  if(scene==='equal') return wrap(groups({scene:'stars',a:4,b:4},[0,1,2,3])+maths('4 − 4 = 0'));
  const labels={tea:'One cup for each plate',match:'5 pairs',more:'3 more cups',fewer:'3 fewer plates',total:'Count both groups'};
  const art=groups({scene:'tea',a:8,b:5},scene==='tea'?[]:[0,1,2,3,4],false,scene!=='tea');
  return wrap(art+maths(labels[scene])+(scene==='total'?maths('8 + 5 = 13'):['more','fewer'].includes(scene)?maths('8 − 5 = 3'):''));
}
export function createDifference({task,state,report,error,finishRound}) {
  let paired,index;
  const question=()=>task().questions[index];
  const count=()=>Math.min(task().a,task().b);
  function reset() { paired=[]; index=-1; }
  function prompt() {
    const {a,b,scene}=task();
    const [first,second]=scenes[scene];
    if(index<0) return paired.length?'Match the rest. Tap another pair or choose “Pair the rest”.':
      'Make pairs. Tap a box with two things in it, or drag the top picture to the one below it.';
    if(question()==='total') return scene==='stars'?'How many stars do Ada and Tomi have altogether?':'How many '+first+' and '+second+' are there altogether?';
    if(a===b) return 'How many stars have no partner?';
    const more=question()==='more';
    if(scene==='stars') {
      const [x,y]=(a>b)===more?['Ada','Tomi']:['Tomi','Ada'];
      return 'How many '+question()+' stars does '+x+' have than '+y+'?';
    }
    return more?'How many more '+first+' are there than '+second+'?':'How many fewer '+second+' are there than '+first+'?';
  }
  function board() {
    const {a,b}=task(),diff=Math.abs(a-b),total=a+b;
    const art=groups(task(),paired,index<0,index>=0&&question()!=='total');
    if(index<0) return wrap(art+(paired.length?'<button class="quiet" data-action="pair-rest">Pair the rest</button>':''));
    const together=question()==='total';
    const recorded=task().questions.slice(0,index+Number(state.roundDone));
    const facts=(recorded.some(q=>q!=='total')?maths(Math.max(a,b)+' − '+count()+' = '+diff):'')+
      (recorded.includes('total')?maths(a+' + '+b+' = '+total):'');
    if(state.roundDone) return wrap(art+facts);
    const values=[...new Set([diff,total,count(),diff+1])].slice(0,3).sort((x,y)=>x-y);
    const offset=(a+index)%3;
    return wrap(art+'<div class="match-drop" data-basket="result">'+maths(together?'Total = ?':'Difference = ?')+'</div>'+
      lineCards([...values.slice(offset),...values.slice(0,offset)]));
  }
  function clue() {
    if(index<0) return 'A pair needs one picture at the top and one below it.';
    if(question()==='total') return 'Count every picture in both groups. Include the pairs and the extras.';
    return task().a===task().b?'Every star has a partner. Which number means none?':'Count only the pictures without a partner. Look in the yellow boxes.';
  }
  function handle({dataset:d}) {
    if(state.roundDone||index>=0) return;
    if(d.action==='pair-rest'&&paired.length) paired=Array.from({length:count()},(_,i)=>i);
    else {
      const i=Number(d.pair);
      if(!Number.isInteger(i)||paired.includes(i)) return;
      if(i<0||i>=count()) return error(clue(),'instruction');
      paired.push(i);
    }
    if(paired.length===count()) index=0;
    report('','instruction');
  }
  function answer(n) {
    if(state.roundDone||index<0) return;
    const {a,b,questions}=task();
    if(n!==(question()==='total'?a+b:Math.abs(a-b))) return error(clue(),'answer-'+n);
    if(index+1<questions.length) {
      index++;
      return report('The difference is '+n+'.','instruction');
    }
    finishRound(question()==='total'?'The total is '+n+'. The difference is '+Math.abs(a-b)+'.':'The difference is '+n+'!');
  }
  function drop(d,target) {
    if(target==='result'&&d.answer!==undefined) answer(Number(d.answer));
    if(d.pair!==undefined&&target==='partner-'+d.pair) handle({dataset:d});
  }
  return {reset,prompt,board,teachingArt,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
