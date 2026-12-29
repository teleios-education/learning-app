import {button,panel,svg,tools,choices,house,vehicle,hunt,huntParts} from './shape-art.js';
import {useWritingPad} from './writing-pad.js';

const labels=['Triangle','Circle','Long rectangle','Square'];
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
function sample([[x,y],[a,b]]){
  const n=Math.ceil(Math.hypot(x-a,y-b)/4)||1;
  return Array.from({length:n+1},(_,i)=>[x+(a-x)*i/n,y+(b-y)*i/n]);
}
export function outline(target){
  if(['sun','wheel','bubble'].includes(target)){
    const x=target==='sun'?150:220,r=target==='sun'?70:40;
    const points=Array.from({length:80},(_,i)=>[x+r*Math.sin(i*Math.PI/40),100-r*Math.cos(i*Math.PI/40)]);
    return {points,dots:points.filter((_,i)=>!(i%20)),step:20,base:r===40?'<circle cx="77" cy="100" r="56" fill="#c7edff" stroke="#3266ba" stroke-width="3"/>':''};
  }
  const roof=target==='roof';
  const corners={door:[[100,34],[100,166],[200,166],[200,34]],sign:[[45,44],[255,44],[255,156],[45,156]],flag:[[240,150],[60,150],[60,50],[240,50]]};
  const rect=corners[target];
  const dots=roof?[[48,145],[150,40],[252,145]]:[rect[0],rect[3]];
  const base=roof?'<rect x="58" y="146" width="184" height="54" fill="#ffdb8d"/><path d="M12 80L40 52L68 80Z" fill="#ff8979"/>':
    '<polyline points="'+rect.join(' ')+'" stroke="#5133af" stroke-width="5" fill="#ffeabb"/>';
  return {dots,base,step:1,points:dots};
}
function edges({dots,points,step}){
  if(dots.length===2)return [dots];
  return dots.map((dot,i)=>step===1?[dot,dots[(i+1)%dots.length]]:points.concat([points[0]]).slice(i*step,i*step+step+1));
}
export function closeEnough(target,lines){
  const goal=edges(outline(target)).flatMap(e=>e.length===2?sample(e):e);
  const ink=lines.flatMap(sample);
  const covered=(a,b)=>a.filter(p=>b.some(q=>distance(p,q)<15)).length/a.length;
  return ink.length>0&&covered(goal,ink)>.87&&covered(ink,goal)>.82;
}
const stroke=(points,dash=false)=>'<polyline points="'+points.join(' ')+'" stroke="'+(dash?'#75669a" stroke-dasharray="4 6':'#287452')+'" stroke-linecap="round" stroke-width="'+(dash?3:5)+'" fill="none"/>';
export function createShapeDrawing({state,lesson,activity,task,error,report,finishRound}){
  let mode,lines,path,sized;
  function reset(){mode='pen';lines=[];path=[];sized=false;}
  function teachingArt(scene,changed=false){
    const text={roof:changed?'Open the gap':'Close the gap',grow:changed?'Shrink':'Grow',bus:changed?'Hide wheels':'Add wheels'}[scene];
    return panel((scene==='bus'?vehicle('bus',true,changed):house(scene,changed))+
      (text?tools(button('lab-demo',text)):'')+(changed&&scene==='bus'?'The wheels are circles. They roll!':''));
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(t.kind==='find')return panel(hunt(t.picture,done?huntParts[t.picture].findIndex(p=>p[0]===t.shape):null));
    if(t.kind==='picture')return panel(vehicle(t.vehicle,t.part!=='body'||done,t.part==='wheels'&&done)+(done?'':choices(labels)));
    const o=outline(t.target),segments=edges(o);
    const size=!sized&&['wheel','bubble'].includes(t.target);
    const joined=path.slice(1).map((end,i)=>stroke(segments.find((_,j)=>[j,(j+1)%o.dots.length].every(k=>k===end||k===path[i])))).join('');
    const dots=mode==='dots'&&!done?o.dots.map(([x,y],i)=>'<button class="lab-dot" id="dot-'+i+'" aria-label="Dot '+(i+1)+'" data-dot="'+i+'" style="left:'+x/3+'%;top:'+y/2+'%">'+(path.at(-1)===i?'●':'○')+'</button>').join(''):'';
    const art=svg(o.base+(size?'':segments.map(e=>stroke(e,!done)).join('')+joined));
    const canvas=mode==='pen'&&!size?'<canvas width="300" height="200" aria-label="Draw the '+t.shape+'"></canvas>':'';
    const area='<div class="lab-scene">'+art+canvas+dots+'</div>';
    if(done)return panel(area);
    if(size){
      const sizes=t.target==='wheel'?[40,68]:[68,40];
      const reference='<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="77" cy="150" r="56" fill="#c7edff" stroke="#3266ba" stroke-width="3"/></svg>';
      return panel('<div class="lab-scene">'+reference+sizes.map((r,i)=>
        '<button data-radius="'+r+'" aria-label="Choose '+(r===40?'smaller':'bigger')+' circle" style="top:'+i*50+'%"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="'+r+'" fill="#6446cd"/></svg></button>').join('')+'</div>Tap the purple circle that is smaller than the blue one.');
    }
    const guide=mode==='dots'?'Tap the dots in order along the dotted line.':mode==='paper'?'Draw it on paper. Which shape did you draw?':'Draw over the dotted line with your finger or mouse.';
    return panel(area+guide+(mode==='paper'?choices(labels):tools(button('lab-check','Check')+button('lab-clear','Clear')))+
      tools(['pen','dots','paper'].map((m,i)=>m===mode?'':button('lab-'+m,['Draw by hand','Join dots','Use paper'][i])).join('')));
  }
  function afterRender(){
    const canvas=activity.querySelector('.lab-scene canvas');
    if(!canvas)return;
    useWritingPad(canvas,line=>lines.push(line),()=>!state.roundDone);
    const ctx=canvas.getContext('2d');
    for(const [a,b] of lines){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();}
  }
  function hint(){
    const t=task();
    return {triangle:'Look for three straight sides.',square:'Look for four equal sides and four square corners.',circle:'Follow the curve all the way round.',rectangle:'Join the ends with one straight line.'}[t.shape.toLowerCase()]||'Look for two long sides and two short sides.';
  }
  function answer(i){
    const t=task();
    if(t.kind==='find'){
      const [shape,part]=huntParts[t.picture][i];
      return shape===t.shape?finishRound('The '+part+' is a '+shape+'!'):error(hint(),'answer-'+i);
    }
    const name=t.shape==='rectangle'?'Long rectangle':t.shape;
    if(labels[i].toLowerCase()!==name.toLowerCase())return error(hint(),'answer-'+i);
    finishRound(t.kind==='draw'?'Check your paper against the green line.':t.part==='body'?'The long rectangle makes the body.':'The wheels are circles!');
  }
  function handle(b){
    const {action,dot,radius}=b.dataset;
    if(action==='lab-demo'){
      const area=activity.querySelector('.shape-lab');
      const changed=!area.dataset.changed;
      area.outerHTML=teachingArt(lesson().teaching[state.round].scene,changed);
      if(changed)activity.querySelector('.shape-lab').dataset.changed='yes';
      activity.querySelector('[data-action=lab-demo]').focus({preventScroll:true});
      return;
    }
    const t=task(),n=outline(t.target).dots.length;
    if(radius){
      if(radius!=='40')return error('That one is bigger. Choose the smaller circle.','instruction');
      sized=true;return report('Now draw the small circle on the right.','instruction');
    }
    if(dot!==undefined){
      const i=Number(dot),gap=Math.abs(path.at(-1)-i);
      const closing=path.length===n&&i===path[0];
      const adjacent=gap===1||gap===n-1;
      if(path.length>0&&(!adjacent||(path.includes(i)&&!closing)||path.length>edges(outline(t.target)).length))return report('Follow the dotted line to the next dot.','dot-'+dot);
      path.push(i);return report(path.length===edges(outline(t.target)).length+1?'Tap Check.':'Keep going along the line.','dot-'+dot);
    }
    if(action==='lab-check'){
      const ok=mode==='pen'?closeEnough(t.target,lines):path.length===edges(outline(t.target)).length+1;
      return ok?finishRound('You closed the '+t.shape+'!'):error('Cover the whole dotted line. Try “Join dots” for help.','instruction');
    }
    if(action!=='lab-clear')mode=action.slice(4);
    lines=[];path=[];report('','instruction');
  }
  return {reset,teachingArt,board,afterRender,answer,handle,prompt:()=>task().prompt,hint:()=>report(hint(),'hint')};
}
