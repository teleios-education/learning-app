import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums duck-lesson">'+body+'</section>';
const sentence=(start,away,result='?')=>`<strong class="ten-sum">${start} − ${away} = ${result}</strong>`;
const ducks=n=>n===1?'1 duck':n+' ducks';
const range=n=>Array.from({length:n},(_,i)=>i);
function place(kind,title,objects,select=false) {
  const tag=select?'button':'div';
  return `<${tag} class="duck-place ${kind}" data-basket="${kind}" ${select?'data-place="'+kind+'"':''}>
    <strong>${title}</strong><span class="duck-items">${objects||'Empty'}</span></${tag}>`;
}
function pond(start,moved,phase) {
  const swimming=range(start).filter(i=>!moved.includes(i)).map(i=>phase==='move'
    ?`<button class="swimmer" id="duck-${i}" data-duck="${i}" data-drag-icon="🦆" aria-label="Move duck ${i+1} to the grass">🦆</button>`
    :'<span>🦆</span>').join('');
  return '<strong>At first · '+ducks(start)+'</strong>'+
    place('water','Pond',swimming,phase==='which')+
    place('grass','🌿 Grass','<span>🦆</span>'.repeat(moved.length),phase==='which');
}
function teachingArt(scene) {
  if(scene==='ducks'||scene==='water') return wrap(pond(5,[0,1],'show')+sentence(5,2,scene==='water'?3:'?'));
  const [start,away]={seven:[7,0],some:[7,2],minus:[7,2],all:[5,5],none:[5,0]}[scene];
  const grapes=n=>'<i class="single-grape" role="img" aria-label="Grape"></i>'.repeat(n);
  return wrap('<strong>At first · '+start+' grapes</strong>'+
    place('grape-plate','Plate',grapes(start-away))+place('grape-bowl','Bowl',grapes(away))+
    (scene==='seven'?'':scene==='some'?'<strong>5 left on the plate</strong>':sentence(start,away,start-away)));
}

export function createDuckPond({task,state,report,error,finishRound}) {
  let phase,moved;
  function reset() {
    moved=[];
    phase=task()[1]?'move':'answer';
  }
  function prompt() {
    const [start,away]=task();
    if(phase==='which') return 'Which group shows the ducks left in the pond? Tap that group.';
    if(phase==='move') {
      const remaining=away-moved.length;
      const goal=moved.length?'Move '+remaining+' more.':away===start?'Move all '+ducks(start)+' to the grass.':'Move '+ducks(away)+' to the grass.';
      return goal+' Tap a duck or drag it to the grass.';
    }
    if(!away) return 'All '+ducks(start)+' stay in the water. We take away zero. How many are still in the pond?';
    return 'How many ducks are left in the pond? Choose a number below.';
  }
  function board() {
    const [start,away]=task(),left=start-away;
    const art=pond(start,moved,state.roundDone?'show':phase);
    if(phase==='move') return wrap(art+'<strong>Moved '+moved.length+' of '+away+'</strong>');
    if(phase==='which') return wrap(art);
    const numbers=[...new Set([left,away,start,Math.max(0,left-1),left+1,2])].slice(0,3).sort((a,b)=>a-b);
    const shift=(start+away)%3;
    return wrap(art+'<div class="pond-result" data-basket="left">'+sentence(start,away,state.roundDone?left:'?')+'</div>'+
      (state.roundDone?'':lineCards([...numbers.slice(shift),...numbers.slice(0,shift)])));
  }
  function clue() {
    if(phase==='move') return 'Choose a duck in the blue pond. Move it to the green grass.';
    if(phase==='which') return 'The ducks on the grass went away. Find the ducks still in the water.';
    const [start,away]=task();
    if(!away) return 'No ducks left the pond. Keep the number you started with.';
    if(away===start) return 'The pond is empty. Which number means none?';
    return 'Count only the ducks in the blue pond. Leave out the ducks on the grass.';
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    const [start,away]=task();
    if(phase==='move') {
      const index=Number(d.duck);
      if(!Number.isInteger(index)||index<0||index>=start||moved.includes(index)) return;
      moved.push(index);
      if(moved.length===away) phase=state.stage==='guided'&&state.round===0?'which':'answer';
      const next=range(start).find(i=>!moved.includes(i));
      return report('',phase==='move'?'duck-'+next:'instruction');
    }
    if(phase==='which'&&d.place) {
      if(d.place!=='water') return error(clue(),'instruction');
      phase='answer';
      report('Yes! Count the ducks in the water.','instruction');
    }
  }
  function answer(n) {
    if(state.roundDone||phase!=='answer') return;
    const [start,away]=task();
    if(n!==start-away) return error(clue(),'answer-'+n);
    finishRound(!away?'None swam away. All '+ducks(start)+' stayed!':n===0?'All the ducks left. Zero ducks are in the pond.':start+' minus '+away+' equals '+n+'!');
  }
  function drop(d,target) {
    if(target==='grass'&&d.duck!==undefined) handle({dataset:d});
    if(target==='left'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,prompt,board,teachingArt,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
