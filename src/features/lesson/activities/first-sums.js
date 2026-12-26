import { lineCards } from './number-line.js';

const pictures = {
  beads:['🔴','🔵'], animals:['🐥','🐸'], shells:['🐚','🐚'], buttons:['🟠','🟣'],
  birds:['🐦','🐦'], apples:['🍎','🍎'], pears:['🍐','🍐'], riders:['🧒','🧒'],
};
const wrap=body=>'<section class="first-sums">'+body+'</section>';
const pair=(a,b)=>'<div class="sum-parts">'+a+b+'</div>';
const dot='<i></i>';
const marks=(n,i)=>'<span class="sum-marks colour-'+i+'">'+dot.repeat(n)+'</span>';
const label=(n,word)=>n+' '+word+(n===1?'':'s');
const item=(scene,i)=>scene==='animals'?['chick','frog'][i]:scene.slice(0,-1);
const tiles=(scene,n,i)=>'<span class="sum-tiles colour-'+i+'" role="img" aria-label="'+label(n,item(scene,i))+'">'+
  ('<span>'+pictures[scene][i]+'</span>').repeat(n)+'</span>';
const equation=(a,b,total=a+b)=>'<strong class="first-equation">'+a+' + '+b+' = <b data-basket="total">'+total+'</b></strong>';
function collection(scene,a,b) {
  const title={riders:'🚌 On the bus',birds:'On the branch',apples:'Snack plate',pears:'Snack plate',
    animals:'🎉 Parade path',shells:'🏖️ Shell basket',buttons:'Button box',beads:'Beads together'}[scene];
  return '<div class="sum-mat '+scene+'" data-basket="join"><strong>'+title+'</strong><div class="sum-line">'+
    (a?tiles(scene,a,0):'')+(b?tiles(scene,b,1):'')+(!a&&!b?'Drop a group here':'')+'</div></div>';
}
function teachingArt(scene) {
  const drawing=pair(marks(3,0),marks(2,1));
  if (scene==='parts') return wrap(pair(tiles('beads',3,0),tiles('beads',2,1))+'<strong>3 red beads + 2 blue beads</strong>');
  if (scene==='whole') return wrap(collection('beads',3,2)+'<strong>5 beads altogether</strong>');
  if (scene==='dots'||scene==='sum') return wrap(collection('beads',3,2)+drawing+
    (scene==='sum'?equation(3,2):'<strong>One dot for each bead</strong>'));
  const [kind,a,b]={
    animals:['animals',1,2],both:['animals',2,2],waiting:['animals',3,2],arrive:['birds',3,2],
    birds:['birds',4,2],order:['apples',3,1],none:['riders',4,0],bus:['riders',3,2],
  }[scene];
  const start=kind==='animals'?pair(tiles(kind,a,0),tiles(kind,b,1)):
    '<strong>Start with '+a+'</strong>'+tiles(kind,a,0);
  const change=kind==='animals'?'Join both groups':b?'Add '+b+' more':'Add 0';
  const steps=Array.from({length:b+1},(_,i)=>a+i).join(' → ');
  return wrap(start+'<strong>↓ '+change+'</strong>'+collection(kind,a,b)+
    (kind!=='animals'&&b?'<strong>Count on · '+steps+'</strong>':'')+equation(a,b));
}

