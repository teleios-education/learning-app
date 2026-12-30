import {panel,tools} from './shape-art.js';
import {caption,arrows} from './movement-art.js';
import {directionIndex,directions} from './route-boards.js';

const labels={F:'Step',L:'Left',R:'Right'};
const icons={F:'👣',L:'↶',R:'↷'};
const button=(key,text,extra='')=>`<button class="quiet" id="hunt-${key}" data-hunt="${key}" ${extra}>${text}</button>`;
export function journey(t,route){
  const path=[{at:t.start,face:t.face}];
  for(const card of route){
    const {at,face}=path.at(-1);
    if(card==='L'||card==='R'){
      path.push({at,face:directionIndex(face+(card==='L'?-1:1))});
      continue;
    }
    const next=at+[-4,1,4,-1][face];
    if(card!=='F'||next<0||next>=16||next===t.pond||Math.abs(next%4-at%4)>1)break;
    path.push({at:next,face});
  }
  return path;
}
export function inspectRoute(t,route){
  const path=journey(t,route);
  if(t.kind==='fix'){
    const bad=[...route].findIndex((c,i)=>c!==t.route[i]);
    if(bad!==-1)return {path:path.slice(0,bad+2),bad};
  }
  if(path.length<=route.length)return {path,bad:path.length-1};
  return {path,success:path.at(-1).at===t.goal};
}
const chest='<svg viewBox="0 0 48 42" aria-label="Treasure chest" role="img"><rect x="3" y="6" width="42" height="32" rx="8" fill="#b75826" stroke="#743829" stroke-width="3"/><path stroke="#ffce49" stroke-width="5" d="M11 7V37M37 7V37M3 20H45"/><rect x="17" y="16" width="14" height="11" rx="2" fill="#ffdb4a"/><circle cx="24" cy="21" r="2"/></svg>';
function grid(t,path,pick=false){
  const {at,face}=path.at(-1);
  return '<div class="hunt-grid">'+Array.from({length:16},(_,i)=>{
    const label='Row '+(Math.floor(i/4)+1)+', square '+(i%4+1);
    if(pick&&i!==at&&i!==t.pond)return `<button data-answer="${i}" id="answer-${i}" aria-label="${label}">+</button>`;
    const mark=i===t.pond?'🌊':i===t.goal?(t.kind==='home'?'🚩':chest):i===t.start?'•':'';
    const here=i===at;
    const man=here?`<strong aria-label="Chidi facing ${directions[face]}">${arrows[face]}</strong>`:'';
    return `<div class="${path.some(p=>p.at===i)?'visited':''}">${mark?'<span>'+mark+'</span>':''}${man}</div>`;
  }).join('')+'</div>';
}
function row(route,current=-1,edit=false){
  return '<div class="hunt-row" '+(edit?'data-basket="add"':'')+'>'+([...route].map((c,i)=>{
    const text=icons[c]+'<small>'+labels[c]+'</small>';
    const attrs='class="'+(i===current?'chosen':'')+'"';
    return edit?`<button id="slot-${i}" data-slot="${i}" ${attrs}>${text}</button>`:`<span ${attrs}>${text}</span>`;
  }).join('')||'Your cards')+'</div>';
}
const example={start:13,face:0,goal:6,pond:4};
function demo(scene,i=0){
  const home=scene==='back',fix=scene==='fix',build=scene==='build';
  const t=home?{start:6,face:1,goal:13,pond:4,kind:'home'}:build?{start:12,face:1,pond:14,goal:9}:example;
  const route=home?'RRFLFF':build?'FLF':fix&&i<2?'FFLF':'FFRF';
  const limit=fix?3:build?4:route.length;
  const played=fix?[2,3,3,4][i]:build?(i===4?3:0):i;
  const path=journey(t,route.slice(0,played));
  const text=fix?['Two steps done. Which way should Chidi turn?','Left points to the pond. Change Left to Right.','Now Chidi faces the chest.','The other cards stayed the same!'][i]:
    build?['Start with a step.','Turn left to face up.','Add one more step.','The cards are ready.','Step, turn left, step. You found the chest!'][i]:
    i===limit?home?'Back at the flag!':'You found the chest!':i===0?'The arrow points '+directions[t.face]+'.':
    route[i-1]==='F'?'One step forwards.':'Turn '+labels[route[i-1]].toLowerCase()+'. Stay on this square.';
  const label=i===limit?'Show again':fix?['Try Left','Change to Right','Step'][i]:build?(i===3?'Go':'Add '+labels[route[i]]):'Next card';
  return panel(grid(t,path)+row(build?route.slice(0,i):route,fix?2:played-1)+caption(text)+tools(button('demo',label,'data-index="'+(i===limit?0:i+1)+'"')));
}
export function createTreasureMap({activity,state,task,lesson,report,error,finishRound}){
  let route,selected,path,paused,playing;
  function reset(){
    route=null;selected=-1;path=null;paused=false;playing=false;
  }
  function prompt(){
    if(playing)return 'Watch Chidi follow your cards.';
    if(selected>=0)return 'Change the yellow card. Tap the card you want to put there.';
    if(task().kind==='fix'&&paused)return 'Tap Go to try your new card.';
    return task().prompt;
  }
  function board(){
    const t=task(),pick=t.kind==='predict'&&!state.roundDone;
    route??=t.wrong||t.route||'';
    const view=path||journey(t,'');
    const edit=!playing&&!state.roundDone&&!pick&&(t.kind!=='fix'||paused);
    const art=grid(t,view,pick)+row(route,playing?view.length-2:selected,edit);
    if(playing||state.roundDone||pick)return panel(art);
    const cards=Object.keys(labels).map(c=>button(c,icons[c]+' '+labels[c],`data-card="${c}" data-drag-icon="${icons[c]}"`)).join('');
    const actions=t.kind==='fix'?'':button('undo','Undo');
    return panel(art+(edit?tools(cards):'')+tools(actions+button('go','Go')));
  }
  function answer(i){
    const t=task();
    if(i!==t.goal)return error('Follow the arrow. A turn changes the way Chidi faces. Stay on that square.','answer-'+i);
    path=journey(t,t.route);
    finishRound('You found the hidden chest!');
  }
  function change(c){
    if(playing||state.roundDone)return;
    if(selected>=0)route=route.slice(0,selected)+c+route.slice(selected+1);
    else if(task().kind==='fix')return report('Tap the card you want to change first.','instruction');
    else route+=c;
    selected=-1;path=null;report('','hunt-'+c);
  }
  async function go(){
    const t=task();
    if(!route)return report('Add a card first.','hunt-F');
    const result=inspectRoute(t,route);
    playing=true;selected=-1;
    for(let i=1;i<=result.path.length;i++){
      path=result.path.slice(0,i);
      report('','');
      const grid=activity.querySelector('.hunt-grid');
      await new Promise(resolve=>setTimeout(resolve,450));
      if(!grid.isConnected)return;
    }
    playing=false;
    if(result.success)return finishRound(t.kind==='home'?'You got back safely!':'You found the treasure!');
    const demonstration=t.kind==='fix'&&!paused;
    paused=true;
    if(result.bad!==undefined){
      selected=result.bad;
      if(demonstration)return report('Look where the arrow points. Which card will fix the turn?','instruction');
      return error(t.kind==='fix'?'That card points the wrong way. Change just that card.':'That step is blocked. Change the yellow card.','instruction');
    }
    error('You have not arrived yet. Add a card or tap a card to change it.','instruction');
  }
  function handle(b){
    const {hunt,slot}=b.dataset;
    if(hunt==='demo'){
      activity.querySelector('.shape-lab').outerHTML=demo(lesson().teaching[state.round].scene,Number(b.dataset.index));
      return activity.querySelector('#hunt-demo').focus({preventScroll:true});
    }
    if(playing||state.roundDone)return;
    if(slot!==undefined){selected=selected===Number(slot)?-1:Number(slot);return report('','instruction');}
    if(hunt==='go')return go();
    if(hunt==='undo'){route=route.slice(0,-1);path=null;selected=-1;return report('','hunt-undo');}
    if(b.dataset.card)change(b.dataset.card);
  }
  return {reset,teachingArt:demo,board,prompt,answer,handle,canHint:()=>!playing,
    drop:(source,target)=>{if(target==='add')change(source.card);},
    hint:()=>report('A step follows the arrow. Left or Right turns it a quarter on the same square.','hint')};
}
