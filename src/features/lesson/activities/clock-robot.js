import {pairs,createComparison} from './path-comparison.js';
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
function pair(start,a,b,sweep=0){
  return '<div class="clock-pair">'+clock(start,a,'',sweep>0?1:0)+clock(start,-b,'',sweep<0?-1:0)+'</div>'+
    '<div class="turn-labels"><b>↷ Clockwise</b><b>↶ Anticlockwise</b></div>';
}
export function quarterCounts(t){
  return [directionIndex(t.end-t.start),directionIndex(t.start-t.end)];
}
function comparison(t){
  const [a,b]=quarterCounts(t);
  const items=[{id:'way',prompt:t.prompt,options:['↷ Clockwise','↶ Anticlockwise','Both are equal'],correct:a===b?2:a<b?0:1,
    hint:'Count the yellow parts on each clock. Which clock has fewer? If the counts match, choose Both are equal.',
    feedback:a===b?'Each way takes two quarters. Both are half turns.':'One way takes just one quarter. The other takes three.'}];
  if(a!==b)items.push({id:'extra',prompt:'How many fewer quarter turns does the short way take?',options:[0,1,2,3,4],correct:Math.abs(a-b),
    hint:'Match one part on each clock. Count the extra parts on the longer turn.',feedback:'You saved two quarter turns!',result:'3 − 1 = 2 quarter turns'});
  return items;
}
function demo(scene,i=0){
  const both=scene==='compare'||scene==='equal';
  const first=scene==='equal'?2:3;
  const a=Math.min(first,i),b=Math.max(0,Math.min(4,i)-first);
  const n=both&&b?-b:scene==='reverse'?-i:i;
  const end=i===(both?5:4);
  const art=both?pair(0,a,b,i>4?0:Math.sign(n))+pairs(a,b,end?Math.min(a,b):0):clock(0,n,'',Math.sign(n));
  let text=i?tally(n)+' Now the arrow points to '+clockNumbers[stop(0,n)]+'.':'Start at 12.';
  if(both&&i===first)text='Now start at 12 on the other clock. Go anticlockwise.';
  if(both&&i===4)text='Both point to '+clockNumbers[first]+'. Match the yellow parts. Are any left over?';
  if(end&&both)text=first===2?'Two quarters each. Both ways take a half turn.':'3 − 1 = 2. Clockwise takes two more quarter turns.';
  const label=end?'Show again':both&&i===4?'Match the parts':scene==='reverse'||both&&i>=first?'↶ Anticlockwise':'↷ Clockwise';
  return panel(art+caption(text)+tools(control(end?0:i+1,label)));
}
export function createClockRobot(context){
  const {activity,state,lesson,task,report,error,finishRound}=context;
  const compare=createComparison(context);
  const comparing=()=>task().kind==='compare';
  const missedTurns=new Map();
  let picked,steps,sweep,misses;
  function reset(){picked=false;steps=[];sweep=0;
    if(comparing()){
      const t=task();
      compare.reset(quarterCounts(t)[0]===2?'equal':'unequal',comparison(t));
    }else{
      const key=task().steps;
      if(!state.alternate)missedTurns.set(key,new Set());
      misses=missedTurns.get(key)||new Set();
      picked=state.alternate&&misses.has('make')&&!misses.has('predict');
    }
  }
  function prompt(){
    if(comparing())return compare.prompt();
    if(!picked)return task().prompt;
    if(state.alternate&&!steps.length)return 'Start at '+clockNumbers[task().start]+'. Make '+task().goal+'. Tap a turn button or drag the arrow. Then tap Check.';
    return 'Show '+task().goal+'. Tap a turn button or drag the arrow to the next number. Then tap Check.';
  }
  function board(){
    const t=task(),n=steps.length*(steps[0]||0);
    if(comparing()){
      const [a,b]=quarterCounts(t);
      const match=state.roundDone||compare.id()==='extra';
      return compare.board(pair(t.start,a,b)+pairs(a,b,match?Math.min(a,b):0));
    }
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
    if(comparing())return compare.answer(i);
    if(i!==stop(task().start,task().steps)){
      misses.add('predict');
      return error(clue(),'answer-'+i);
    }
    if(state.alternate&&misses.has('predict')&&!misses.has('make')){
      picked=true;
      steps=Array(Math.abs(task().steps)).fill(Math.sign(task().steps));
      return finishRound('Yes! The robot stops at '+clockNumbers[i]+'.');
    }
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
      misses.add('make');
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
  return {reset,teachingArt:demo,board,prompt,answer,handle,drop,hint:()=>comparing()?compare.hint():report(clue(),'hint')};
}
