import { days } from '../../../curriculum/grade-1-maths/routines.js';

const panel = content => '<div class="fm-panel time-story">'+content+'</div>';
const day = n => days[(n+7)%7];
const button = (n,label,attrs='') => `<button class="quiet" id="answer-${n}" data-answer="${n}" ${attrs}>${label}</button>`;
const iconLabel = label => label.replace(/^(\S+)\s?(.*)$/u,(all,icon,text)=>/\p{Extended_Pictographic}/u.test(icon)?'<span aria-hidden="true">'+icon+'</span>'+text:all);
const cards = items => '<div class="time-cards">'+items.map((s,i)=>
  '<div class="time-tile'+(s==='?'?' time-gap':'')+'"><small>'+(i+1)+'</small>'+iconLabel(s)+'</div>').join('')+'</div>';
function hops(start,steps){
  const count=Math.abs(steps);
  return '<div class="time-hops">'+Array.from({length:count+1},(_,i)=>
    '<div><b>'+(i===0?'Start':i)+'</b>'+day(start+i*Math.sign(steps))+(i===count?' 🐸':'')+'</div>').join('')+'</div>';
}
export function createEverydayMaths({ state, task, report, error, finishRound }) {
  let placed,progress,phase;
  function reset(){
    placed=[];
    progress=0;
    phase=task().kind;
  }
  function prompt(){
    const t=task();
    if(phase==='pick')return t.prompt;
    if(phase==='sequence'){
      if(placed.length)return 'What comes after '+t.options[placed.at(-1)].replace(/^\S+ /,'')+'? Tap a card or drag it to the next space.';
      const instruction=t.story?'Arrange the pictures from first to last.':'Arrange the days in order. Start with Monday.';
      return instruction+' Tap a card or drag it to the next space.';
    }
    if(phase==='hops')return 'Follow Pip for one week. Tap the next day or drag Pip there.';
    const question=t.steps===7?'What day will it be one week later?':t.steps===1?'What day is tomorrow?':'What day was yesterday?';
    return 'Today is '+day(t.start)+'. '+(t.story?t.story+' ':'')+question+' Tap a day or drag Pip there.';
  }
  function spokenPrompt(){
    const t=task();
    return (t.kind==='sequence'&&t.story?t.story+' ':'')+prompt();
  }
  function board(){
    const t=task();
    const done=state.roundDone;
    if(phase==='pick'){
      const items=done?t.items.map(s=>s==='?'?t.options[t.right]:s):t.items;
      const scene=items.length===1?'<div class="time-scene">'+items[0]+'</div>':cards(items);
      return panel(scene+(done?'<strong>'+t.options[t.right]+'</strong>':'<div class="fm-actions">'+t.options.map((s,i)=>button(i,s)).join('')+'</div>'));
    }
    if(phase==='sequence'){
      const filled=placed.map(i=>t.options[i]);
      const space=done?'':'<div class="time-gap" data-basket="next">'+(placed.length+1)+' · '+(placed.length?'Next':'First')+'</div>';
      const choices=t.options.map((s,i)=>placed.includes(i)?'':button(i,s,'data-drag-icon="'+s+'"')).join('');
      return panel((t.story?'<strong>'+t.story+'</strong>':'')+(filled.length?cards(filled):'')+space+'<div class="fm-actions">'+choices+'</div>');
    }
    if(done)return panel(hops(t.start,t.steps));
    const here=day(t.start+progress);
    const frog='<div class="time-pip" data-drag-icon="🐸" data-pip="yes">🐸 '+here+'</div>';
    const path=phase==='hops'?'<strong>'+progress+' of 7 hops</strong>':'';
    return panel(path+frog+'<div class="fm-actions time-days">'+days.map((s,i)=>button(i,s,'data-basket="day-'+i+'"')).join('')+'</div>');
  }
  function clue(){
    const t=task();
    if(t.clue)return t.clue;
    if(t.kind==='sequence')return t.story?'Follow the story above the cards. Which picture comes next?':
      (placed.length?'Say the days aloud. What comes after '+days[placed.length-1]+'?':'Look for Monday.');
    if(phase==='hops')return 'Move forward one day. After Sunday comes Monday.';
    return t.steps===7?'Seven hops bring Pip back to the same day of the week.':t.steps===1?'Go forward one day. Sunday is followed by Monday.':'Go back one day. Sunday comes just before Monday.';
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    const miss=()=>error(clue(),'answer-'+n);
    if(phase==='pick')return n===t.right?finishRound('Yes! '+t.options[n]+'.'):miss();
    if(phase==='sequence'){
      if(placed.includes(n))return;
      if(n!==t.order[placed.length])return miss();
      placed.push(n);
      if(placed.length<t.order.length)return report('','instruction');
      return finishRound(t.story?'You put the story in order!':'Seven days make one week!');
    }
    if(phase==='hops'){
      if(days[n]!==day(t.start+progress+1))return miss();
      progress++;
      if(progress<7)return report('','instruction');
      return finishRound('Seven hops! It is '+day(t.start)+' again.');
    }
    if(days[n]!==day(t.start+t.steps))return miss();
    if(t.steps===7&&state.stage==='guided'){
      phase='hops';
      return report('Let’s count the hops together.','instruction');
    }
    return finishRound(t.steps===7?'One week later it is '+days[n]+' again.':(t.steps===1?'Tomorrow is ':'Yesterday was ')+days[n]+'.');
  }
  function drop(source,target){
    if(phase==='sequence'&&target==='next'&&source.answer!==undefined)answer(Number(source.answer));
    if(source.pip==='yes'&&/^day-[0-6]$/.test(target))answer(Number(target.slice(4)));
  }
  return {reset,prompt,spokenPrompt,board,answer,drop,hint:()=>report(clue(),'hint'),
    teachingArt:scene=>panel(scene.items?cards(scene.items):hops(scene.start,scene.steps))};
}
