const names = ['Straight','Sloping','Winding'];
const panel = content => '<div class="fm-panel m9-panel road-game">'+content+'</div>';
const button = (key,label) => `<button class="primary" data-road="${key}" id="road-${key}">${label}</button>`;
const options = (labels, used=[]) => '<div class="fm-actions">'+labels.map((v,i)=>
  `<button class="quiet" id="answer-${i}" data-answer="${i}" ${used.includes(i)?'disabled':''}>${v}</button>`).join('')+'</div>';

// One toy step is 30 drawing units, including on the 18–24–30 diagonal.
export function pathPoints(index,n,turn) {
  const x = 35, y = 81;
  if(index===0) return [[x,y],[x+n*30,y]];
  if(index===1) return [[x,y+9*n*turn],[x+24*n,y-9*n*turn]];
  const start = y+30*turn, split = x+30*(n-3);
  return [[x,start],[split,start],[split,start-60*turn],[split+30,start-60*turn]];
}
function road(index,n,turn,mode) {
  const points=pathPoints(index,n,turn);
  const [x,y]=points[0], [end,bottom]=points.at(-1);
  const route=points.join(' ');
  const string=mode==='shortcut'?[points[0],points.at(-1)].join(' '):route;
  return `<svg viewBox="0 0 280 164" role="img" aria-label="${names[index]} path from Bear to home" ${mode==='trace'?'id="trace-road"':''}>
    <rect width="280" height="164" fill="#d9efca" rx="18"/>
    <g font-size="15"> <text x="54" y="24">🌼</text><text x="195" y="146">🌷</text><text x="108" y="148">🌳</text></g>
    <polyline points="${route}" fill="none" stroke="#bc8750" stroke-width="24" stroke-linejoin="round"/>
    <polyline points="${route}" fill="none" stroke="#ffe0a6" stroke-width="20" stroke-linejoin="round"/>
    <polyline class="road-string" points="${string}" stroke="#c03552" stroke-width="4" fill="none" stroke-linejoin="round" opacity="${mode==='trace'?0:1}"/>
    <circle cx="${x}" cy="${y}" r="8" fill="#207354"/><circle cx="${end}" cy="${bottom}" r="8" fill="#b52d49"/>
    <g font-size="24"><text x="1" y="${y+8}">🐻</text><text x="${end+8}" y="${bottom+8}">🏡</text></g></svg>`;
}
function steps(n, base=0) {
  const end=35+30*n;
  return `<svg viewBox="0 0 280 75" role="img" aria-label="${n} equal toy steps">
    <path d="M35 17H${end}" stroke="#bb3952" stroke-width="4"/>
    <circle cx="35" cy="17" r="6" fill="#207354"/><circle cx="${end}" cy="17" r="6" fill="#b52d49"/>
    ${Array.from({length:n},(_,i)=>`<rect x="${35+30*i}" y="29" width="30" height="30" rx="4" stroke="#314977" fill="${base&&i>=base?'#ffcd54':'#8ad6f1'}"/><text x="${40+30*i}" y="50" font-size="16">🐾</text>`).join('')}</svg>`;
}
function records(lengths) {
  return '<div class="road-records">'+lengths.map((n,i)=>`<span>${names[i]} <b>${n} steps</b></span>`).join('')+'</div>';
}
function teachingArt(scene) {
  switch(scene){
    case 'shortcut': case 'bend': return panel(road(2,6,1,scene));
    case 'straighten': return panel(road(2,6,1,'bend')+steps(6)+'<b>6 steps</b>');
    case 'compare': return panel('<div class="road-list">'+[5,4,6].map((n,i)=>'<div>'+road(i,n,1,'bend')+'<b>'+names[i]+' · '+n+'</b></div>').join('')+'</div>');
    case 'order': return panel(records([5,4,6])+'<strong>4 &lt; 5 &lt; 6</strong><strong>6 &gt; 5 &gt; 4</strong>');
    case 'extra': return panel(steps(4)+steps(6,4)+'<strong>4 + 2 = 6</strong>');
  }
}

