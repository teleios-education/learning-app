import { lineCards } from './number-line.js';

const wrap=html=>'<section class="first-sums detective-mat">'+html+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const reasons={join:'Put both groups together',left:'Take some away',gap:'Compare the two groups'};
const hints={
  join:'More came. The group grows. Put both groups together.',
  left:'Some went away. The group gets smaller. Count only the ones that stayed.',
  gap:'Match one of Ada’s things with one of Tomi’s. Count only the extras.',
};
function picture({a,b,icon,kind},acted){
  if(kind==='gap') {
    const row=(name,n)=>'<b>'+name+'</b><div class="clue-pairs" style="--columns:'+a+'">'+
      Array.from({length:n},(_,i)=>'<span class="'+(acted&&i>=b?'extra':'')+'">'+icon+'</span>').join('')+'</div>';
    return '<div class="clue-rows">'+row('Ada',a)+row('Tomi',b)+'</div>';
  }
  const group=(label,n,aside=false)=>'<div class="'+(aside?'aside':'')+'"><b>'+label+'</b><div>'+icon.repeat(n)+'</div></div>';
  if(kind==='left'&&acted) return '<div class="clue-groups">'+group('Still here',a-b)+group('Gone',b,true)+'</div>';
  if(kind==='join'&&acted) return '<div class="clue-groups">'+group('Together',a+b)+'</div>';
  return '<div class="clue-groups">'+group('At first',a)+(kind==='join'?group('More come',b):'')+'</div>'+
    (kind==='left'?'<b>'+b+' go away</b>':'');
}
function teachingArt(scene){
  const kind={arrive:'join',join:'join',leave:'left',left:'left',compare:'gap',gap:'gap'}[scene];
  const acted=scene===kind;
  const label={arrive:'5 + 2 = ?',leave:'5 − 2 = ?',compare:'How many more?',join:'5 + 2 = 7',left:'5 − 2 = 3',gap:'5 − 2 = 3'};
  return wrap(picture({a:5,b:2,icon:kind==='gap'?'🐚':'🐦',kind},acted)+maths(label[scene]));
}
export function createDetectives({task,state,report,error,finishRound}){
  let phase;
  function reset(){phase='reason';}
  function prompt(){
    const {text}=task();
    if(state.roundDone) return text;
    return text+' '+{reason:'What will help you find out?',sign:'Choose plus or minus.',result:'Choose the answer.'}[phase];
  }
  function board(){
    const t=task(),{a,b,kind}=t,add=kind==='join',done=state.roundDone;
    const art=picture(t,phase==='result');
    if(phase==='reason') return wrap(art+'<div class="clue-options">'+Object.entries(reasons).map(([key,label])=>
      '<button class="quiet" id="reason-'+key+'" data-reason="'+key+'">'+label+'</button>').join('')+'</div>');
    const total=add?a+b:a-b;
    const sign=phase==='sign'?'□':add?'+':'−';
    const sum=maths(a+' '+sign+' '+b+' = '+(done?total:'?'));
    if(done) return wrap(art+sum);
    const numbers=[total,add?a-b:a+b,total+1];
    const offset=(a+b+Number(add))%3;
    const choices=phase==='sign'?'<div class="choices">'+['+','−'].map((s,i)=>
      '<button class="number" id="detective-'+(i?'minus':'plus')+'" data-sign="'+s+'" data-drag-icon="'+s+'" aria-label="'+(i?'Minus':'Plus')+'">'+s+'</button>').join('')+'</div>':
      lineCards(numbers.slice(offset).concat(numbers.slice(0,offset)));
    return wrap(art+'<b>'+reasons[kind]+'</b><div class="match-drop" data-basket="clue">'+sum+'</div>'+choices);
  }
  function clue(){
    const {kind}=task();
    if(phase==='sign') return hints[kind]+(kind==='join'?' Use plus.':' Use minus.');
    return hints[kind];
  }
  function handle({dataset:d}){
    if(state.roundDone) return;
    const {kind}=task();
    if(phase==='reason'&&d.reason){
      if(d.reason!==kind) return error(clue(),'reason-'+d.reason);
      phase='sign';
      report(hints[kind],'instruction');
    } else if(phase==='sign'&&d.sign){
      if(d.sign!==(kind==='join'?'+':'−')) return error(clue(),d.sign==='+'?'detective-plus':'detective-minus');
      phase='result';
      report('Look at the picture now.','instruction');
    }
  }
  function answer(n){
    if(state.roundDone||phase!=='result') return;
    const {a,b,kind}=task(),add=kind==='join';
    if(n!==(add?a+b:a-b)) return error(clue(),'answer-'+n);
    finishRound(a+(add?' plus ':' minus ')+b+' equals '+n+'! '+hints[kind]);
  }
  function drop(d,target){
    if(target!=='clue') return;
    if(d.sign) handle({dataset:d});
    else if(d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,prompt,teachingArt,board,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
