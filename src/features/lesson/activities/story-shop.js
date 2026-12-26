import { lineCards } from './number-line.js';

const wrap=body=>'<section class="first-sums story-shop">'+body+'</section>';
const toys={cars:'🚗',bears:'🧸',balls:'⚽'};
function group(icon,n,i) {
  return `<span class="sum-tiles colour-${i}">${('<span>'+icon+'</span>').repeat(n)}</span>`;
}
const labels='<div class="sum-parts"><strong>At first</strong><strong>More join</strong></div>';
const pair=(icon,a,b)=>'<div class="sum-parts">'+group(icon,a,0)+group(icon,b,1)+'</div>';
const sum=text=>'<strong class="ten-sum">'+text+'</strong>';
function teachingArt(scene) {
  const pond=pair('🦆',4,3);
  const dots=pair('●',4,3);
  return wrap({
    pond:'<strong>In the pond · Coming to join</strong>'+pond,
    join:'<strong>In the pond</strong><div class="story-pond">'+group('🦆',4,0)+group('🦆',3,1)+'</div>',
    draw:pond+dots,
    sign:dots+sum('4 + 3 = ?'),
    seven:dots+sum('4 + 3 = 7'),
    picture:labels+pair('🧸',2,3)+sum('2 + 3 = 5'),
    toys:pair('🚗',3,1)+pair('●',3,1)+sum('3 + 1 = 4'),
  }[scene]);
}

