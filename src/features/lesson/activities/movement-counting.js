import {directions,directionIndex} from './route-boards.js';
import {panel,tools,choices} from './shape-art.js';
import {map,trace,advance,button,dial,caption,footprints,arrows} from './movement-art.js';

const side=t=>t.dir===1?'right':'left';
const distance=t=>t.forward-t.back;
const squares=n=>n+(n===1?' square':' squares');
const numbers=max=>choices(Array.from({length:max+1},(_,i)=>i));
const hints={
  total:'Count every footprint. Count the moves back too.',
  gap:'Start at the flag. Count each square up to the van. Leave out the flag square.',
  remaining:'Count the blue parts. Each one needs a quarter turn.',
  steps:'Look at the dot in the middle. Did it move to a new spot?',
};

// A fresh question can replay just the part the child missed.
export function createMovementCounting({state,report,error,finishRound,narration}){
  const missed=new Map();
  let t,parts,part,marks,sweep,errors;
  function reset(round){
    t=round;
    sweep=0;
    const key=t.skill||'whole';
    if(!state.alternate)missed.set(key,new Set());
    errors=missed.get(key)||new Set();
    parts=t.steps?['predict','drive','total','gap']:['turn','remaining','finish','steps'];
    if(state.alternate&&errors.size)parts=parts.filter(p=>errors.has(p));
    startPart();
  }
  function startPart(){
    part=parts.shift();
    marks=t.steps?(['predict','drive'].includes(part)?0:t.steps.length):
      part==='turn'?0:part==='remaining'||part==='finish'?t.pause:4;
  }
  function next(text){
    if(!parts.length){
      if(part==='predict')marks=1;
      return finishRound(text);
    }
    const before=marks;
    startPart();
    if(before!==marks)sweep=0;
    report(text,'instruction');
  }
  function prompt(){
    switch(part){
      case 'predict':return 'Which square is just in front of the van? Tap a + to show where it will go next.';
      case 'drive':return marks<t.forward?'Move forwards '+squares(t.forward-marks)+'. Tap Forward once for each square.':
        'Go back '+squares(t.steps.length-marks)+'. Tap Back once for each square.';
      case 'total':return 'How many moves did the van make altogether?';
      case 'gap':return 'How many squares away from the flag is the van now?';
      case 'turn':return 'Turn '+side(t)+(t.pause===1?' a quarter turn.':' a half turn.')+' Each tap turns the arrow one quarter.';
      case 'remaining':return 'How many more quarter turns make a whole turn?';
      case 'finish':return 'Keep turning '+side(t)+' until you finish the whole turn. Then tap Check.';
      case 'steps':return 'The arrow made a whole turn. How many walking steps did it take?';
    }
  }
  function clue(){
    if(hints[part])return hints[part];
    if(!t.steps)return 'Tap '+side(t)+' once for each part you need to colour.';
    return 'The arrow points '+directions[t.facing]+'. Forward goes that way. Back goes the other way.';
  }
  function retry(focus,message=clue()){
    errors.add(part);
    error(message,focus);
  }
  function answer(i){
    narration?.stop();
    const value={predict:advance(t.start,t.facing,t.width),total:t.steps?.length,gap:distance(t),remaining:4-t.pause,steps:0}[part];
    if(i!==value)return retry('answer-'+i);
    const feedback={
      predict:'Yes! That square is in front of the van.',
      total:t.forward+' + '+t.back+' = '+value+' moves. Every move counts!',
      gap:t.forward+' − '+t.back+' = '+squares(value)+'. Each move back undoes one move forwards.',
      remaining:t.pause+' + '+value+' = 4 quarters.',
      steps:'Zero steps! The arrow turned on the same spot.',
    };
    next(feedback[part]);
  }
  function handle(key){
    narration?.stop();
    if(part==='drive'){
      if((key==='forward'?1:-1)!==t.steps[marks])return retry('motion-'+key);
      if(++marks===t.steps.length)return next('The van still faces '+directions[t.facing]+'.');
      return report('','instruction');
    }
    if(key==='check'){
      if(marks!==4)return retry('instruction','There is still some blue. '+clue());
      return next('Four quarters make a whole turn.');
    }
    if(key==='undo'){
      const limit=part==='finish'?t.pause:0;
      if(marks>limit){marks--;sweep=-t.dir;}
      return report('','instruction');
    }
    if(marks===4)return report('All four parts are yellow. Tap Check.','motion-check');
    if(key!==side(t))return retry('instruction','Try the other way. '+clue());
    marks++;
    sweep=t.dir;
    if(part==='turn'&&marks===t.pause)return next(marks===1?'One quarter is yellow.':'Two quarters make a half.');
    report('','motion-'+key);
  }
  function board(){
    const done=state.roundDone;
    if(t.steps){
      const steps=t.steps.slice(0,marks);
      const path=trace(t,steps.map(d=>directionIndex(t.facing+(d===1?0:2))));
      const controls=part==='drive'?tools(button('forward','Forward')+button('back','Back')):
        part==='predict'?'':numbers(t.steps.length+1);
      const summary=part==='predict'?'One move forwards.':t.steps.length+' moves · '+squares(distance(t))+' from the flag';
      return panel(map(t,path,!done&&part==='predict')+footprints(steps,done&&part==='gap')+
        (done?caption(summary):controls));
    }
    const picture=dial(t.from,marks*t.dir,false,sweep);
    sweep=0;
    const controls=part==='remaining'||part==='steps'?numbers(4):tools(
      button('left','↶ Left')+button('right','↷ Right')+button('undo','Undo')+(part==='finish'?button('check','Check'):''));
    const start='Start '+arrows[t.from]+' · Now '+arrows[directionIndex(t.from+marks*t.dir)];
    if(marks===4&&(done||part==='steps')){
      return panel('<div class="turn-pair"><div>No turn'+dial(t.from,0)+'</div><div>Whole turn'+picture+'</div></div>'+
        caption('Both arrows point the same way. Only one went all the way round.')+(done?caption('4 quarter turns · 0 walking steps'):controls));
    }
    return panel(picture+caption(start)+(done?'':controls));
  }
  return {reset,prompt,clue,answer,handle,board};
}
