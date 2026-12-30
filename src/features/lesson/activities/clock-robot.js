import {clockNumbers,sizes,way} from '../../../curriculum/grade-1-maths/treasure.js';
import {panel,tools} from './shape-art.js';
import {directionIndex} from './route-boards.js';
import {caption} from './movement-art.js';

const control=(key,label)=>`<button class="quiet" id="clock-${key}" data-clock="${key}">${label}</button>`;
export const stop=(start,steps)=>directionIndex(start+steps);
export function correctSweep(t,steps){
  return steps.length===Math.abs(t.steps)&&steps.every(d=>d===Math.sign(t.steps));
}
function clock(start,n,mode='',sweep=0){
  const pos=stop(start,n);
  const angle=(start+n)*90;
  const sectors=clockNumbers.map((_,i)=>{
    const a=90*(start+(n<0?-1-i:i));
    return `<path transform="rotate(${a})" d="M0 0V-85A85 85 0 0 1 85 0Z" fill="${i<Math.abs(n)?'#ffc65c':'#dceefa'}" stroke="white" stroke-width="3"/>`;
  }).join('');
  const labels=clockNumbers.map((v,i)=>{
    if(mode==='pick')return `<button class="clock-num" id="answer-${i}" data-answer="${i}">${v}</button>`;
    return `<span class="clock-num" data-basket="${i}">${v}</span>`;
  }).join('');
  const drag=mode==='drag'?`<span class="clock-grip" style="--angle:${angle}deg" data-drag-icon="➤" aria-hidden="true"></span>`:'';
  return `<div class="robot-clock"><svg viewBox="-130 -130 260 260" role="img" aria-label="Robot pointing at ${clockNumbers[pos]}">
    ${sectors}<circle r="85" fill="none" stroke="#674ebc" stroke-width="2"/>
    <g transform="rotate(${angle})">${sweep?`<animateTransform attributeName="transform" type="rotate" from="${angle-sweep*90}" to="${angle}" dur=".32s"/>`:''}
    <path d="M-7 0V-58H-19L0 -86L19 -58H7V0Z" fill="#5737ce"/>
    <text y="13" text-anchor="middle" font-size="37">🤖</text></g></svg>${labels}${drag}</div>`;
}
const tally=n=>n?'You made '+sizes[Math.abs(n)-1]+' turn '+way(n)+'.':'';
function demo(scene,i=0){
  const compare=scene==='compare';
  const backwards=scene==='reverse'||scene==='new';
  const start=scene==='new'?1:0;
  const n=backwards?-i:i;
  const end=i===(scene==='new'?2:4);
  const art=compare?'<div class="clock-pair">'+clock(0,Math.min(i,3),'',i>0&&i<=3?1:0)+clock(0,i===4?-1:0,'',i===4?-1:0)+'</div>':clock(start,n,'',Math.sign(n));
  const text=compare&&end?'Both point to 9. One went through three parts. The other went through just one.':
    i?tally(n)+' Now the arrow points to '+clockNumbers[stop(start,n)]+'.':'Start at '+clockNumbers[start]+'.';
  const label=end?'Show again':backwards||compare&&i===3?'↶ Anticlockwise':'↷ Clockwise';
  return panel(art+caption(text)+tools(control(end?0:i+1,label)));
}
export function createClockRobot({activity,state,lesson,task,report,error,finishRound}){
  let picked,steps,sweep;
  function reset(){picked=false;steps=[];sweep=0;}
  function prompt(){
    if(!picked)return task().prompt;
    return 'Show '+task().goal+'. Tap a turn button or drag the arrow to the next number. Then tap Check.';
  }
  function board(){
    const t=task(),n=steps.length*(steps[0]||0);
    const art=clock(t.start,n,!picked?'pick':state.roundDone?'':'drag',sweep);
    sweep=0;
    if(!picked)return panel(art);
    return panel(art+caption(n?tally(n):'Each turn button moves the arrow one quarter.')+
      (state.roundDone?'':tools(control('cw','↷ Clockwise')+control('ccw','↶ Anticlockwise'))+tools(control('undo','Undo')+control('check','Check'))));
  }
  function clue(){
    const {start,steps:n}=task();
    return 'Start at '+clockNumbers[start]+'. Go towards '+clockNumbers[stop(start,Math.sign(n))]+'. Count '+Math.abs(n)+(Math.abs(n)===1?' part.':' parts.');
  }
  function answer(i){
    if(i!==stop(task().start,task().steps))return error(clue(),'answer-'+i);
    picked=true;report('Yes! Now make the turn.','instruction');
  }
  function move(d){
    if(state.roundDone||!picked)return;
    if(steps.length===4||steps.length&&d!==steps[0])return report('Tap Undo to go back one part.','clock-undo');
    steps.push(d);sweep=d;report('','clock-'+(d===1?'cw':'ccw'));
  }
  function handle(b){
    const key=b.dataset.clock;
    if(key===undefined)return;
    if(state.stage==='intro'){
      activity.querySelector('.shape-lab').outerHTML=demo(lesson().teaching[state.round].scene,Number(key));
      return activity.querySelector('[data-clock]').focus({preventScroll:true});
    }
    if(key==='undo'){sweep=-(steps.pop()||0);return report('','clock-undo');}
    if(key==='check'){
      if(correctSweep(task(),steps))return finishRound('You turned the right way and stopped at '+clockNumbers[stop(task().start,task().steps)]+'!');
      if(steps.length&&steps[0]!==Math.sign(task().steps)){
        steps=[];return error('Try the other way. '+clue(),'instruction');
      }
      return error((steps.length>Math.abs(task().steps)?'Tap Undo to go back one part. ':'')+clue(),'instruction');
    }
    move(key==='cw'?1:-1);
  }
  function drop(_,target){
    const delta=directionIndex(Number(target)-task().start-steps.length*(steps[0]||0));
    if(delta===1||delta===3)return move(delta===1?1:-1);
    report('Drag to the next number, one part at a time.','instruction');
  }
  return {reset,teachingArt:demo,board,prompt,answer,handle,drop,hint:()=>report(clue(),'hint')};
}
