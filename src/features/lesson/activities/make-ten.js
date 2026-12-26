import { lineCards } from './number-line.js';

const wrap=(egg,body)=>'<section class="first-sums ten-studio '+(egg?'egg-box':'gem-trays')+'">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const icon=egg=>egg?'🥚':'💎';
const count=(n,egg)=>n+(egg?' egg':' gem')+(n===1?'':'s');
function tray(egg,old,fresh,dots=false) {
  const shape=dots?'●':icon(egg);
  const spaces=Array.from({length:10},(_,i)=>i<old?'<i>'+shape+'</i>':
    i<old+fresh?'<i class="filled">'+shape+'</i>':'<i class="gap"></i>');
  return '<div class="ten-tray" role="img" aria-label="'+old+' at first, '+fresh+' added, '+(10-old-fresh)+' empty">'+spaces.join('')+'</div>';
}
function bag(egg,n,active=false) {
  if(active) return '<button class="ten-bag quiet" data-action="place-gem" data-drag-icon="💎" aria-label="Move one gem from the bag. '+count(n,false)+' left"><b>💰 Bag</b><span>'+icon(false).repeat(n)+'</span></button>';
  return '<div class="ten-bag"><b>'+(egg?'🧺 Basket':'💰 Bag')+'</b><span role="img" aria-label="'+count(n,egg)+'">'+
    (n?icon(egg).repeat(n):'Empty')+'</span></div>';
}
function teachingArt(scene) {
  const eggs={
    pack:()=>tray(true,7,0)+bag(true,5)+maths('7 + 5 = ?'),
    fill:()=>tray(true,7,3)+bag(true,2)+maths('7 + 3 = 10'),
    split:()=>tray(true,7,3)+bag(true,2)+maths('5 = 3 + 2'),
    dots:()=>tray(true,7,3,true)+maths('● ●')+maths('10 + 2 = ?'),
    total:()=>tray(true,7,3)+bag(true,2)+maths('10 + 2 = 12')+maths('7 + 5 = 12'),
  };
  if(eggs[scene]) return wrap(true,eggs[scene]());
  const gems={
    bags:()=>tray(false,8,0)+bag(false,7)+maths('8 + 7 = ?'),
    cross:()=>tray(false,8,2)+bag(false,5)+maths('7 = 2 + 5'),
    fifteen:()=>tray(false,8,2)+tray(false,0,5)+maths('10 + 5 = 15')+maths('8 + 7 = 15'),
    teen:()=>tray(false,10,0)+tray(false,2,0)+bag(false,3)+maths('12 + 3 = ?'),
    on:()=>tray(false,10,0)+tray(false,2,3)+maths('12 → 13 → 14 → 15'),
    twenty:()=>tray(false,10,0)+tray(false,4,6)+maths('14 + 6 = 20'),
    zero:()=>tray(false,10,0)+tray(false,3,0)+bag(false,0)+maths('13 + 0 = 13'),
  };
  return wrap(false,gems[scene]());
}

function cards(n,seed) {
  const low=Math.max(0,Math.min(18,n-1));
  const options=[low,low+1,low+2];
  const i=seed%3;
  return lineCards([...options.slice(i),...options.slice(0,i)]);
}

