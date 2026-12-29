import {panel,tools,button,choices} from './shape-art.js';
import {scene,icon,rolls} from './roll-art.js';

const names={box:'Long box',cube:'Cube',ball:'Ball',pyramid:'Pyramid',side:'On its side',tin:'On its end',
  paintSide:'On its side',paint:'On its end',tubeSide:'On its side',tube:'On its end',round:'Round',square:'Square',
  curved:'The curved side touches the ramp.',flat:'A flat face touches the ramp.'};
const demos={
  ball:[['ramp','ball','Push','Watch the star.'],['ramp','ball','Try again','The star turns. The ball rolls.']],
  box:[['ramp','box','Push','Look at the flat bottom.'],['ramp','box','Try again','The star stays upright. The box slides.']],
  tin:[['ramp','side','Push','The curved side touches the ramp.'],['ramp','side','Stand it up','The tin rolls on its side.'],
    ['stand','tin','Try again','The same tin stays still on a flat end.']],
  tower:[['tower','box','Stack','Can the box hold another box?'],['tower','box','Try again','The flat top holds the little box.']],
  tip:[['tip','pyramid','Turn it over','The wide bottom keeps it steady.'],['tip','pyramid','Stand it up','It tips over. The point cannot hold it up.']],
  car:[['wheel','square','Change wheels','The corners get in the way.'],['wheel','round','Try again','The wheels turn as the car moves.']],
};
const hints={
  ramp:'Look for a curved part resting on the ramp.',
  slide:'Find a flat face that can move along the ramp without turning.',
  why:'Look at the part touching the ramp. Is it flat or curved?',
  tower:'Look for a wide, flat top. A point or a curve will not hold the box steady.',
  stand:'Put a flat end on the table. The curved side can roll.',
  wheel:'Find a wheel with no corners.',
};
export function fitsTask(kind,shape){
  switch(kind){
    case 'ramp':return rolls(shape);
    case 'slide':return !rolls(shape);
    case 'tower':return ['cube','box','tin','paint'].includes(shape);
    case 'stand':return ['tin','paint','tube'].includes(shape);
    case 'wheel':return shape==='round';
    case 'why':return shape==='curved';
    default:return false;
  }
}
function outcome(kind,shape){
  if(kind==='why')return 'The curved side touches the ramp. That lets it roll.';
  if(kind==='wheel')return shape==='round'?'The round wheels turn. Off we go!':'The corners stop the car.';
  if(kind==='stand')return rolls(shape)?'A little push makes it roll.':'It stands still on its flat end.';
  if(kind==='tower')return fitsTask(kind,shape)?'The flat top holds the little box.':'The little box falls off.';
  return rolls(shape)?'It rolls on its curved side.':'It slides on a flat face.';
}
export function createRollSlide({lesson,state,activity,task,error,report,finishRound}){
  let tried;
  function reset(){tried=null;}
  function teachingArt(key,step=0){
    const [kind,shape,action,text]=demos[key][step];
    const next=(step+1)%demos[key].length;
    return panel(scene(kind,shape,step>0,text)+'<p aria-live="polite">'+text+'</p>'+
      tools('<button class="quiet" data-experiment="'+next+'">'+action+'</button>'));
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(t.kind==='why')return panel(scene(t.kind,t.shape,true,'Watch where the object touches the ramp.')+(done?'':choices(t.options.map(s=>names[s]))));
    const label=tried?outcome(t.kind,tried):'Try a piece here.';
    const art=scene(t.kind,tried,!!tried,label);
    if(done)return panel(art+tools(button('rs-again','Watch again')));
    const tray=t.options.map((s,i)=>{
      const label=t.kind==='stand'?names[s]:({side:'Tin',tubeSide:'Tube',tin:'Tin'}[s]||names[s]);
      return `<button class="quiet" id="answer-${i}" data-answer="${i}" data-drag-icon="◆">${icon(s,label)}${label}</button>`;
    }).join('');
    return panel('<div class="rs-drop" data-basket="test">'+art+'</div><p>Tap a picture or drag it up.</p><div class="rs-tray">'+tray+'</div>');
  }
  function answer(i){
    const t=task(),shape=t.options[i];
    if(!shape||state.roundDone)return;
    tried=shape;
    if(!fitsTask(t.kind,shape))return error((t.kind==='why'?'':outcome(t.kind,shape)+' ')+hints[t.kind],'answer-'+i);
    finishRound(outcome(t.kind,shape));
  }
  function handle(b){
    if(b.dataset.action==='rs-again'){
      activity.querySelector('.shape-lab').outerHTML=board();
      activity.querySelector('[data-action=rs-again]').focus({preventScroll:true});
    }else if(b.dataset.experiment!==undefined){
      const key=lesson().teaching[state.round].scene;
      activity.querySelector('.shape-lab').outerHTML=teachingArt(key,Number(b.dataset.experiment));
      activity.querySelector('[data-experiment]').focus({preventScroll:true});
    }
  }
  return {reset,teachingArt,board,answer,handle,prompt:()=>task().prompt,hint:()=>report(hints[task().kind],'hint'),
    drop:source=>answer(Number(source.answer))};
}
