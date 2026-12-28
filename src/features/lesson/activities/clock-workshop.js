import {dial} from './clock-reading.js';

const panel=html=>'<div class="fm-panel pip-clocks">'+html+'</div>';
const actions=html=>'<div class="fm-actions">'+html+'</div>';
const pick=(n,label,extra='')=>`<button class="quiet" id="answer-${n}" data-answer="${n}" ${extra}>${label}</button>`;
const wrap=n=>(n+11)%12+1;
const between=n=>'Between '+n+' and '+wrap(n+1);
const time=t=>(t.half?'Half past '+wrap(t.hour):wrap(t.hour)+' o’clock')+(t.hour>12?' in the afternoon':'');
const target=t=>({long:t.half?6:12,short:t.hour+(t.half?0.5:0)});
const byTime=(a,b)=>a.hour-b.hour||Number(a.half)-Number(b.half);
const strip=stops=>'<div class="zoo-list">'+stops.map(s=>'<div>'+s.name+' · '+time(s)+'</div>').join('')+'</div>';
const hops=({start,end},count)=>'<div class="hour-jumps">'+start+Array.from({length:end-start},(_,i)=>
  '<span class="'+(i<count?'counted':'')+'">→</span>'+(start+i+1)).join('')+'</div>';
const surface='<svg class="hand-pad" aria-hidden="true" viewBox="0 0 200 200"><line x1="100" y1="100" x2="100" y2="100"/></svg>';

function face({long,short,draw},active=false){
  const description='Long hand '+(long||'missing')+', short hand '+(short%1?between(Math.floor(short)):short||'missing');
  return '<div class="clock-editor '+(draw?'draw-'+draw:'')+'">'+
    dial({},{long,short,description,active,overlay:active?surface:''})+'</div>';
}
function teachingArt(s){
  if(s.stops)return panel(strip(s.stops));
  if(s.start)return panel(hops(s,1)+'<b>1 jump = 1 hour</b>');
  const guess=(n,label)=>`<button class="quiet" data-action="predict" data-choice="${n}">${label}</button>`;
  if(s.match)return panel('<div class="pip-pair">'+s.match.map((clock,i)=>guess(i,dial(clock)+'Clock '+(i+1))).join('')+'</div><b role="status"></b>');
  return panel((s.hour?dial(s):face(s))+(s.label?'<strong>'+s.label+'</strong>':'')+
    (s.predict?actions(s.predict.map((label,i)=>guess(i,label)).join(''))+'<b role="status"></b>':''));
}

// The dial radius is 100. Measure the child's actual stroke before snapping.
export function checkStroke(which,position,x,y){
  const radius=Math.hypot(x,y);
  const angle=Math.atan2(x,-y)*180/Math.PI;
  const miss=Math.abs((angle-position*30+900)%360-180);
  if(radius<20)return 'Draw a line from the dot towards a number.';
  if(which==='long'&&radius<49)return 'Make the blue hand longer. Reach towards the numbers.';
  if(which==='short'&&radius>58)return 'Make the red hand shorter. Stop before the numbers.';
  if(radius>109||miss>(position%1?12:14))return 'Check where the hand points.';
  return '';
}

