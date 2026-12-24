import { lineCards } from './number-line.js';

const shapes=['circle','triangle','square'];
const icons={circle:'●',triangle:'▲',square:'■'};
const shape=name=>'<span class="tile-'+name+'" role="img" aria-label="'+name+'">'+icons[name]+'</span>';
const wrap=body=>'<div class="puzzle-path">'+body+'</div>';
const line=(items,target=-1)=>'<div class="puzzle-stones">'+items.map((item,i)=>
  '<b '+(i===target?'data-basket="gap" aria-label="Missing piece"':'')+'>'+(icons[item]?shape(item):item)+'</b>').join('')+'</div>';
const model={
  repeat:['circle','triangle'],three:['square','circle','circle'],
  two:[3,5,7,9],five:[5,10,15,20],ten:[20,30,40,50],new:[4,6,8],
};
function teachingArt(scene) {
  const values=model[scene];
  if (icons[values[0]]) return wrap(line(values)+'<strong>Repeat twice</strong>'+line([...values,...values]));
  const jump=values[1]-values[0];
  return wrap((scene==='new'?line([3,5,7]):'')+'<strong>🐇 Add '+jump+' each time</strong>'+
    (scene==='five'?line([5,10,'?',20]):'')+line(values));
}

export function createPatternPath({task,state,error,report,finishRound}) {
  let phase,own;
  function reset() {
    phase=task().core?'shape':'jump';
    own=[];
  }
  function prompt() {
    const {start,jump}=task();
    if (phase==='shape') return 'Which shape comes next? Tap it or drag it to the gap.';
    if (phase==='jump') return 'Look at '+start+' and '+(start+jump)+'. How much did the rabbit add?';
    if (phase==='gap') return 'Add '+jump+' each time. Tap or drag the missing number to the gap.';
    if (!own.length) return 'Make a new path with jumps of '+jump+'. Choose a starting number.';
    return 'Keep jumping by '+jump+'. Which number comes after '+own.at(-1)+'?';
  }
  function board() {
    const {core,start,jump}=task();
    const done=state.roundDone;
    if (core) {
      const row=[...core,...core];
      if (!done) row[row.length-1]='?';
      return wrap(line(row,done?-1:row.length-1)+(done?'':'<div class="choices">'+shapes.map(name=>
        '<button class="number" id="tile-'+name+'" data-piece="'+name+'" data-drag-icon="'+icons[name]+'" aria-label="'+name+'">'+shape(name)+'</button>').join('')+'</div>'));
    }
    const missing=start+2*jump;
    const repaired=phase==='own'||done;
    let html=phase==='jump'?line([start,start+jump]):line([start,start+jump,repaired?missing:'?',missing+jump],phase==='gap'?2:-1);
    if (phase==='jump') html+='<strong data-basket="gap">'+start+' + ? = '+(start+jump)+'</strong>';
    if (phase==='own') html+='<strong>My path · Add '+jump+'</strong>'+line(done?own:[...own,'?',...Array(2-own.length).fill('·')],done?-1:own.length);
    if (done) return wrap(html);
    if (phase==='jump') return wrap(html+lineCards([2,5,10]));
    if (phase==='own' && !own.length) return wrap(html+lineCards([1,6,11]));
    const n=phase==='gap'?missing:own.at(-1)+jump;
    const values=[n-1,n,n+1];
    const offset=n%3;
    return wrap(html+lineCards([...values.slice(offset),...values.slice(0,offset)]));
  }
  function clue() {
    if (phase==='shape') return 'Say the first '+task().core.length+' shapes. Start again in the same order.';
    if (phase==='jump') return 'Count on from '+task().start+' to '+(task().start+task().jump)+'. How many steps did you take?';
    if (phase==='own' && !own.length) return 'Any of the three numbers can start your path.';
    return 'Start at '+(own.at(-1)??task().start+task().jump)+'. Count on '+task().jump+' more.';
  }
  function answer(n) {
    if (state.roundDone || phase==='shape') return;
    const {jump,start,build}=task();
    if (phase==='jump') {
      if (n!==jump) return error(clue(),'answer-'+n);
      phase='gap';
      return report('Each jump adds '+jump+'.','instruction');
    }
    if (phase==='gap') {
      if (n!==start+2*jump) return error(clue(),'answer-'+n);
      if (!build) return finishRound('You fixed the bridge! Each jump adds '+jump+'.');
      phase='own';
      return report('You fixed the bridge!','instruction');
    }
    if (!own.length && ![1,6,11].includes(n)) return;
    if (own.length && n!==own.at(-1)+jump) return error(clue(),'answer-'+n);
    own.push(n);
    if (own.length===3) return finishRound('You made a new path! Each jump adds '+jump+'.');
    report('','instruction');
  }
  function choose(piece) {
    if (state.roundDone || phase!=='shape') return;
    if (piece!==task().core.at(-1)) return error(clue(),'tile-'+piece);
    finishRound('You repeated the shapes! '+task().core.join(', ')+'.');
  }
  function drop(source,target) {
    if (target!=='gap') return;
    if (source.piece) choose(source.piece);
    else if (source.answer!==undefined) answer(Number(source.answer));
  }
  return {reset,teachingArt,prompt,board,answer,drop,handle:button=>choose(button.dataset.piece),hint:()=>report(clue(),'hint')};
}
