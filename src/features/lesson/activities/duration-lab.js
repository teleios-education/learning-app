import { panel,actions,pick } from './time-lab.js';

const units=['seconds','minutes','hours'];
const quantity=(n,unit)=>n+' '+(n===1?unit.slice(0,-1):unit);
const names=['Ada','Bayo'];
const watch=(n,unit,live=false)=>'<div class="lab-watch" '+(live?'id="watch-live"':'')+'>'+quantity(n,unit)+'</div>';
function strip({job,start,end}){
  let html='<b>'+start+'</b>';
  for(let n=start+1;n<=end;n++)html+='<span>⟶</span><b>'+n+'</b>';
  return '<strong>'+job+'</strong><div class="hour-strip">'+html+'</div><small>Each arrow is one hour.</small>';
}
function records(t){
  return '<div class="lab-race">'+[t.a,t.b].map((value,i)=>{
    const info=t.kind==='start'?'Starts at '+value[0]+'<br>Takes '+value[1]+' minutes':
      quantity(value,t.unit)+'<div class="lab-bar" style="width:'+100*value/Math.max(t.a,t.b)+'%"></div>';
    return '<div><strong>'+names[i]+'</strong>'+info+'</div>';
  }).join('')+'</div>';
}
function teachingArt(t){
  if(t.kind==='units')return panel('<strong>👏 Clap · Seconds</strong><strong>🎨 Drawing · Minutes</strong><strong>🚆 Long ride · Hours</strong>');
  if(t.kind==='watch')return panel('<strong>🧱 Stack blocks</strong>'+watch(t.amount,'seconds'));
  return panel(t.kind==='hours'?strip(t):records(t));
}
export function correctDuration(t){
  if(t.kind==='unit')return t.right;
  if(t.kind==='hours')return t.end-t.start;
  if(t.kind==='timer')return t.amount;
  const index=t.question==='quicker'?1:0;
  const [a,b]=t.kind==='start'?[t.a[index],t.b[index]]:[t.a,t.b];
  return Number(['quicker','earlier'].includes(t.question)?a>b:a<b);
}