export function createClockWorkshop({state,task,report,error,finishRound}){
  let hands,which,placed,count;
  function reset(){
    hands={...task().given};
    which=hands.long===target(task()).long?'short':'long';
    placed=[];
    count=0;
  }
  function clue(){
    const t=task();
    if(t.kind==='order'&&t.stops.some(s=>s.hour>12))return 'Noon is 12 o’clock. The afternoon comes after noon.';
    if(t.kind==='order')return 'Find the earliest time left. Half past comes after o’clock in the same hour.';
    if(t.kind==='duration')return 'Count each arrow once. Start with the first arrow.';
    if(t.kind==='read')return t.half?'The long hand points to 6. Which hour has the short hand just passed?':'The long hand points up to 12. Which number does the short hand point to?';
    if(which==='long')return t.half?'At half past, the long hand points down to 6.':'At o’clock, the long hand points up to 12.';
    return t.half?'Aim halfway between '+t.hour+' and '+wrap(t.hour+1)+'.':'Point the short hand at the hour.';
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(t.kind==='set'){
      if(done)return panel(face(hands)+'<strong>'+time(t)+'</strong>');
      const short=which==='short';
      const controls=['long','short'].map(name=>{
        const locked=hands[name]===target(t)[name];
        return `<button id="select-${name}" class="quiet" data-action="select-hand" data-hand="${name}" aria-pressed="${name===which}" ${locked?'disabled':''}>${locked?'✓ ':''}${name==='long'?'Long blue':'Short red'}</button>`;
      }).join('');
      const middle=short&&t.half;
      const help=middle?'Or choose a gap below.':'Or tap a number on the clock.';
      const gaps=middle?actions([wrap(t.hour-1),t.hour,wrap(t.hour+1)].sort((a,b)=>a-b).map(n=>pick(n+0.5,between(n))).join('')):'';
      return panel(actions(controls)+'<b>Draw the '+which+' hand from the dot. '+help+'</b>'+face(hands,true)+gaps);
    }
    if(t.kind==='read'){
      const opts=[t,{...t,half:!t.half},{...t,hour:wrap(t.hour+1)}];
      const offset=t.hour%3;
      return panel(dial(t)+(done?'<strong>'+time(t)+'</strong>':actions(opts.map((_,i)=>{
        const id=(i+offset)%3;
        return pick(id,time(opts[id]));
      }).join(''))));
    }
    if(t.kind==='duration'){
      return panel(hops(t,count)+(done?'':actions(pick(0,'Count a jump'))+
        '<b>'+count+' '+(count===1?'jump':'jumps')+'</b>'+actions([1,2,3].map(n=>pick(n,n===1?'1 hour':n+' hours')).join(''))));
    }
    return panel(strip(placed)+(done?'':'<b class="zoo-slot" data-basket="stop">Tap or drag '+(placed.length?'the next':'the first')+' stop here.</b>'+
      actions(t.stops.map((s,i)=>placed.includes(s)?'':pick(i,s.name+' · '+time(s),'data-drag-icon="🎟️"')).join(''))));
  }
  function place(n){
    const t=task();
    if(n!==target(t)[which])return error(clue(),'instruction');
    hands[which]=n;
    which=which==='long'?'short':'long';
    if(hands[which]===target(t)[which])return finishRound('Both hands are right! '+time(t)+'.');
    report('Keep that hand there. Now add the '+which+' hand.','instruction');
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(t.kind==='set')return place(n);
    if(t.kind==='read')return n===0?finishRound('Yes! '+time(t)+'.'):error(clue(),'answer-'+n);
    if(t.kind==='duration'){
      const hours=t.end-t.start;
      if(!n){
        count=count===hours?1:count+1;
        return report('','answer-0');
      }
      if(n!==hours)return error(clue(),'answer-'+n);
      count=hours;
      return finishRound(hours===1?'One jump takes 1 hour.':'Two jumps take 2 hours.');
    }
    const stop=t.stops[n];
    if(placed.includes(stop))return;
    if(stop!==[...t.stops].sort(byTime)[placed.length])return error(clue(),'answer-'+n);
    placed.push(stop);
    if(placed.length===t.stops.length)return finishRound('Everything is in time order!');
    report('What comes next?','instruction');
  }
  function afterRender(){
    const pad=document.querySelector('.hand-pad');
    if(!pad)return;
    const line=pad.querySelector('line');
    const point=e=>{
      const r=pad.getBoundingClientRect();
      return [(e.clientX-r.left)*200/r.width-100,(e.clientY-r.top)*200/r.height-100];
    };
    pad.onpointerdown=e=>{
      if(!e.isPrimary)return;
      const [x,y]=point(e);
      const old=hands[which];
      const angle=old*Math.PI/6,length=which==='long'?60:40;
      if(Math.hypot(x,y)>24&&(!old||Math.hypot(x-length*Math.sin(angle),y+length*Math.cos(angle))>23)){
        return report('Start at the dot in the middle.','instruction');
      }
      pad.setPointerCapture(e.pointerId);
      line.style.stroke=which==='long'?'#1262b5':'#cf3c40';
    };
    pad.onpointermove=e=>{
      if(!pad.hasPointerCapture(e.pointerId))return;
      const [x,y]=point(e);
      line.setAttribute('x2',100+x);
      line.setAttribute('y2',100+y);
    };
    pad.onpointercancel=()=>report('Start again at the dot.','instruction');
    pad.onpointerup=e=>{
      if(!pad.hasPointerCapture(e.pointerId))return;
      const n=target(task())[which];
      const issue=checkStroke(which,n,...point(e));
      if(issue)return error(issue+' '+clue(),'instruction');
      place(n);
    };
  }
  function handle(button){
    if(button.dataset.action==='predict'){
      const match=button.closest('.pip-pair');
      const yes=Number(button.dataset.choice)===(match?1:0);
      button.closest('.pip-clocks').querySelector('[role=status]').textContent=(yes?'Yes! ':'Look again. ')+
        (match?'On clock 2 the long hand points to 6. The short hand is between 7 and 8.':'We eat breakfast before we leave home.');
    }
    if(button.dataset.action==='select-hand'&&!state.roundDone){
      which=button.dataset.hand;
      report('','select-'+which);
    }
  }
  function drop(source,basket){
    if(basket==='stop'&&task().kind==='order')answer(Number(source.answer));
  }
  return {reset,board,prompt:()=>task().prompt,teachingArt,afterRender,answer,drop,handle,hint:()=>report(clue(),'hint')};
}
