import {createMovementCounting} from './movement-counting.js';
import {directions,directionIndex} from './route-boards.js';
import {panel,tools,choices} from './shape-art.js';
import {map,trace,model,button,dial,spots,caption,cards,arrows} from './movement-art.js';

export function turnMatches(t,steps){
  return steps.length===t.count && steps.every(d=>d===t.dir);
}
const isPlan=t=>['plan','return'].includes(t.kind);
const counting=t=>t.kind==='drive'||t.pause;
export function createToyDelivery(context){
  const {activity,lesson,task,state,report,error,finishRound}=context;
  const counts=createMovementCounting(context);
  let moves=[],playback=null,sweep=0;
  function reset(){moves=[];playback=null;sweep=0;
    if(counting(task()))counts.reset(task());
  }
  function prompt(){
    const t=task();
    if(counting(t))return counts.prompt();
    if(t.prompt)return t.prompt;
    if(t.kind==='follow')return 'Take the parcel to the house. Follow the arrows in order. Move one square '+directions[t.moves[moves.length]]+'.';
    return (t.kind==='return'?'Show the way back to the flag.':'Show Ada how to reach the house.')+' Go around the puddle. Tap or drag arrows into the box. Then tap Play.';
  }
  function clue(){
    const t=task();
    if(counting(t))return counts.clue();
    switch(t.kind){
      case 'compare':return 'Look at the blue spots. Did the arrow change spots?';
      case 'predict':return 'Imagine facing the same way as the arrow. Look one picture to your '+(t.dir>0?'right.':'left.');
      case 'spin':return 'Each tap colours one part. Count '+t.count+(t.count===1?' part':' parts')+' to the '+(t.dir>0?'right.':'left.');
      case 'follow':return 'Match the yellow arrow. Move '+directions[t.moves[moves.length]]+' one square.';
      default:return 'Start at the parcel. Each arrow moves it one square. Go past the puddle on a dry square.';
    }
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(counting(t))return counts.board();
    if(t.kind==='compare')return panel('Before'+spots(t.from,false)+'After'+spots(t.to,t.change)+(done?'':choices(['Move','Turn'])));
    if(t.kind==='predict')return panel(dial(t.from,done?t.dir:0,!done));
    if(t.kind==='spin'){
      const n=moves.length;
      const picture=dial(t.from,n*(moves[0]||0),false,sweep);
      sweep=0;
      return panel(picture+caption(n+(n===1?' part':' parts')+' of 4 coloured')+(done?'':tools(
        button('left','↶ Left')+button('right','↷ Right')+button('undo','Undo')+button('check','Check'))));
    }
    const plan=isPlan(t);
    const path=trace(t,moves);
    const row=plan?'<div class="route-cards" data-basket="route">'+(cards(moves)||'Your arrows')+'</div>':
      '<div class="route-cards">'+cards(t.moves,moves.length)+'</div>';
    const controls=arrows.map((a,i)=>button(i,a,`aria-label="${directions[i]}"`+(plan?` data-drag-icon="${a}" data-move="${i}"`:''))).join('');
    return panel(map(t,plan&&!done?[t.start]:path)+row+(done?'':tools(controls)+(plan?tools(button('undo','Undo')+button('play','Play')):'')));
  }
  function answer(i){
    const t=task();
    if(counting(t))return counts.answer(i);
    if(t.kind==='compare'){
      if(i!==(t.change?0:1))return error(clue(),'answer-'+i);
      return finishRound(t.change?'It moved to a new spot.':'It turned on the same spot.');
    }
    if(i!==directionIndex(t.from+t.dir))return error(clue(),'answer-'+i);
    finishRound('One quarter turn points to that picture!');
  }
  function add(d){
    const t=task();
    if(isPlan(t)){
      moves.push(d);
      return report('','motion-'+d);
    }
    if(d!==t.moves[moves.length])return error(clue(),'motion-'+d);
    moves.push(d);
    if(moves.length===t.moves.length)return finishRound('The parcel reached the house!');
    report('','instruction');
  }
  function handle(b){
    const key=b.dataset.motion;
    if(key==='demo'){
      activity.querySelector('.shape-lab').outerHTML=model(lesson().teaching[state.round].scene,Number(b.dataset.next));
      activity.querySelector('#motion-demo').focus({preventScroll:true});
      return;
    }
    if(state.roundDone||!key)return;
    const t=task();
    if(counting(t))return counts.handle(key);
    if(key==='undo'){sweep=-(moves.pop()||0);return report('','motion-undo');}
    if(key==='play'){
      if(!moves.length)return report('Add an arrow first.','motion-0');
      const path=trace(t,moves);
      playback=path;
      if(path.length<=moves.length){
        moves.length=path.length-1;
        return error('That way is blocked. Try a different arrow.','motion-0');
      }
      if(path.at(-1)!==t.end)return error('You have not reached the '+(t.kind==='return'?'flag':'house')+'. Add an arrow or tap Undo.','motion-play');
      return finishRound(t.kind==='return'?'You found the way back!':'Ada can follow your arrows!');
    }
    if(t.kind==='spin'){
      if(key==='check'){
        if(!turnMatches(t,moves)){
          const wrong=moves[0]&&moves[0]!==t.dir;
          if(wrong)moves=[];
          return error((wrong?'Try the other way. ':moves.length>t.count?'Tap Undo to go back one part. ':'')+clue(),'instruction');
        }
        return finishRound(['','One part makes a quarter turn.','Two quarters make a half turn.','','Four quarters bring you back to the start!'][t.count]);
      }
      const d=key==='right'?1:-1;
      if(moves.length===4||moves.length&&moves[0]!==d)return report('Tap Undo to go back one part.','motion-undo');
      sweep=d;
      moves.push(d);
      return report('','motion-'+key);
    }
    add(Number(key));
  }
  function afterRender(){
    if(!playback)return;
    const path=playback;
    playback=null;
    const piece=activity.querySelector('.van-piece');
    if(!piece||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const cells=piece.closest('.van-grid').children;
    const base=piece.parentElement;
    piece.animate(path.map(i=>({transform:`translate(${cells[i].offsetLeft-base.offsetLeft}px,${cells[i].offsetTop-base.offsetTop}px)`})),
      {duration:Math.min(4500,path.length*380),fill:'forwards'});
  }
  return {reset,teachingArt:model,board,prompt,answer,handle,afterRender,hint:()=>report(clue(),'hint'),
    drop:(source,target)=>{if(target==='route'&&!state.roundDone)add(Number(source.move));}};
}
