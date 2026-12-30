import {directions,directionIndex} from './route-boards.js';
import {panel,tools} from './shape-art.js';

export const arrows=['↑','→','↓','←'];
export const pictures=['🌳','🚪','🪑','🪟'];
const names=['tree','door','chair','window'];
export const button=(key,label,extra='')=>`<button class="quiet" id="motion-${key}" data-motion="${key}" ${extra}>${label}</button>`;
export const caption=text=>`<p class="toy-caption" aria-live="polite">${text}</p>`;
export function advance(i,d){
  if((d===1&&i%3===2)||(d===3&&i%3===0))return -1;
  const j=i+[-3,1,3,-1][d];
  return j>=0&&j<9?j:-1;
}
export function trace(t,moves){
  const path=[t.start];
  for(const d of moves){
    const j=advance(path.at(-1),d);
    if(j<0||j===t.puddle)break;
    path.push(j);
  }
  return path;
}
export function map(t,path,predict=false){
  const van=t.facing!==undefined;
  const position=path.at(-1);
  const piece=van?`<svg role="img" aria-label="Van facing ${directions[t.facing]}" viewBox="0 0 64 64">
    <g transform="rotate(${90*t.facing} 32 32)"><rect x="11" y="12" width="42" height="44" rx="8" fill="#35286c"/>
    <rect x="14" y="6" width="36" height="53" rx="8" fill="#fdaa25"/><rect x="17" y="11" width="30" height="9" rx="4" fill="#beefff"/>
    <path d="M32 13L46 32H38V49H26V32H18Z" fill="#35286c" stroke="white" stroke-width="2"/></g></svg>`:'📦';
  return '<div class="van-grid">'+Array.from({length:9},(_,i)=>{
    const goal=i===t.end?(t.kind==='return'?'🚩':'🏠'):'';
    const mark=i===t.puddle?'<span class="map-puddle" aria-label="Puddle"></span>':goal?'<span class="map-stop">'+goal+'</span>':(i===t.start?'•':'');
    if(predict&&i!==position)return `<button id="answer-${i}" data-answer="${i}" aria-label="Row ${Math.floor(i/3)+1}, square ${i%3+1}">+</button>`;
    return `<div class="${path.includes(i)?'been':''}">${mark}${position===i?'<span class="van-piece">'+piece+'</span>':''}</div>`;
  }).join('')+'</div>';
}
export function cards(moves,active=-1){
  return moves.map((d,i)=>`<b class="${i===active?'now':''}" aria-label="${directions[d]}">${arrows[d]}</b>`).join('');
}
export function spots(dir,second){
  return '<div class="moving-spots">'+[false,true].map(s=>'<b>'+(s===second?arrows[dir]:'')+'</b>').join('')+'</div>';
}
export function dial(from,turns,pick=false,sweep=0){
  const angle=90*(from+turns);
  const sectors=Array.from({length:4},(_,i)=>{
    const active=i<Math.abs(turns);
    const rotation=90*(from+(turns<0?-1-i:i));
    return `<path transform="rotate(${rotation})" d="M0 0V-76A76 76 0 0 1 76 0Z" fill="${active?'#ffcd58':'#e0f2ff'}" stroke="#fff" stroke-width="3"/>`;
  }).join('');
  return `<div class="pivot"><svg viewBox="-130 -130 260 260" role="img" aria-label="Arrow facing ${names[directionIndex(from+turns)]}. ${Math.abs(turns)} quarters turned.">
    ${sectors}<circle r="77" fill="none" stroke="#6c5dc1" stroke-width="2"/>
    <g transform="rotate(${angle})">${sweep?'<animateTransform attributeName="transform" type="rotate" from="'+(angle-sweep*90)+'" to="'+angle+'" dur="0.35s" />':''}<path d="M-7 0V-47H-18L0 -73L18 -47H7V0Z" fill="#512dc4"/><circle r="11" fill="#35286c"/><circle r="5" fill="#fff"/></g></svg>
    ${pictures.map((p,i)=>pick?`<button id="answer-${i}" data-answer="${i}" aria-label="${names[i]}">${p}</button>`:`<span>${p}</span>`).join('')}</div>`;
}
const demos={
  street:[{facing:1,start:3},[1,1,3],['The van faces right.','One square forwards.','Two squares forwards.','One square back. The van still faces right.']],
  down:[{facing:2,start:1},[2,0],['The van faces down.','Forwards is down this time.','Back takes the van up.']],
  follow:[{start:3,end:5,puddle:4},[0,1,1,2],['Start at the parcel.','Up one square.','Right one square.','Right one more square.','Down to the house!']],
  home:[{start:5,end:3,puddle:4,kind:'return'},[0,3,3,2],['Start where the parcel arrived.','Go up first.','Go left.','Go left again.','Go down to the flag!']],
};
export function model(key,i=0){
  let scene,text,label,next=i+1;
  if(demos[key]){
    const [t,moves,labels]=demos[key];
    scene=map(t,trace(t,moves.slice(0,i)));
    if(t.end!==undefined)scene+='<div class="route-cards">'+cards(key==='home'?moves.slice(0,i):moves,i)+'</div>';
    text=labels[i];
    label=t.end!==undefined?'Next move':moves[i]===t.facing?'Forward':'Back';
    if(key==='home'&&i<moves.length)label='Add '+arrows[moves[i]];
    if(i===moves.length)next=0;
  }else if(key==='step'){
    scene=spots(i===2?1:0,i>0);
    text=['Start here.','A move changes your spot.','A turn changes which way you face.'][i];
    label=i?'Turn':'Move';
    if(i===2)next=0;
  }else{
    const whole=key==='whole';
    const left=key==='left'||i>=4;
    const turns=whole&&i>4?4-i:key==='left'?-i:i;
    scene=dial(0,turns,false,i>0?Math.sign(turns):0);
    text=['Start at the tree.','One quarter turn.','Two quarters make a half turn.','One more part to go!','Four quarters make a whole turn.'][Math.abs(turns)];
    label=left?'Turn left':'Turn right';
    if(i===(whole?8:key==='quarter'?1:2))next=0;
  }
  return panel(scene+caption(text)+tools(button('demo',next?label:'Show again','data-next="'+next+'"')));
}
