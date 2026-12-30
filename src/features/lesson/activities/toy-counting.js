import {token} from './toy-room.js';
import {panel,tools,choices} from './shape-art.js';
import {groups,walks} from '../../../curriculum/grade-1-maths/toy-positions.js';

const note=text=>'<p class="toy-caption" aria-live="polite">'+text+'</p>';
const sum=(t,moved)=>[t.inside+(moved?t.delta:0),t.outside-(moved?t.delta:0)];
function playroom(t,moved,move=false,dots=false){
  return '<div class="bear-room">'+sum(t,moved).map((count,i)=>{
    const place=i?'outside':'inside';
    const target=move&&t.destination===place;
    const label=i?'Outside':'Inside';
    const toys=Array.from({length:count},(_,j)=>{
      const content=token(t.toy)+(dots?'<i></i>':'');
      return move&&!target?`<button data-shift="${place}" data-drag-icon="◆" aria-label="Move ${t.name} ${j+1} ${t.destination}">${content}</button>`:'<span>'+content+'</span>';
    }).join('');
    return `<div class="bear-area ${place}" ${target?'data-basket="'+place+'"':''}><b>${label}</b><div>${toys}</div></div>`;
  }).join('')+'</div>';
}
const stepButton=(next,label)=>tools('<button class="quiet" data-toy-step="'+next+'">'+label+'</button>');
function boxModel(i){
  const t=groups('Teddy',2,1,-1);
  const captions=['Count the bears inside and outside.','Two and one make three. If one comes out, will we have more bears?','One bear moved. No bear came or went away. There are still three.'];
  return panel(playroom(t,i===2,false,i>0)+(i?note(i===1?'2 + 1 = 3':'1 + 2 = 3'):'')+note(captions[i])+stepButton((i+1)%3,['Count','Move one out','Show again'][i]));
}

const positions=['1st','2nd','3rd','4th','5th','6th'];
function track(t,count,target,compare=false){
  const cells=t.names.map((name,i)=>{
    const extra=compare&&i>=t.near;
    const mark=i>0&&i<=count?'<b class="'+(extra?'extra':'')+'">'+i+'</b>':'';
    return '<span class="'+(i===target-1?'goal':'')+'">'+(i===0?'<small>Start</small>':positions[i])+token(name)+
      '<span class="walk-hop">'+(i===0?'<b>0</b>':mark)+'</span></span>';
  }).join('');
  return '<div class="toy-walk" style="--places:'+t.names.length+'">'+cells+'</div>';
}
function paired(t){
  return track(t,t.near-1,t.near)+track(t,t.far-1,t.far,true);
}
function walkModel(i){
  const t=walks(['duck','train','car','drum','ball','boat'],3,5);
  const captions=['The car is third. How many steps will it take to get there? Start at zero.','One step to the train.','Two steps to the car. It is the third toy. Start at the duck again. How many steps to the ball?',
    'Start at zero again.','One step.','Two steps.','Three steps.','Four steps to the ball. Which walk was shorter?',
    'Match the first two steps. The ball takes two more steps. The car takes two fewer.'];
  const scene=i===8?paired(t)+note('4 − 2 = 2'):track(t,i<3?i:i-3,i<3?3:5);
  return panel(scene+note(captions[i])+stepButton((i+1)%9,({2:'Walk to the ball',7:'Match steps',8:'Show again'})[i]||'Step'));
}
export const countingModels={'count-box':boxModel,'count-gaps':walkModel};

function hint(t,key){
  switch(key){
    case 'move':return 'Move just one '+t.name+' '+t.destination+' the box.';
    case 'sum':case 'again':return 'Count each dot once. Count both groups.';
    case 'why':return 'Did a new '+t.name+' come? Did one go away?';
    case 'short':return 'Look at the two rows. Which walk has fewer steps?';
    case 'difference':return 'Match the steps in both rows. Count the extra steps in yellow.';
    default:return 'Start at zero on the '+t.names[0]+'. Count one step each time you move to the next toy.';
  }
}

export function createToyCounting({task,state,report,error,finishRound,narration}){
  let pending,missed=new Set(),help;
  function reset(){
    help=false;
    const t=task();
    if(!t.parts)return;
    if(!state.alternate)missed=new Set();
    pending=t.parts.filter(part=>!state.alternate||!missed.size||missed.has(part.key));
  }
  function board(){
    const t=task(),p=pending[0],key=p?.key;
    let body;
    if(t.kind==='groups'){
      const moved=key==='again'||key==='why'||(!p&&(!state.alternate||['move','again','why'].some(k=>missed.has(k))));
      body=playroom(t,moved,key==='move',help||key==='why'||!p);
      if(state.alternate&&p&&moved)body=note('At first, '+t.inside+' inside and '+t.outside+' outside. One '+t.name+' moved '+t.destination+'.')+body;
      if(!p||key==='why'||key==='move')body+=note(sum(t,moved).join(' + ')+' = '+t.total);
    }else if(key==='near'||key==='far'){
      const place=t[key];
      body=track(t,help||state.stage==='guided'?place-1:0,place);
    }else{
      body=paired(t);
      if(!p)body+=note((t.far-1)+' − '+(t.near-1)+' = '+(t.far-t.near));
    }
    if(p?.options)body+=choices(key==='short'?p.options.map(name=>token(name)+name):p.options);
    return panel('<div class="count-toys">'+body+'</div>');
  }
  function wrong(){
    const key=pending[0].key;
    missed.add(key);
    help=true;
    error(hint(task(),key),'instruction');
  }
  function advance(){
    narration.stop();
    const t=task(),part=pending.shift();
    help=false;
    if(!pending.length){
      if(part.key==='sum')return finishRound('Yes! There are '+t.total+' '+t.name+'s altogether.');
      if(part.key==='near'||part.key==='far')return finishRound('Yes! Count each gap as one step.');
      return finishRound(t.kind==='groups'?'Only the places changed. There are still '+t.total+' '+t.name+'s.':
        'The '+t.names[t.near-1]+' takes '+(t.far-t.near)+' fewer steps.');
    }
    const feedback={sum:'Yes! You counted both groups.',move:'One '+t.name+' moved.',again:'The total stayed the same.',
      near:'Back to the start for the next walk.',far:'Look at the two walks.',short:'Match the steps in the two rows.'};
    report(feedback[part.key],'instruction');
  }
  function answer(i){
    const p=pending[0];
    if(p.options[i]!==p.answer)return wrong();
    advance();
  }
  function shift(source,destination){
    if(pending[0]?.key!=='move')return;
    if(source===destination||destination!==task().destination)return wrong();
    advance();
  }
  return {reset,board,answer,shift,prompt:()=>pending[0].prompt,
    hint:()=>{help=true;report(hint(task(),pending[0].key),'hint');}};
}