export function createDurationLab({task,state,report,error,finishRound}){
  let phase,start,realTimes,guess;
  const elapsed=()=>Math.floor((performance.now()-start)/1000);
  function reset(){
    const t=task();
    phase=t.kind==='timer'?'ready':t.kind==='compare'&&state.stage==='guided'?'predict':'solve';
    realTimes=[];
    guess=null;
    start=null;
  }
  function prompt(){
    const t=task();
    if(phase==='ready')return 'Tap Start to see how long this job takes on the practice timer.';
    if(phase==='running')return 'Watch the practice timer. It runs faster than real time.';
    if(phase==='predict')return 'Who do you think will take longer? Tap a name to guess.';
    if(t.kind==='unit')return 'Which unit would you use to time this activity?';
    if(t.kind==='timer')return 'Record the time. Choose the number and unit shown on the timer.';
    if(t.kind==='hours')return 'From '+t.start+' o’clock to '+t.end+' o’clock, how many hours pass?';
    if(t.kind==='start'&&t.question!=='quicker')return 'Who starts '+t.question+'?';
    return t.question==='quicker'?'Who is quicker?':'Who is slower?';
  }
  function spokenPrompt(){
    const t=task();
    if(phase==='predict')return (t.unit==='seconds'?'Ada stacks blocks. Bayo packs toys. ':'Ada draws a cat. Bayo draws an elephant. ')+prompt();
    return (t.job?t.job.replace(/^\S+ /,'')+'. ':'')+prompt();
  }
  function stopwatch(){
    const saved=realTimes.map((n,i)=>'<div>Job '+(i+1)+' · '+quantity(n,'seconds')+'</div>').join('');
    const button=start!==null?'Stop':realTimes.length===2?'Try again':'Start job '+(realTimes.length+1);
    const result=realTimes.length!==2?'':realTimes[0]===realTimes[1]?'Both took the same time.':'Job '+(realTimes[0]<realTimes[1]?1:2)+' was quicker.';
    return '<details class="real-watch" '+(start!==null||realTimes.length?'open':'')+'><summary>Time two real jobs</summary><p>Time a clap. Then time five claps. Tap Stop after each job.</p>'+saved+
      (start===null?'':'<b id="real-reading">'+quantity(elapsed(),'seconds')+'</b>')+
      '<div>'+result+'</div><button id="real-timer" class="quiet" data-action="real-timer">'+button+'</button></details>';
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(phase==='predict')return panel((t.unit==='seconds'?'<strong>🧱 Ada stacks blocks.<br>🧸 Bayo packs toys.</strong>':'<strong>🐈 Ada draws a cat.<br>🐘 Bayo draws an elephant.</strong>')+actions(names.map((s,i)=>pick(i,s)).join('')));
    let art,options;
    if(t.kind==='timer'){
      art='<strong>'+t.job+'</strong>'+watch(phase==='solve'?t.amount:0,t.unit,phase==='running');
      if(phase==='ready')return panel(art+'<button class="primary" data-action="start-practice">Start</button>'+(state.stage==='guided'?stopwatch():''));
      if(phase==='running')return panel(art);
      const other=t.unit==='seconds'?'minutes':'seconds';
      options=[[t.amount,quantity(t.amount,t.unit)],[t.amount+1,quantity(t.amount+1,t.unit)],[0,quantity(t.amount,other)]];
      const offset=(t.amount+(state.alternate?1:0))%3;
      options=options.slice(offset).concat(options.slice(0,offset));
    }else if(t.kind==='hours'){
      art=strip(t);
      options=[1,2,3].map(n=>[n,quantity(n,'hours')]);
    }else if(t.kind==='unit'){
      art='<strong>'+t.job+'</strong>';
      options=units.map((s,i)=>[i,s]);
    }else{
      art=records(t);
      options=names.map((s,i)=>[i,s]);
    }
    return panel(art+(done?'':actions(options.map(([i,s])=>pick(i,s)).join(''))));
  }
  function clue(){
    const t=task();
    if(phase==='predict')return 'It is fine to guess. We will check the times.';
    if(t.kind==='hours')return 'Count each arrow once. Start counting after the first number.';
    if(t.kind==='timer')return 'Look at the number and the word beside it.';
    if(t.kind==='unit')return 'A clap takes seconds. A snack takes minutes. A long journey takes hours.';
    if(t.kind==='start'&&t.question!=='quicker')return 'Look at the start times. The smaller number comes first this morning.';
    return t.question==='quicker'?'Compare how long each job takes. Find the shorter time.':'Look for the longer time.';
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(phase==='predict'){
      guess=n;
      phase='solve';
      return report('Let’s compare the times.','instruction');
    }
    if(phase!=='solve')return;
    if(n!==correctDuration(t))return error(clue(),'answer-'+n);
    if(t.kind==='hours')return finishRound('You counted '+quantity(n,'hours')+'!');
    if(t.kind==='timer')return finishRound('You recorded '+quantity(n,t.unit)+'.');
    if(t.kind==='unit')return finishRound('Yes! Use '+units[n]+'.');
    if(t.kind==='start'&&t.question!=='quicker')return finishRound(names[n]+' starts '+t.question+' at '+[t.a,t.b][n][0]+' o’clock.');
    const longer=t.kind==='compare'&&t.b>t.a?1:0;
    const feedback=guess===null?'':guess===longer?'Your guess matched! ':'You checked your guess. ';
    return finishRound(feedback+names[n]+' took '+(t.question==='quicker'?'less':'more')+' time.');
  }
  function handle(button){
    if(phase!=='ready'||state.roundDone)return;
    if(button.dataset.action==='real-timer'){
      if(start!==null){realTimes.push(elapsed());start=null;}
      else if(realTimes.length===2)realTimes=[];
      else start=performance.now();
      return report('','real-timer');
    }
    if(button.dataset.action==='start-practice'){
      start=null;
      phase='running';
      report('','instruction');
    }
  }
  function afterRender(){
    const clock=document.getElementById('watch-live');
    const real=document.getElementById('real-reading');
    if(!clock&&!real)return;
    const began=performance.now();
    const update=()=>{
      if(real?.isConnected&&start!==null)real.textContent=quantity(elapsed(),'seconds');
      else if(clock?.isConnected&&phase==='running'){
        const {amount,unit}=task();
        const value=Math.floor((performance.now()-began)/240);
        if(value>=amount){
          phase='solve';
          return report('The practice timer stopped.','instruction');
        }
        clock.textContent=quantity(value,unit);
      }else return;
      setTimeout(update,80);
    };
    update();
  }
  return {reset,prompt,spokenPrompt,board,answer,handle,teachingArt,afterRender,
    canHint:()=>phase!=='running'&&phase!=='ready',hint:()=>report(clue(),'hint')};
}