export function createMakeTen({lesson,task,state,report,error,finishRound}) {
  const eggs=()=>lesson().type==='make-ten-first';
  let phase,dots,moved;
  function reset() {
    const [a,b]=task();
    phase=a<10?'fill':b?'place':'total';
    dots=0;
    moved=0;
  }
  function prompt() {
    const [a,b]=task();
    if(phase==='fill') return 'You have '+a+' '+(eggs()?'eggs and '+b+' more in the basket.':'gems and '+b+' more in the bag.')+
      ' How many will fill the gaps to make 10? Tap a number or drag it to the gaps.';
    if(phase==='draw') return 'The box is full. Draw one dot for each egg left in the basket. Tap the dotted box.';
    if(phase==='left') return 'You moved '+count(10-a,false)+'. How many gems are still in the bag?';
    if(phase==='place'&&moved) return 'There '+(b-moved===1?'is ':'are ')+count(b-moved,false)+' left in the bag. Tap “Add 1” or drag a gem to the second tray.';
    if(phase==='place') return 'You have '+a+' gems. Add '+b+' more to the second tray. Tap “Add 1” or drag a gem to the tray.';
    if(!b) return 'You have '+a+' gems. The bag is empty. How many gems do you have after adding zero?';
    if(eggs()) return 'You have 10 eggs and '+(a+b-10)+' more. How many eggs is that altogether? Choose the total.';
    return 'How many gems do you have altogether? Choose the total.';
  }
  function board() {
    const [a,b]=task(),egg=eggs(),done=state.roundDone;
    const total=a+b,extra=total-10;
    let art='',controls='',caption='';
    if(phase==='fill') {
      art=tray(egg,a,0)+bag(egg,b);
      caption=a+' + ? = 10';
      controls=cards(10-a,b+a*2);
    } else if(phase==='draw') {
      art=tray(true,a,10-a,true)+bag(true,extra);
      controls=`<button id="egg-dot" class="egg-dot" data-action="egg-dot" aria-label="Draw a dot. ${dots} so far" ${dots===b?'disabled':''}>${dots?'● '.repeat(dots):'Draw here'}</button>
        <div class="sum-tools"><button class="quiet" data-action="undo-dot" ${dots?'':'disabled'}>Undo</button>
        <button class="primary" data-action="check-eggs" id="check-eggs">Check my dots</button></div>`;
    } else if(phase==='left') {
      art=tray(false,a,10-a)+bag(false,extra);
      caption=b+' = '+(10-a)+' + ?';
      controls=cards(extra,b);
    } else if(phase==='place') {
      art=tray(false,10,0)+tray(false,a-10,moved)+bag(false,b-moved,true);
      caption=a+' + '+b+' = ?';
      controls='<button class="primary" id="place-gem" data-action="place-gem" data-drag-icon="💎">💎 Add 1</button>';
    } else {
      const first=tray(egg,Math.min(a,10),Math.max(0,10-a));
      art=first+(egg?maths('● '.repeat(extra)):tray(false,Math.max(0,a-10),a<10?extra:b));
      if(!b) art+=bag(false,0);
      if(a<10) art+=maths('10 + '+extra+' = '+(done?total:'?'));
      caption=a+' + '+b+' = '+(done?total:'?');
      if(!done) controls=cards(total,a+2*b);
    }
    return wrap(egg,'<div class="ten-work" data-basket="ten">'+art+(caption?maths(caption):'')+'</div>'+controls);
  }
  function clue() {
    const [a,b]=task();
    if(phase==='fill') return 'Count only the empty spaces. Start at '+a+' and count up to 10.';
    if(phase==='draw') return dots>a+b-10?'There are too many dots. Tap Undo to take one away.':'Count the eggs in the basket. Draw one dot for each egg.';
    if(phase==='left') return 'Count only the gems in the bag. The green spaces show the ones you moved.';
    if(phase==='place') return 'Each new gem goes in the next empty space. Start at '+a+' and count on.';
    if(!b) return 'An empty bag adds no gems. Keep the number you started with.';
    return 'Start at 10. Count on once for each '+(eggs()?'extra dot.':'gem in the second tray.');
  }
  function answer(n) {
    if(state.roundDone||phase==='draw'||phase==='place') return;
    const [a,b]=task();
    const expected=phase==='fill'?10-a:phase==='left'?a+b-10:a+b;
    if(n!==expected) return error(clue(),'answer-'+n);
    if(phase==='fill') {
      phase=eggs()?'draw':'left';
      return report('You moved '+count(n,eggs())+' to make 10!','instruction');
    }
    if(phase==='left') {
      phase='total';
      return report('The last '+n+' gems go in the second tray.','instruction');
    }
    finishRound(a+' plus '+b+' equals '+n+'!');
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    const [a,b]=task();
    if(phase==='draw') {
      if(d.action==='check-eggs') {
        if(dots!==a+b-10) return error(clue(),'check-eggs');
        phase='total';
        return report('You split '+b+' into '+(10-a)+' and '+dots+'.','instruction');
      }
      if(d.action==='egg-dot'&&dots<b) dots++;
      else if(d.action==='undo-dot'&&dots) dots--;
      else return;
      return report('',dots===b?'check-eggs':'egg-dot');
    }
    if(phase==='place'&&d.action==='place-gem') {
      if(++moved===b) phase='total';
      return report(state.stage==='guided'&&moved<b?(a+moved)+' gems so far.':'',phase==='total'?'instruction':'place-gem');
    }
  }
  function drop(d,target) {
    if(target!=='ten') return;
    if(d.answer!==undefined) answer(Number(d.answer));
    else if(d.action==='place-gem') handle({dataset:d});
  }
  return {reset,teachingArt,prompt,board,answer,handle,drop,hint:()=>report(clue(),'hint')};
}
