const numbers=Array.from({length:12},(_,i)=>i+1);
const wrap=n=>(n+11)%12+1;
const time=(hour,half)=>half?'Half past '+hour:hour+' o’clock';
const panel=html=>'<div class="fm-panel pip-clocks">'+html+'</div>';
const actions=content=>'<div class="fm-actions">'+content+'</div>';
const pick=(n,label,attrs='')=>`<button class="quiet" id="answer-${n}" data-answer="${n}" ${attrs}>${label}</button>`;
const replay='<button class="quiet" data-action="clock-replay">Watch again</button>';
const digital=(h,half)=>'<details><summary>See the digital time</summary><strong>'+h+(half?':30':':00')+'</strong></details>';

function hand(type,angle,turn,interactive){
  const tag=interactive?'button':'span';
  const id=type==='hour'?1:2;
  const attrs=interactive?'data-answer="'+id+'" id="answer-'+id+'" aria-label="'+(id===1?'Short red hand':'Long blue hand')+'"':'aria-hidden="true"';
  return `<${tag} ${attrs} class="pip-hand pip-${type}" style="--angle:${angle}deg;--sweep:${turn}deg"></${tag}>`;
}
export function dial({hour,half,reversed,turn=0,shade,explore,kind,gaps=[],trail=[],interactive=false},editor){
  const short=reversed?0:30*(hour+(half?0.5:0));
  const long=reversed?30*hour:half?180:0;
  const clickable=editor?.active||interactive||explore;
  const description=editor?editor.description:reversed?'Long hand at '+hour+', short hand at 12':hour?
    'Long hand at '+(half||turn===0.5?6:12)+', short hand '+(half||turn===0.5?'between '+hour+' and '+wrap(hour+1):'at '+wrap(hour+turn)):'Clock face';
  const marks=numbers.map(n=>{
    const angle=Math.PI*n/6;
    const pos=`animation-delay:${n%12*0.36}s;left:${50+41*Math.sin(angle)}%;top:${50-41*Math.cos(angle)}%`;
    const missing=gaps.includes(n);
    if(kind==='anchors'&&n%3)return '';
    const active=trail.at(-1)===n;
    const control=editor?.active||explore||interactive&&kind==='trace';
    const attrs=editor?.active?'id="answer-'+n+'" data-answer="'+n+'"':explore?'data-action="explore-hour" data-hour="'+n+'"':control?
      'id="answer-'+n+'" data-answer="'+n+'" data-basket="trace-'+n+'" '+(active?'data-drag-icon="🐸" data-hop="yes"':''):
      interactive&&missing?'data-basket="gap-'+n+'"':'';
    const tag=control?'button':'span';
    return `<${tag} class="pip-mark${missing?n===gaps[0]?' blank next-gap':' blank':''}${trail.includes(n)?' visited':''}${active?' current':''}" style="${pos}" ${attrs}>${missing?'?':n}</${tag}>`;
  }).join('');
  const hands=editor?[['minute',editor.long],['hour',editor.short]].map(([type,n])=>
    n?hand(type,n*30,0,false):'').join('')+(editor.overlay||''):hour?hand('minute',long,turn*360,interactive&&kind==='hand')+hand('hour',short,turn*30,interactive&&kind==='hand'):'';
  return `<div class="pip-face${shade?' shaded':''}${turn?' moving':''}${kind==='around'?' around':''}" role="${clickable?'group':'img'}" aria-label="${description}">${marks}${hands}<i></i></div>`;
}
function teachingArt(s){
  if(s.pair)return panel('<div class="pip-pair">'+[false,true].map(half=>'<div>'+dial({hour:s.pair,half})+'<b>'+time(s.pair,half)+'</b></div>').join('')+'</div>'+digital(s.pair,true));
  const face=dial(s);
  if(s.explore)return panel('<div class="pip-explore">'+face+'<strong aria-live="polite">'+time(s.hour)+'</strong>'+digital(s.hour)+'</div>');
  return panel(face+(s.key?'<b>Long · Minute hand<br>Short · Hour hand</b>':'')+(s.label?'<strong>'+s.label+'</strong>':'')+(s.turn||s.kind==='around'?replay:''));
}
export function createClockReading({task,state,report,error,finishRound}){
  let count,phase,gaps;
  function reset(){count=0;gaps=task().gaps?.slice();phase=task().half?'long':'short';}
  function prompt(){
    const t=task();
    switch(t.kind){
      case 'fill':return 'Which number goes in the yellow space? Tap a number or drag it there.';
      case 'trace':return 'Follow the numbers clockwise from '+wrap(t.start+count)+'. Tap the next number or drag the yellow circle to it.';
      case 'repair':return 'Pip needs 4 o’clock. Which hand should point to 12? Tap that hand to fix the clock.';
      case 'hand':return 'Which hand is the '+t.target+' hand? Tap it on the clock.';
      case 'read':return 'What time does this clock show?';
      case 'match':return t.story+' Choose the clock that shows this time.';
      case 'passed':return 'Which hour has the short hand just passed?';
      case 'move':return phase==='long'?'The long hand will go halfway round. Where do you think it will stop?':
        t.half?'Where will the short hand stop?':'The long hand will go all the way round. Where will the short hand stop?';
    }
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(t.kind==='fill'){
      const choices=[...t.options,wrap(t.gaps[0]+1)];
      return panel(dial({gaps,interactive:!done})+actions(choices.filter(n=>!done&&(gaps.includes(n)||!t.gaps.includes(n))).map(n=>pick(n,n,'data-drag-icon="'+n+'"')).join('')));
    }
    if(t.kind==='trace')return panel(dial({kind:'trace',interactive:!done,trail:Array.from({length:count+1},(_,i)=>wrap(t.start+i))}));
    if(t.kind==='match'){
      if(done)return panel(dial(t.options[t.right])+digital(t.options[t.right].hour,t.options[t.right].half));
      return panel('<div class="pip-pair">'+t.options.map((s,i)=>pick(i,dial(s)+'<b>Clock '+(i+1)+'</b>')).join('')+'</div>');
    }
    if(t.kind==='move'){
      if(done)return panel(dial({hour:t.hour,turn:t.half?0.5:1,shade:t.half})+replay);
      const next=wrap(t.hour+1);
      const opts=phase==='long'?[12,6]:t.half?[t.hour,0,next]:[next,t.hour,wrap(next+1)];
      return panel(dial({hour:t.hour})+actions(opts.map(n=>pick(n,n||'Between '+t.hour+' and '+next)).join('')));
    }
    if(t.kind==='repair')return panel(dial({hour:t.hour,kind:'hand',reversed:!done,interactive:!done}));
    const face=dial({...t,interactive:t.kind==='hand'&&!done});
    if(t.kind==='hand')return panel(face);
    const choices=t.kind==='passed'?[t.hour,wrap(t.hour+1),6].sort((a,b)=>a-b):t.options;
    return panel(face+(done?digital(t.hour,t.half):actions(choices.map(n=>pick(n,t.kind==='passed'?n:time(n,t.half))).join(''))));
  }
  function clue(){
    const t=task();
    switch(t.kind){
      case 'fill':return 'Count on from the number just before the gap.';
      case 'trace':return 'Go the way the hands move. After 12 comes 1.';
      case 'repair':return 'At o’clock the long minute hand points straight up.';
      case 'hand':return t.target==='hour'?'The hour hand is shorter.':'The minute hand reaches farther.';
      case 'match':return t.options[t.right].half?'Look for the long hand pointing down to 6.':'Look for the long hand pointing up to 12.';
      case 'move':return phase==='long'?'Halfway round takes you from the top to the bottom.':t.half?'The short hand moves part of the way to the next number.':'The short hand moves forward one number.';
      default:return t.half?'Look at the two numbers beside the short hand. Which one comes first going clockwise?':'Find the short hand. If both point up, it is 12 o’clock.';
    }
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    const wrong=()=>error(clue(),'answer-'+n);
    switch(t.kind){
      case 'fill':
        if(n!==gaps[0])return wrong();
        gaps.shift();
        if(gaps.length)return report('','instruction');
        return finishRound('All the numbers are in place!');
      case 'trace':
        if(n===wrap(t.start+count))return;
        if(n!==wrap(t.start+count+1))return wrong();
        if(++count<3)return report('','instruction');
        return finishRound('You followed the numbers clockwise!');
      case 'repair':return n===2?finishRound('You swapped the hands! The long hand points to 12 and the short hand points to 4.'):wrong();
      case 'hand':
        if(n!==(t.target==='hour'?1:2))return wrong();
        return finishRound(n===1?'The short hand tells the hour.':'The long hand tells the minutes.');
      case 'match':return n===t.right?finishRound(time(t.options[n].hour,t.options[n].half)+' is right!'):wrong();
      case 'move':
        if(phase==='long'){
          phase='short';
          return report(n===6?'Yes! Halfway round is 6.':'Halfway round takes the long hand to 6.','instruction');
        }
        return finishRound((n===(t.half?0:wrap(t.hour+1))?'You guessed it! ':'Watch both hands. ')+
          (t.half?'The short hand stops between '+t.hour+' and '+wrap(t.hour+1)+'.':'It is '+wrap(t.hour+1)+' o’clock.'));
      default:
        if(n!==t.hour)return wrong();
        return finishRound(t.half?'The short hand has passed '+n+' but has not reached '+wrap(n+1)+'. It is half past '+n+'.':'It is '+n+' o’clock.');
    }
  }
  function drop(source,target){
    if(state.roundDone)return;
    if(task().kind==='trace'&&source.hop==='yes'&&target.startsWith('trace-'))answer(Number(target.slice(6)));
    if(task().kind==='fill'&&target.startsWith('gap-')){
      const n=Number(source.answer);
      if(n!==Number(target.slice(4)))return error('Look at the numbers on both sides of that space.','answer-'+n);
      if(!gaps.includes(n))return;
      gaps.splice(gaps.indexOf(n),1);
      if(gaps.length)return report('','instruction');
      return finishRound('All the numbers are in place!');
    }
  }
  function handle(button){
    const area=button.closest('.pip-clocks');
    if(button.dataset.action==='clock-replay'){
      for(const animation of area.getAnimations({subtree:true})){animation.cancel();animation.play();}
    }
    if(button.dataset.action==='explore-hour'){
      const h=Number(button.dataset.hour);
      area.querySelector('.pip-explore').innerHTML=dial({hour:h,explore:true})+'<strong aria-live="polite">'+time(h)+'</strong>'+digital(h);
      area.querySelector('[data-hour="'+h+'"]').focus({preventScroll:true});
    }
  }
  return {reset,prompt,board,answer,drop,handle,teachingArt,hint:()=>report(clue(),'hint')};
}
