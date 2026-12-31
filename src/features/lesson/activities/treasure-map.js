import {island} from '../../../curriculum/grade-1-maths/treasure.js';
import {pairs,createComparison} from './path-comparison.js';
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
  if(path.at(-1).at===t.goal&&t.limit&&stepsIn(route)!==t.limit)return {path,count:stepsIn(route)};
  return {path,success:path.at(-1).at===t.goal};
}
const chest='<svg viewBox="0 0 48 42" aria-label="Treasure chest" role="img"><rect x="3" y="6" width="42" height="32" rx="8" fill="#b75826" stroke="#743829" stroke-width="3"/><path stroke="#ffce49" stroke-width="5" d="M11 7V37M37 7V37M3 20H45"/><rect x="17" y="16" width="14" height="11" rx="2" fill="#ffdb4a"/><circle cx="24" cy="21" r="2"/></svg>';
export function grid(t,path,pick=false){
  const {at,face}=path.at(-1);
  const trail=t.limit===stepsIn(t.long||'')?squares(t,t.long):[];
  return '<div class="hunt-grid">'+Array.from({length:16},(_,i)=>{
    const label='Row '+(Math.floor(i/4)+1)+', square '+(i%4+1);
    if(pick&&i!==at&&i!==t.pond)return `<button data-answer="${i}" id="answer-${i}" aria-label="${label}">+</button>`;
    const mark=i===t.pond?'🌊':i===t.goal?(t.kind==='home'?'🚩':chest):i===t.start?(t.kind==='home'?chest:'🚩'):trail.includes(i)?'•':'';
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
export const stepsIn=route=>[...route].filter(c=>c==='F').length;
function squares(t,route){
  return journey(t,route).filter((p,i,path)=>!i||path[i-1].at!==p.at).map(p=>p.at);
}
export function trailPicture(t){
  const line=(route,color,offset)=>{
    const points=squares(t,route).map(i=>[i%4*50+25+offset,Math.floor(i/4)*50+25+offset]);
    return '<polyline points="'+points.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-linejoin="round"/>'+
      points.slice(1).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="white" stroke="'+color+'" stroke-width="2"/>').join('');
  };
  const icon=(i,text)=>'<text x="'+(i%4*50+25)+'" y="'+(Math.floor(i/4)*50+32)+'" text-anchor="middle" font-size="21">'+text+'</text>';
  const grid=Array.from({length:16},(_,i)=>'<rect x="'+(i%4*50+1)+'" y="'+(Math.floor(i/4)*50+1)+'" width="48" height="48" fill="#fff9de" rx="6"/>').join('');
  return '<div class="trail-map"><svg viewBox="0 0 200 200" role="img" aria-label="Two paths from the flag to the treasure">'+grid+
    line(t.long,'#117663',4)+line(t.short,'#5737ce',-4)+icon(t.pond,'🌊')+icon(t.start,'🚩')+'<g transform="translate('+(t.goal%4*50+10)+' '+(Math.floor(t.goal/4)*50+12)+') scale(.63)">'+chest.replace('<svg ','<svg width="48" height="42" ')+'</g>'+
    '</svg><div><b>A · Purple</b><b>B · Green</b></div></div>';
}
function comparison(t){
  const a=stepsIn(t.short),b=stepsIn(t.long);
  return [
    {id:'count',prompt:t.prompt,options:[a-1,a,a+1,b],correct:1,
      hint:'Count the footprints in row A. A turn adds no step.',feedback:(a===3?'2 + 1':'3 + 2')+' = '+a+' steps. A turn adds zero steps.'},
    {id:'shorter',prompt:'Which path takes fewer steps?',options:['A · Purple','B · Green','Both are equal'],correct:a<b?0:b<a?1:2,
      hint:'Match each footprint in row A with one in row B. Look for the shorter row.',feedback:'The purple path saves steps.'},
    {id:'save',prompt:'How many steps do you save on the shorter path?',options:[0,1,2,3,4],correct:b-a,
      hint:'Count the extra footprints in the longer row.',feedback:'You saved '+(b-a)+' steps!',result:b+' − '+a+' = '+(b-a)+' steps'},
  ];
}
function demo(scene,i=0){
  if(scene==='paths'){
    const text=['Here are both paths. Tap Match to pair the footprints.','One pair. Tap Match again.','Two pairs. Match the last one.','5 − 3 = 2. The short path saves two steps.'][i];
    return panel(trailPicture(island)+pairs(3,5,i,true)+caption(text)+tools(button('demo',i===3?'Show again':'Match','data-index="'+((i+1)%4)+'"')));
  }
  const home=scene==='back',fix=scene==='fix',build=scene==='build';
  const t=home?{start:6,face:1,goal:13,pond:4,kind:'home'}:island;
  const route=home?'RRFLFF':build?t.long:fix&&i<2?'FFLF':t.short;
  const limit=fix?3:route.length;
  const played=fix?[2,3,3,4][i]:i;
  const path=journey(t,route.slice(0,played));
  const count=stepsIn(route.slice(0,played));
  const text=fix?['Two steps done. Which way should Chidi turn?','Left points to the pond. Change Left to Right.','Now Chidi faces the chest.','The other cards stayed the same!'][i]:
    build&&!i?'Turn right to face the bottom row.':
    i===limit?home?'Back at the flag!':build?'2 + 2 + 1 = 5 steps. Same chest, longer walk!':'2 + 1 = 3 steps. You found the chest!':
    !played?'The arrow points '+directions[t.face]+'.':
    route[played-1]==='F'?count+(count===1?' step':' steps')+' so far.':'Turn '+labels[route[played-1]].toLowerCase()+'. Stay here. Add 0 steps.';
  const label=i===limit?'Show again':fix?['Try Left','Change to Right','Step'][i]:build&&i<route.length?'Add '+labels[route[i]]:'Next card';
  return panel(grid(t,path)+row(build?route.slice(0,i):route,fix?2:played-1)+caption(text)+tools(button('demo',label,'data-index="'+(i===limit?0:i+1)+'"')));
}
export function createTreasureMap(context){
  const {activity,state,task,lesson,report,error,finishRound}=context;
  const compare=createComparison(context);
  const comparing=()=>task().kind==='compare';
  let route,selected,path,paused,playing;
  function reset(){
    if(comparing())compare.reset('paths',comparison(task()));
    route=null;selected=-1;path=null;paused=false;playing=false;
  }
  function prompt(){
    if(comparing())return compare.prompt();
    if(playing)return 'Watch Chidi follow your cards.';
    if(selected>=0)return 'Change the yellow card. Tap the card you want to put there.';
    if(task().kind==='fix'&&paused)return 'Tap Go to try your new card.';
    return task().prompt;
  }
  function board(){
    const t=task(),pick=t.kind==='predict'&&!state.roundDone;
    if(comparing()){
      const a=stepsIn(t.short),b=stepsIn(t.long);
      return compare.board(trailPicture(t)+pairs(a,b,state.roundDone||compare.id()==='save'?a:0,true));
    }
    route??=t.wrong||t.route||'';
    const view=path||journey(t,'');
    const edit=!playing&&!state.roundDone&&!pick&&(t.kind!=='fix'||paused);
    const art=grid(t,view,pick)+row(route,playing?view.length-2:selected,edit);
    if(playing||state.roundDone||pick)return panel(art+(playing?caption('Steps so far · '+stepsIn(route.slice(0,view.length-1))):''));
    const cards=Object.keys(labels).map(c=>button(c,icons[c]+' '+labels[c],`data-card="${c}" data-drag-icon="${icons[c]}"`)).join('');
    const actions=t.kind==='fix'?'':button('undo','Undo');
    return panel(art+(edit?tools(cards):'')+tools(actions+button('go','Go')));
  }
  function answer(i){
    const t=task();
    if(comparing())return compare.answer(i);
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
    if(result.count!==undefined)return error('You reached the chest in '+result.count+' steps. Try '+t.limit+' steps. Tap a card to change it or tap Undo.','instruction');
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
    hint:()=>comparing()?compare.hint():report('A step follows the arrow. Left or Right turns it a quarter on the same square.','hint')};
}
