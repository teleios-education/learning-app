import {names,facts,prints} from '../../../curriculum/grade-1-maths/solid-workshop.js';
import {model,outline} from './solid-art.js';
import {panel,tools,choices} from './shape-art.js';

const solids=Object.keys(names);
const flat=['Triangle','Circle','Long rectangle','Square'];
const canvas=content=>'<div class="solid-stage">'+content+'</div>';
const control=(label,next)=>tools('<button class="quiet" data-demo="'+next+'">'+label+'</button>');
const turn='<button class="quiet" id="turn-shape" data-action="turn-shape">Turn</button>';
const pair=(items,changed)=>canvas(items.map(([shape,name,view=0])=>
  '<div>'+model(shape,view,changed)+'<strong>'+name+'</strong></div>').join(''));

function teachSolids(scene,step){
  const changed=!!step;
  if(scene==='home')return pair([['sphere',changed?'Sphere':'Ball'],['cuboid',changed?'Cuboid':'Carton',1]],false)+control(changed?'Hide names':'Show names',1-step);
  const pictures={
    flat:[['square','Flat'],['cuboid','Solid',1]],
    boxes:[['cube',changed?'Cube':'Box A'],['cuboid',changed?'Other cuboid':'Box B']],
    pyramid:[['triangle','Triangle'],['pyramid',changed?'Low pyramid':'Tall pyramid',changed?2:0]],
  };
  const art=pictures[scene]?pair(pictures[scene],changed):canvas(model(scene,scene==='sphere'?1:0,changed,null,scene==='cube'?'Ludo die':''));
  return art+control('Turn',1-step);
}

function teachPrints(scene,step){
  if(scene==='pair'){
    return pair([['cube','Cube'],['base','Pyramid',1]],false)+
      (step?canvas(outline('Square')+outline('Square'))+'Both bottoms are squares.':'')+
      control(step?'Hide prints':'Show prints',1-step);
  }
  if(scene==='sphere'){
    return canvas(step?model('cylinder',0,false,3):model('sphere',2))+
      (step?'The tin has a flat end. It makes a circle.':'')+control(step?'Show ball':'Try the tin',1-step);
  }
  const other={base:'side',cuboid:'end'}[scene];
  const phase=step%4;
  const shape=step>=4?other:scene;
  const label=shape==='end'?'Square':prints[shape];
  const caption=['Hold it over the paper.','The flat face touches the paper.','Follow the purple line.','Look from above. '+label+'!'][phase];
  const next=phase<3?step+1:other&&step===3?4:0;
  const button=['Lower','Trace','Lift',next?'Turn':'Show again'][phase];
  const first=step>=4?'<div class="prior-print">First print '+outline(prints[scene])+'</div>':'';
  return first+canvas(model(shape,0,false,phase))+caption+control(button,next);
}
export function solution(t){
  if(t.kind==='sort')return solids.indexOf(t.shape);
  if(t.kind==='pick')return t.models.indexOf(t.answer);
  if(t.kind==='print')return flat.indexOf(prints[t.shape]);
  if(t.kind==='reason')return t.options.indexOf(t.answer);
  return t.models.flatMap((m,i)=>prints[m]==='Square'?[i]:[]);
}
function clue(t){
  if(t.hint)return t.hint;
  if(t.kind==='reason')return 'Could you put a whole flat side of the ball on paper?';
  if(t.kind==='pair')return 'Look underneath each solid. Find two square bottoms.';
  if(t.kind==='print')return {cylinder:'Follow the round edge at the bottom.',cube:'Count the equal sides on the bottom.',
    cuboid:'Look for two long sides and two short sides.',base:'Count the sides of the bottom, away from the tip.',
    side:'The face on the paper has three corners.'}[t.shape];
  return facts[t.shape];
}
export function createSolidWorkshop({state,lesson,activity,task,error,report,finishRound}){
  let turned,selected;
  function reset(){turned=false;selected=new Set();}
  function teachingArt(scene,step=0){
    return panel(lesson().id==='M13-L073'?teachSolids(scene,step):teachPrints(scene,step));
  }
  function board(){
    const t=task(),done=state.roundDone;
    const spin=done?'':tools(turn.replace('id=', 'aria-pressed="'+turned+'" id='));
    if(t.kind==='sort'){
      const art=model(t.shape,t.view,turned,null,t.object);
      const toy='<button class="solid-toy" aria-label="Move the solid" data-drag-icon="◆" data-solid="yes">'+art.replace('<svg ','<svg class="play-toy" ')+'</button>';
      const bins=solids.map((s,i)=>'<button class="quiet" id="answer-'+i+'" data-basket="'+i+'" data-answer="'+i+'">'+names[s]+'</button>').join('');
      return panel(canvas(done?art:toy)+spin+(done?'':tools(bins)));
    }
    if(t.models){
      const cards=t.models.map((m,i)=>{
        const chosen=t.kind==='pair'?selected.has(i):done&&solution(t)===i;
        const picture=model(m,(t.view+i)%4,turned);
        const label=m==='base'?'Pyramid':names[m];
        return '<button class="quiet" id="answer-'+i+'" data-answer="'+i+'" aria-pressed="'+chosen+'" '+(done?'disabled':'')+'>'+picture+
          (chosen?'✓ ':'')+(t.kind==='pair'?label:'')+'</button>';
      }).join('');
      return panel('<div class="solid-cards">'+cards+'</div>'+spin+
        (t.kind==='pair'&&!done?tools('<button class="primary" data-action="check-prints">Check</button>'):''));
    }
    if(t.kind==='reason')return panel(canvas(model(t.shape,t.view))+(done?'':choices(t.options)));
    const art=canvas(model(t.shape,t.view,false,done?3:1));
    return panel(art+(done?'':tools(flat.map((f,i)=>'<button class="quiet print-choice" id="answer-'+i+'" data-answer="'+i+'">'+outline(f)+f+'</button>').join(''))));
  }
  function answer(i){
    const t=task();
    if(t.kind==='pair'){
      if(selected.has(i))selected.delete(i);
      else if(selected.size===2)return report('Tap one of your choices to put it back.','answer-'+i);
      else selected.add(i);
      return report(['Choose two solids.','Choose one more solid.','Tap Check.'][selected.size],'answer-'+i);
    }
    if(i!==solution(t))return error(clue(t),'answer-'+i);
    if(t.kind==='print')return finishRound('You found the print! It is a '+prints[t.shape].toLowerCase()+'.');
    if(t.kind==='reason')return finishRound('A sphere curves all the way round. It has no flat face.');
    const shape=t.shape||t.answer;
    finishRound(names[shape]+'! '+facts[shape]);
  }
  function handle(b){
    const {demo,action,solid}=b.dataset;
    if(demo!==undefined){
      activity.querySelector('.shape-lab').outerHTML=teachingArt(lesson().teaching[state.round].scene,Number(demo));
      activity.querySelector('[data-demo]').focus({preventScroll:true});
    }else if(action==='turn-shape'){
      turned=!turned;report('Look at the other side.','turn-shape');
    }else if(solid)report('Now tap the name of the solid.','instruction');
    else if(action==='check-prints'){
      if(selected.size!==2)return report('Choose two solids before you tap Check.','instruction');
      if(!solution(task()).every(i=>selected.has(i)))return error('Tap a solid to put it back. '+clue(task()),'instruction');
      finishRound('The cube and the pyramid both have a square face!');
    }
  }
  return {reset,teachingArt,board,answer,handle,prompt:()=>task().prompt,
    hint:()=>report(clue(task()),'hint'),drop:(_,target)=>answer(Number(target))};
}
