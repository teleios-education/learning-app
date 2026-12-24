const toys=['🐻','🐰','🦊','🐶','🐵','🐱','🐥','🐸','🦁','🐼'];
const names=['Bear','Rabbit','Fox','Dog','Monkey','Cat','Chick','Frog','Lion','Panda'];
const places=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const short=n=>n+(['','st','nd','rd'][n]||'th');
const indexFrom=(from,n)=>from==='right'?10-n:n-1;
const wrap=html=>'<section class="toy-race">'+html+'</section>';

export function toyLine(from,{picked=[],active=false,labels=false,offset=0}={}) {
  const flag=from?'<strong class="race-flag '+from+'">'+(from==='left'?'🏁 Start →':'← Start 🏁')+'</strong>':'';
  return '<div class="race-track">'+flag+'<div class="race-row">'+toys.map((_,i)=>{
    const toyIndex=(i+offset)%toys.length;
    const on=picked.includes(i);
    const tag=active?'button':'span';
    const attrs=active?'type="button" id="runner-'+i+'" data-runner="'+i+'" data-basket="runner-'+i+'" aria-pressed="'+on+'"':'role="img"';
    const position=from==='right'?10-i:i+1;
    return '<'+tag+' '+attrs+' aria-label="'+names[toyIndex]+(labels?', '+places[position-1]:'')+'" class="race-cell '+(on?'awarded':'')+'">'+
      '<span>'+toys[toyIndex]+'</span>'+(labels?'<small>'+short(position)+'</small>':'')+
      (on?'<b>'+(from?'🎗️':'⭐')+'</b>':'')+'</'+tag+'>';
  }).join('')+'</div></div>';
}
function teachingArt(scene) {
  if (scene==='three') return wrap('<strong>Third · one ribbon</strong>'+toyLine('left',{picked:[2]})+
    '<strong>Three · three stickers</strong>'+toyLine(null,{picked:[1,4,8]}));
  if (scene==='first'||scene==='last') {
    const start=scene==='first'?0:5;
    return wrap(toyLine('left',{labels:true})+'<div class="place-key">'+places.slice(start,start+5).map((word,i)=>
      '<span>'+toys[start+i]+' '+short(start+i+1)+' · '+word+'</span>').join('')+'</div>');
  }
  const from=scene==='left'?'left':'right';
  return wrap(toyLine(from,{picked:[indexFrom(from,3)],labels:true})+
    '<div class="place-key">'+[1,2,3].map(n=>'<span>'+toys[indexFrom(from,n)]+' '+short(n)+' · '+places[n-1]+'</span>').join('')+'</div>');
}

export function createToyRace({task,state,error,report,finishRound}) {
  let picked;
  // Keep the row fixed across each set of questions. Change it after the model.
  const offset=()=>state.stage==='guided'?0:state.alternate?5:3;
  const nameAt=i=>names[(i+offset())%toys.length];
  function reset() { picked=[]; }
  function prompt() {
    const {amount,from,place}=task();
    if (amount) return 'Give a star to any '+amount+' toys. Tap each toy or drag a star onto it.';
    return 'Start at the flag on the '+from+'. Give the ribbon to the '+places[place-1]+' toy.';
  }
  function board() {
    const {amount,from}=task();
    const done=state.roundDone;
    const icon=amount?'⭐':'🎗️';
    const status=amount?'Stars given · '+picked.length:picked.length?nameAt(picked[0]):'Pick one toy';
    return wrap(toyLine(from,{picked,offset:offset(),active:!done,labels:!!from&&(done||state.stage==='guided')})+
      (done?'':'<div class="race-tools"><span data-drag-icon="'+icon+'">'+icon+'</span><strong>'+status+'</strong></div>'+
      '<small>'+(amount?'Tap again to take a star back.':'Tap a toy or drag the ribbon to it.')+'</small>'+
      '<button class="primary" data-awards="check" id="check-awards" '+(!picked.length?'disabled':'')+'>Check</button>'));
  }
  function clue() {
    const {amount,from}=task();
    if (amount) return 'Count the stars. Each toy needs just one star.';
    return 'The '+nameAt(indexFrom(from,1)).toLowerCase()+' is first. Start on the '+from+' and count one toy at a time.';
  }
  function select(i,drag=false) {
    if (state.roundDone || !toys[i]) return;
    if (!task().amount) picked=[i];
    else if (!picked.includes(i)) picked.push(i);
    else if (!drag) picked=picked.filter(j=>j!==i);
    report('','runner-'+i);
  }
  function handle({dataset:d}) {
    if (state.roundDone) return;
    if (d.runner!==undefined) return select(Number(d.runner));
    if (!d.awards || !picked.length) return;
    const {amount,from,place}=task();
    if (amount) {
      if (picked.length!==amount) return error(picked.length<amount?'Give a star to another toy.':'Too many stars. Tap a toy with a star to take it back.','check-awards');
      return finishRound('You gave '+amount+' toys a star each!');
    }
    const correct=indexFrom(from,place);
    if (picked[0]!==correct) return error(clue(),'runner-'+picked[0]);
    finishRound('The '+nameAt(correct).toLowerCase()+' is '+places[place-1]+' from the '+from+'!');
  }
  function drop(source,target) {
    if (target.startsWith('runner-') && source.dragIcon) select(Number(target.slice(7)),true);
  }
  return {reset,teachingArt,prompt,board,handle,drop,hint:()=>report(clue(),'hint')};
}
