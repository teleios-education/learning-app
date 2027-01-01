import { bondPicture, summary } from './two-plates.js';
import { captureParts, animateParts } from './part-motion.js';

const picture = (...args) => `<div class="big-parts">${bondPicture(...args)}</div>`;

function countOn(left,total) {
  return `<div class="parts-count">Start at ${left}. Count on to ${total}.
    <div>${Array.from({length:total-left},(_,i)=>
      `<span style="--step:${i}"><b>${left+i+1}</b>${i+1} more</span>`).join('')}</div></div>`;
}

function pattern(t,left,found) {
  const pairs = Array.from({length:t.total+1},(_,i)=>t.total-i).filter(i=>found.has(i));
  return `<div class="pair-book"><strong>${found.size} of ${t.total+1} ways</strong>
    <div class="pair-list">${pairs.map(i=>`<div class="${i===left?'here':''}">${summary(i,t.total)}</div>`).join('')}</div></div>`;
}

export function createNumberParts({ activity,state,task,lesson,choices,report,error,finishRound,saveMission }) {
  let left, guess, paused, help, motion, swap, asking;
  const found = new Set();

  function reset() {
    left = task().mode==='story' ? 0 : task().left;
    found.clear();
    if (task().mode==='all') found.add(left);
    guess = motion = null;
    paused = help = swap = asking = false;
  }
  function practiceSnapshot() {
    return {left,pairs:[...found],asking};
  }
  function restorePractice(saved) {
    const t = task();
    const valid = n=>Number.isInteger(n) && n>=0 && n<=t.total;
    if (!saved || !valid(saved.left) || !Array.isArray(saved.pairs) || !saved.pairs.every(valid)) return;
    if (['all','empty','story'].includes(t.mode)) left=saved.left;
    if (t.mode==='all') saved.pairs.forEach(n=>found.add(n));
    asking = t.mode==='story' && left===t.left && saved.asking===true;
  }
  function teachingArt(scene) {
    return `<div data-parts-demo="${scene.key}">${picture(scene,scene.from)}${summary(scene.from,scene.total)}</div>`;
  }
  function afterRender() {
    const demo = activity.querySelector('[data-parts-demo]');
    if (demo) {
      const scene = lesson().teaching[state.round].scene;
      if (scene.from===scene.left) return;
      function play() {
        if (!demo.isConnected) return;
        const before = captureParts(demo);
        demo.innerHTML = picture(scene,scene.left)+summary(scene.left,scene.total)+
          `<p class="parts-note">${scene.key==='swap'?'Blue and orange changed places.':'One fewer on blue. One more on orange.'}</p>`;
        animateParts(demo,before,scene.key==='swap',1300);
      }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) play();
      else setTimeout(play,1600);
      return;
    }
    if (motion) {
      animateParts(activity,motion,swap);
      motion = null;
    }
  }
  const atBreak = ()=>task().breakAfter && !state.alternate;
  function breakControls() {
    if (!atBreak()) return '';
    return `<button class="primary" data-action="continue" id="continue">${paused?'Resume':'Keep learning'}</button>
      ${paused?'':'<button class="quiet" data-action="rest">Take a break</button>'}`;
  }
  function donePrompt() {
    if (paused) return 'Time for a break!';
    if (atBreak()) return 'You finished the challenge for '+task().total+'!';
  }
  function prompt() {
    if (guess!==null) return 'One block moved. How many are on each plate now?';
    if (task().mode==='story') {
      return asking ? task().question : task().text+' Tap or drag each picture.';
    }
    return task().text;
  }
  function spokenPrompt() {
    if (task().mode==='all' && task().kind==='block') return lesson().speech.exploreParts;
    return prompt();
  }
  function board() {
    const t=task();
    if (paused) return '<strong>Your place is saved on this device.</strong>';
    const ready=!state.roundDone;
    const heading=state.alternate ? '' : `<strong class="parts-heading">Challenge ${t.total-5} of 5 · Make ${t.total}</strong>`;
    const art=heading+picture(t,left,{
      movable:ready && !asking && ['all','empty','story'].includes(t.mode),
      covered:ready && (asking || t.mode==='hidden'),
    });
    if (t.mode==='all') {
      return art+(ready?`<button class="quiet" id="swap-parts" data-action="swap-parts" ${left*2===t.total?'disabled':''}>Swap groups</button>`:'')+pattern(t,left,found);
    }
    if (!ready) return art+summary(left,t.total);
    if (t.mode==='predict') {
      return art+`<div class="mini-actions">${t.options.map(n=>
        `<button id="answer-${n}" data-answer="${n}" class="quiet">${summary(n,t.total)}</button>`).join('')}</div>`+
        (guess!==null?`<div class="parts-contrast">Your choice ${summary(guess,t.total)}<br>After the move ${summary(t.left-1,t.total)}</div>`:'');
    }
    if (t.mode==='hidden' || asking) {
      const n=t.total-left;
      return art+choices(t.options ?? [n-1,n+1,n])+(help?countOn(left,t.total):'');
    }
    return art+'<button id="check-parts" data-action="check-parts" class="primary">Check</button>';
  }
  function move(next,swapping=false) {
    const t=task();
    if (state.roundDone || asking || !['all','empty','story'].includes(t.mode) || next<0 || next>t.total) return;
    motion = captureParts(activity);
    swap = swapping;
    const more = next>left;
    left=next;
    if (t.mode!=='all') {
      saveMission?.(false);
      return report('', 'instruction');
    }
    const duplicate=found.has(left);
    found.add(left);
    if (found.size===t.total+1) return finishRound('You found every way to make '+t.total+'!');
    saveMission?.(false);
    if (duplicate) return report('You found that way already. '+nextMove(), 'instruction');
    report(swapping ? 'The groups changed places. We still have '+t.total+'!'
      : more?'One more on blue. One fewer on orange.':'One fewer on blue. One more on orange.', 'instruction');
  }
  function nextMove() {
    const missing=Array.from({length:task().total+1},(_,i)=>i).filter(i=>!found.has(i))
      .sort((a,b)=>Math.abs(a-left)-Math.abs(b-left))[0];
    return missing<left?'Move one from blue to orange.':'Move one from orange to blue.';
  }
  function drop({piece},target) {
    if (piece==='0' && target==='1') move(left-1);
    if (piece==='1' && target==='0') move(left+1);
  }
  function handle({dataset:d}) {
    const t=task();
    if (state.roundDone) {
      if (d.action==='rest' && atBreak()) { paused=true; report('','continue'); }
      return;
    }
    if (d.piece!==undefined) return drop(d,d.piece==='0'?'1':'0');
    if (d.action==='swap-parts' && t.mode==='all') return move(t.total-left,true);
    if (d.action!=='check-parts') return;
    if (t.mode==='story') {
      if (left!==t.left) return error('Blue has '+left+'. Move '+Math.abs(t.left-left)+
        (left<t.left?' more to blue.':' back to orange.'),'check-parts');
      asking=true;
      saveMission?.(false);
      return report('','instruction');
    }
    if (t.mode!=='empty') return;
    if (left!==0 && left!==t.total) return error('Choose one plate. Move everything off it.', 'check-parts');
    finishRound('One plate has 10. The other has zero!');
  }
  function answer(n) {
    if (state.roundDone) return;
    const t=task();
    if (t.mode==='predict') {
      if (guess===null) {
        motion=captureParts(activity);
        left=t.left-1;
      }
      if (n!==left) {
        guess=n;
        return error('Look at the plates now. Choose the pair you see.', 'answer-'+n);
      }
      return finishRound('We moved one block. There are still '+t.total+'!');
    }
    if (t.mode!=='hidden' && !asking) return;
    if (left+n!==t.total) {
      help=true;
      return error('Count the steps. How many more did you need?', 'answer-'+n);
    }
    const result = t.mode==='story' ? (t.names[1]==='Box' ? n+' toys are in the box. ' : 'Her '+t.names[1].toLowerCase()+' gets '+n+'. ') : '';
    finishRound(result+left+' and '+n+' make '+t.total+'!');
  }
  function hint() {
    const t=task();
    if (t.mode==='hidden'||asking) {
      help=true;
      return report('Lift one finger for each step.', 'hint');
    }
    report({all:nextMove(),empty:'Move everything to the blue plate.',
      story:'Tap the pictures on orange to move them to blue.',
      predict:'Blue will have one fewer. Orange will have one more.'}[t.mode], 'hint');
  }
  return {teachingArt,afterRender,reset,practiceSnapshot,restorePractice,breakControls,donePrompt,
    board,prompt,spokenPrompt,handle,drop,answer,hint};
}