export function createFirstSums({task,lesson,state,error,report,finishRound}) {
  const joining=()=>lesson().type==='add-parade';
  let phase,joined,added,drawing;
  function reset() {
    joined=[false,false];
    added=0;
    drawing=[0,0];
    phase=joining()?'join':task().second?'add':'total';
  }
  function prompt() {
    const {first,second,scene}=task();
    switch(phase) {
      case 'join': return 'Join '+label(first,item(scene,0))+' and '+label(second,item(scene,1))+'. Tap each group or drag it to the box below.';
      case 'draw': return 'Draw a dot for each '+item(scene,0)+(scene==='animals'?' and each frog':'')+'. Tap in the box below each group.';
      case 'add': return (scene==='riders'?'There are '+first+' riders on the bus. Help '+second+' more get on.':
        'There are '+first+' '+scene+' on the plate. Add '+label(second,item(scene,1))+' to fill the order.')+' Tap or drag to add one at a time.';
      case 'meaning': return 'In 3 + 2, which group does the 2 stand for?';
      case 'arrived': return 'Which riders just got on? Choose their group.';
      case 'total':
        if (!second) return 'There are '+first+' '+scene+' on the plate. Add zero. How many are there now?';
        if (scene==='riders') return 'How many riders are on the bus now?';
        if (scene==='animals') return 'How many animals are in the parade? Choose the total.';
        return 'How many '+scene+' are there altogether? Choose the total.';
    }
  }
  function groups() {
    const {first,second,scene}=task();
    return pair(...[first,second].map((n,i)=>'<button class="quiet" id="join-'+i+'" data-group="'+i+'" data-drag-icon="'+pictures[scene][i]+'" '+
      (joined[i]?'disabled':'')+'>'+(joined[i]?'✓ Moved':tiles(scene,n,i))+'</button>'))+
      collection(scene,joined[0]?first:0,joined[1]?second:0);
  }
  function drawParts() {
    const {first,second,scene}=task();
    return pair(...[first,second].map((n,i)=>'<div class="sum-sketch">'+tiles(scene,n,i)+
      '<button class="draw-part" id="draw-'+i+'" data-draw="'+i+'" aria-label="Draw a dot in box '+(i+1)+'. '+drawing[i]+' dots so far">'+
      (drawing[i]?marks(drawing[i],i):'Draw here')+'</button>'+
      '<button class="quiet" data-erase="'+i+'" aria-label="Undo a dot in box '+(i+1)+'" '+(!drawing[i]?'disabled':'')+'>Undo</button></div>'))+
      '<button class="primary" data-action="check-dots" id="check-dots">Check my dots</button>';
  }
  function addTools() {
    const {scene,first}=task();
    const icon=pictures[scene][1];
    const action=scene==='riders'?'Board 1 rider':'Add 1 '+item(scene,1);
    const steps=state.stage==='guided'?'<strong>Count on · '+Array.from({length:added+1},(_,i)=>first+i).join(' → ')+'</strong>':'';
    return steps+'<div class="sum-tools"><button class="quiet" data-action="add-one" id="add-one" data-drag-icon="'+icon+'" '+
      (added>=6?'disabled':'')+'>'+icon+' '+action+'</button><button class="quiet" data-action="take-back" '+(!added?'disabled':'')+'>Undo</button></div>'+
      '<button class="primary" data-action="check-more" id="check-more">Check</button>';
  }
  function board() {
    const {first,second,scene,draw}=task();
    if (phase==='join') return wrap(groups());
    if (phase==='draw') return wrap(drawParts());
    let html=collection(scene,first,joining()?second:added);
    if (phase==='add') return wrap(html+addTools());
    if (phase==='meaning') return wrap(html+pair(
      '<button class="quiet" id="frogs" data-part="frogs">The frogs</button>',
      '<button class="quiet" id="chicks" data-part="chicks">The chicks</button>'));
    if (phase==='arrived') return wrap(html+pair(...(state.alternate?[1,0]:[0,1]).map(i=>
      '<button class="quiet colour-'+i+'" data-riders="'+i+'" id="riders-'+i+'">'+label([first,second][i],'rider')+'</button>')));
    if (draw) html+=pair(marks(first,0),marks(second,1));
    const total=first+second;
    if (state.roundDone) return wrap(html+equation(first,second));
    const choices=[total-1,total,total+1];
    const offset=(first+2*second)%3;
    return wrap(html+equation(first,second,'?')+lineCards([...choices.slice(offset),...choices.slice(0,offset)]));
  }
  function move(i) {
    if (phase!=='join'||joined[i]!==false) return;
    joined[i]=true;
    if (joined.every(Boolean)) phase=task().draw?'draw':'total';
    report('','instruction');
  }
  function change(delta) {
    if (phase!=='add') return;
    added=Math.max(0,Math.min(6,added+delta));
    report('',added===6?'check-more':'add-one');
  }
  function handle({dataset:d}) {
    if (state.roundDone) return;
    const {first,second,scene}=task();
    if (d.group!==undefined) return move(Number(d.group));
    if (phase==='draw') {
      const i=Number(d.draw??d.erase);
      if (i===0||i===1) {
        drawing[i]=Math.max(0,Math.min(10,drawing[i]+(d.draw!==undefined?1:-1)));
        return report('','draw-'+i);
      }
      if (d.action!=='check-dots') return;
      const wrong=[first,second].findIndex((n,j)=>drawing[j]!==n);
      if (wrong>=0) {
        const side=wrong?'right':'left';
        const fix=drawing[wrong]>[first,second][wrong]?'Tap Undo to take a dot away.':'Draw one dot for each picture.';
        return error('Look at the '+side+' box. '+fix,'draw-'+wrong);
      }
      phase=scene==='animals'?'meaning':'total';
      return report('Each picture has a dot!','instruction');
    }
    if (phase==='meaning'&&d.part) {
      if (d.part!=='frogs') return error('Count the chicks. There are 3. Which group has 2?','chicks');
      phase='total';
      return report('The 2 stands for the 2 frogs.','instruction');
    }
    if (d.action==='add-one') return change(1);
    if (d.action==='take-back') return change(-1);
    if (phase==='add'&&d.action==='check-more') {
      if (added!==second) return error('You added '+added+'. '+(added>second?'Tap Undo to take one back.':'Add one more.'),'check-more');
      phase=scene==='riders'?'arrived':'total';
      return report('','instruction');
    }
    if (phase==='arrived'&&d.riders!==undefined) {
      if (d.riders!=='1') return error('Those riders were here first. Look for the riders in the yellow seats.','riders-0');
      phase='total';
      report(second+' riders got on.','instruction');
    }
  }
  function clue() {
    if (phase==='meaning') return 'Find the group with 2 animals.';
    if (phase==='join') return 'Move each group into the same box.';
    if (phase==='draw') return 'Match each dot with one picture above it.';
    if (phase==='arrived') return 'The new riders have yellow seats.';
    if (phase==='add') return 'The blue group is already here. Add '+task().second+' more. Count the yellow spaces.';
    if (joining()) return 'Count both groups. Remember to count each picture only once.';
    return task().second?'Start at '+task().first+'. Count on one for each new picture.':'Zero more means the number stays the same.';
  }
  function answer(n) {
    if (state.roundDone||phase!=='total') return;
    const {first,second}=task();
    if (n!==first+second) return error(clue(),'answer-'+n);
    finishRound(first+' plus '+second+' equals '+n+'!');
  }
  function drop(d,target) {
    if (state.roundDone) return;
    if (target==='join'&&d.group!==undefined) move(Number(d.group));
    if (target==='join'&&d.action==='add-one') change(1);
    if (target==='total'&&d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,teachingArt,prompt,board,answer,handle,drop,hint:()=>report(clue(),'hint')};
}