export function createPaths({task,state,report,error,finishRound,nearbyChoices}) {
  let index,phase,picks,guess;
  const sorted=()=>task().lengths.slice().sort((a,b)=>a-b);
  function reset(){
    index=0; picks=[]; guess=null;
    phase=task().kind==='measure'?(state.stage==='guided'?'predict':'trace'):task().kind;
  }
  function prompt(){
    switch(phase){
      case 'predict':return 'Which path looks shortest? Tap a name to guess.';
      case 'trace':return 'Follow the '+names[index].toLowerCase()+' path. Trace from green to red or tap “Follow the path”.';
      case 'string':return 'Pull the string straight. Tap “Straighten”.';
      case 'count':return 'Count the paw prints. Tap the number of steps.';
      case 'order':return 'Arrange the steps from fewest to most. Tap the numbers in order.';
      case 'reverse':return 'Now arrange the steps from most to fewest.';
      case 'home':return 'Help Bear get home in the fewest steps. Which path is shortest?';
      case 'extra':return 'How many more steps does the longest path take than the shortest path?';
    }
  }
  function board(){
    const {lengths,turn}=task();
    const [min,,max]=sorted();
    if(state.roundDone){
      if(phase==='extra')return panel(steps(max,min)+'<b>'+min+' + '+(max-min)+' = '+max+'</b>');
      if(phase==='reverse')return panel('<strong>'+sorted().join(' &lt; ')+'</strong><strong>'+sorted().reverse().join(' &gt; ')+'</strong>');
      if(phase==='home')return panel(road(lengths.indexOf(min),min,turn,'bend')+'<b>'+min+' steps</b>');
      return panel(records(lengths));
    }
    if(phase==='predict')return panel('<div class="road-pick">'+lengths.map((n,i)=>
      `<button class="quiet" id="answer-${i}" data-answer="${i}">${road(i,n,turn,'bend')}${names[i]}</button>`).join('')+'</div>');
    if(phase==='trace'||phase==='string'||phase==='count'){
      const visual=phase==='count'?steps(lengths[index]):road(index,lengths[index],turn,phase);
      const controls=phase==='count'?nearbyChoices(lengths[index]):phase==='trace'?button('follow','Follow the path'):button('straight','Straighten');
      return panel(records(lengths.slice(0,index))+'<b>'+names[index]+' path</b>'+visual+controls);
    }
    if(phase==='home')return panel(records(lengths)+options(names));
    if(phase==='extra')return panel(records(lengths)+steps(min)+steps(max)+nearbyChoices(max-min));
    const ordered=lengths.map((_,i)=>lengths[picks[i]]??'□').join(phase==='order'?' &lt; ':' &gt; ');
    return panel(records(lengths)+'<strong>'+ordered+'</strong>'+options(lengths,picks));
  }
  function answer(i){
    const {lengths}=task();
    const [min,,max]=sorted();
    const miss=message=>error(message,'answer-'+i);
    if(phase==='predict'){guess=i;phase='trace';return report('Let’s measure all three paths.','instruction');}
    if(phase==='count'){
      if(i!==lengths[index])return miss('Count each blue square once. Start at the green dot.');
      if(++index===3)return finishRound(guess===null?'You measured all three paths!':names[lengths.indexOf(min)]+' takes just '+min+' steps. '+(lengths[guess]===min?'Your guess matched!':'You checked your guess!'));
      phase='trace';return report(i+' steps. Let’s measure the next path.','instruction');
    }
    if(phase==='home')return lengths[i]===min?finishRound(names[i]+' is shortest at '+min+' steps.'):miss('Look for the smallest number of steps.');
    if(phase==='extra')return i===max-min?finishRound('Bear saves '+i+' steps!'):miss('Start at '+min+'. Count on to '+max+'. Count just the extra steps.');
    if(phase!=='order'&&phase!=='reverse')return;
    if(lengths[i]!==sorted()[phase==='order'?picks.length:2-picks.length])return miss(phase==='order'?'Choose the smallest number you have left.':'Choose the biggest number you have left.');
    picks.push(i);
    if(picks.length<3)return report('','instruction');
    if(phase==='reverse')return finishRound('You put the steps in order both ways!');
    picks=[];phase='reverse';return report(sorted().join(' &lt; '),'instruction');
  }
  function follow(){
    phase='string';
    report('The string follows the whole path.','instruction');
  }
  function afterRender(){
    const svg=document.querySelector('#trace-road');
    if(!svg)return;
    const thread=svg.querySelector('.road-string');
    const total=thread.getTotalLength();
    let pointer, distance=0;
    function trace(e){
      if(e.pointerId!==pointer)return;
      const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const close=p=>Math.hypot(point.x-p.x,point.y-p.y)<17;
      while(distance<total && close(thread.getPointAtLength(distance)))distance++;
      thread.style.strokeDasharray=distance+' '+total;
      thread.style.opacity=1;
      if(distance>=total){pointer=null;follow();}
    }
    svg.onpointerdown=e=>{
      if(!e.isPrimary)return;
      pointer=e.pointerId;svg.setPointerCapture(pointer);trace(e);
    };
    svg.onpointermove=trace;
    svg.onpointerup=svg.onpointercancel=()=>{
      if(pointer===null)return;
      pointer=null;
      const feedback=svg.closest('.card')?.querySelector('.feedback');
      if(feedback)feedback.textContent=distance ? 'Keep going from the end of your string.' : 'Start at the green dot. Or tap “Follow the path”.';
    };
  }
  return {reset,prompt,board,answer,teachingArt,afterRender,
    handle:({dataset:{road}})=>{
      if(road==='follow'&&phase==='trace')follow();
      if(road==='straight'&&phase==='string'){phase='count';report('The string is still the same length.','instruction');}
    },
    hint:()=>report(phase==='extra'?'Count the extra squares in the longer row.':phase==='reverse'?'Start with the biggest number.':phase==='home'||phase==='order'?'Find the smallest number of steps.':phase==='count'?'Each blue square is one step.':phase==='string'?'Tap “Straighten” to see how long the string is.':'Follow every bend. The string must stay on the path.','hint')};
}