export function createStoryShop({task,state,error,report,finishRound}) {
  let phase,toy,dots,place;
  function reset() {
    phase=task().kind==='match'?'match':task().kind==='picture'?'setting':'choose';
    place=null;
    toy=null;
    dots=[0,0];
  }
  function story() {
    const {a,b}=task();
    if(place) return `There are ${a} rabbits ${place}. Then ${b} more hop in.`;
    return task().story??`My shop has ${a} ${toy}. I get ${b} more ${toy}.`;
  }
  function prompt() {
    const {a,b}=task();
    if(phase==='setting') return 'Make up a story about these rabbits. Where are they? Choose a place.';
    if(phase==='match') return story()+' Which picture shows both groups?';
    if(phase==='why') return 'What does the group on the right show?';
    if(phase==='choose') return 'Make a toy shop story for '+a+' plus '+b+'. Choose a toy to sell.';
    if(phase==='draw') return story()+' Tap each box to draw one dot for each toy.';
    if(phase==='sign') return 'Tell the story out loud. Which sign shows what happened?';
    return 'How many are there altogether? Finish the number sentence.';
  }
  function spokenPrompt() {
    return ['why','sign','total'].includes(phase)?story()+' '+prompt():prompt();
  }
  function sketch() {
    return '<div class="sum-parts">'+dots.map((n,i)=>`<div class="sum-sketch">
      <strong>${i?'New toys':'At first'}</strong>
      <button class="draw-part" id="story-dot-${i}" data-ink="${i}" aria-label="${i?'New toys':'At first'}, ${n} dots">${n?group('●',n,i):'Draw here'}</button>
      <button class="quiet" data-rub="${i}" aria-label="Undo a dot in box ${i+1}" ${n?'':'disabled'}>Undo</button></div>`).join('')+
      '</div><button class="primary" data-action="check-story">Check my dots</button>';
  }
  function board() {
    const {a,b,icon}=task();
    if(phase==='setting') return wrap(labels+pair(icon,a,b)+
      '<button class="quiet" data-place="garden">🌷 In the garden</button><button class="quiet" data-place="park">🌳 In the park</button>');
    if(phase==='match') {
      const pics=[[a,b],[a+1,b-1]];
      if(a%2) pics.reverse();
      return wrap(labels+pics.map(([first,more])=>`<button class="quiet story-option" data-picture="${first}" aria-label="${first} at first and ${more} more">${pair(icon,first,more)}</button>`).join(''));
    }
    if(phase==='choose') return wrap(sum(a+' + '+b+' = ?')+'<div class="sum-tools">'+
      Object.entries(toys).map(([name,pic])=>`<button class="quiet" data-toy="${name}">${pic} ${name}</button>`).join('')+'</div>');
    if(phase==='draw') return wrap(sum(a+' + '+b+' = ?')+sketch());
    let html='<strong>'+story()+'</strong>'+pair(icon||toys[toy],a,b);
    if(phase==='why') {
      const labels=['The first group','The group that joined'];
      const reasons=labels.map((label,i)=>`<button class="quiet" data-why="${i}">${label}</button>`);
      return wrap(html+(a%2?reasons.reverse():reasons).join(''));
    }
    if(toy) html+=pair('●',a,b);
    html+='<div data-basket="story">'+sum(a+(phase==='sign'?' ? ':' + ')+b+' = '+(state.roundDone?a+b:'?'))+'</div>';
    if(state.roundDone) return wrap(html);
    if(phase==='sign') return wrap(html+'<div class="sum-tools">'+['+','−'].map((sign,i)=>
      `<button class="number" data-symbol="${sign}" data-drag-icon="${sign}" aria-label="${i?'Minus':'Plus'}">${sign}</button>`).join('')+'</div>');
    const n=a+b;
    return wrap(html+lineCards(n%2?[n-1,n+1,n]:[n,n-1,n+1]));
  }
  function clue() {
    const {a,b}=task();
    if(phase==='setting') return 'Choose either place. Tell someone how many rabbits came to join the first group.';
    if(phase==='match') return 'Look for '+a+' in blue and '+b+' in yellow.';
    if(phase==='why') return 'The blue group was here first. What happened next?';
    if(phase==='choose') return 'Pick any toy. Use it for both groups.';
    if(phase==='draw') return 'Draw '+a+' dots on the left and '+b+' on the right.';
    if(phase==='sign') return 'More joined. Use the sign that puts two groups together.';
    return 'Start at '+a+'. Count on once for each picture in yellow.';
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    const {a,b}=task();
    if(phase==='setting'&&['garden','park'].includes(d.place)) {
      place='in the '+d.place;
      phase='sign';
    } else if(phase==='match'&&d.picture) {
      if(Number(d.picture)!==a) return error(clue(),'instruction');
      phase='why';
    } else if(phase==='why'&&d.why) {
      if(d.why!=='1') return error(clue(),'instruction');
      phase='sign';
    } else if(phase==='choose'&&Object.hasOwn(toys,d.toy)) {
      toy=d.toy;
      phase='draw';
    } else if(phase==='draw') {
      const i=Number(d.ink??d.rub);
      if(i===0||i===1) {
        dots[i]=Math.max(0,Math.min(10,dots[i]+(d.ink===undefined?-1:1)));
        return report('','story-dot-'+i);
      }
      if(d.action!=='check-story') return;
      const wrong=[a,b].findIndex((n,j)=>dots[j]!==n);
      if(wrong!==-1) return error('Look at the '+(wrong?'right':'left')+' box. '+
        (dots[wrong]>[a,b][wrong]?'Tap Undo to remove a dot.':'Draw one dot for each toy.'),'story-dot-'+wrong);
      phase='sign';
    } else if(phase==='sign'&&d.symbol) {
      if(d.symbol!=='+') return error(clue(),'instruction');
      phase='total';
    } else return;
    report('','instruction');
  }
  function answer(n) {
    if(state.roundDone||phase!=='total') return;
    if(n!==task().a+task().b) return error(clue(),'answer-'+n);
    finishRound(task().a+' plus '+task().b+' makes '+n+'!');
  }
  function drop(d,target) {
    if(target!=='story') return;
    if(d.symbol) handle({dataset:d});
    if(d.answer!==undefined) answer(Number(d.answer));
  }
  return {reset,prompt,spokenPrompt,board,teachingArt,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
