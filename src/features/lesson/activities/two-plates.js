import { animatePlates, seatBus, tryModel, drawing, bindPads } from "./plate-models.js";
const icons = { strawberry:'🍓', car:'🚗', apple: '🍎', mango: '🥭', bear: '🧸', block: '🟦' };

function pieces(kind, count, side, movable) {
  const icon = kind === 'block' ? '<i class="bond-cube"></i>' : icons[kind];
  return Array.from({ length: count }, (_, i) => movable
    ? `<button data-piece="${side}" data-drag-icon="${icons[kind]}"
        aria-label="Move ${kind} ${i + 1} from the ${side ? 'orange' : 'blue'} plate">${icon}</button>`
    : `<span aria-hidden="true">${icon}</span>`).join('');
}

export function bondPicture(t, left, { movable = false, covered = false, reveal = false } = {}) {
  const { total, kind } = t;
  const right = total - left;
  const bus = kind === 'seat';
  const cubes = Array.from({ length: total }, (_, i) =>
    `<i class="bond-cube ${i < left ? 'blue' : 'orange'}"></i>`).join('');
  const top = `<div class="bond-total">${bus ? '🚌 Seats' : 'Whole'} <b>${total}</b></div>
    ${covered ? '' : `<div class="bond-bar" aria-hidden="true">${cubes}</div>`}`;
  const areas = [left, right].map((count, side) => {
    const hidden = side === 1 && covered;
    const colour = side ? 'orange' : 'blue';
    const name = t.names?.[side] ?? (bus ? (side ? 'Empty' : 'Taken') : 'Part');
    const content = bus ? (side ? '💺' : '🧒').repeat(count) : pieces(kind, count, side, movable);
    return `<div class="bond-group ${colour}" ${movable ? 'data-basket="' + side + '"' : ''}>
      <div class="bond-plate ${hidden ? 'covered' : ''} ${side && reveal ? 'peek' : ''}">
        ${hidden ? '<strong>?</strong>' : content}
      </div>
      <span>${name} <b>${hidden ? '?' : count}</b></span>
    </div>`;
  }).join('');
  return `<div class="bond-board ${bus ? 'bond-bus' : ''}">${top}
    <div class="bond-fork" aria-hidden="true"></div>
    <div class="bond-parts">${areas}</div></div>`;
}

export function summary(left, total) {
  return `<span class="bond-sum"><b>${left}</b> and <b>${total - left}</b> make ${total}</span>`;
}

export function createTwoPlates({ activity, lesson, task, state, report, error, finishRound, choices }) {
  let left, covered, guess, changed;
  const found = new Set();
  const marks = [];

  function teachingArt(scene) {
    if (scene === 'whole') return `<div class="plate-whole">
      <div>${[1,2,3,4,5].map(n=>`<span style="--i:${n}">🥭<b>${n}</b></span>`).join('')}</div>
      <strong>5 mangoes in all</strong></div>`;
    if (scene === 'hide') return `<div class="plate-predict">
      ${bondPicture({total:4,kind:'mango'},2,{covered:true})}
      <div class="mini-actions">${[0,1,2,3,4].map(n=>`<button class="quiet" data-predict="${n}">${n}</button>`).join('')}</div>
      <div role="status">Start at 2. Count up to 4. Lift a finger for each number you say.</div></div>`;
    const n = scene === 'parts' ? 2 : 1;
    return `<div data-plate-demo="${scene}">${bondPicture({total:5,kind:'mango'},n)}
      ${summary(n,5)}<div class="plate-note">${n===2?'One block for each mango.':'Yes! We still have 5.'}</div></div>`;
  }

  function reset() {
    left = task().left;
    covered = task().mode === 'hidden';
    guess = changed = null;
    marks.length = 0;
    found.clear();
    if (task().mode === 'explore') found.add(left);
  }

  function direction() {
    const moreBlue = [...Array(6).keys()].some(n=>n>left && !found.has(n));
    return moreBlue ? 'Move one mango from the orange plate to the blue plate.' : 'Move one mango from the blue plate to the orange plate.';
  }

  function prompt() {
    const t = task();
    if (t.mode === 'draw') return t.instruction;
    if (t.mode === 'explore') return direction() + (found.size === 1 ? ' Tap it or drag it.' : '');
    if (t.mode === 'split') {
      if (covered) return 'There are 4 ' + t.kind + 's in all. How many are under the cover?';
      if (found.size) return 'Make 4 another way. Move one ' + t.kind + '. Then tap Save.';
    }
    return lesson().speech['bond-' + t.line];
  }

  function spokenPrompt() {
    if (task().mode === 'explore') return lesson().speech['bond-explore'];
    return prompt();
  }

  function board() {
    const t = task();
    const ready = !state.roundDone;
    if (t.mode === 'draw') return drawing(marks,!ready) + (ready?'':summary(left,4));
    const picture = t.kind === 'seat' ? seatBus(t.total,left,ready && covered)
      : bondPicture(t,left,{movable:ready && !covered,covered:ready && covered});
    const results = [...found].sort((a,b)=>a-b).map(n => summary(n,t.total)).join('');
    const progress = found.size ? `<div class="bond-list"><strong>${found.size} of ${t.mode==='explore'?6:2} ways</strong>${results}</div>` : '';
    if (!ready) return picture + (progress || summary(left,t.total));
    if (covered) return picture + choices(Array.from({length:t.total+1},(_,i)=>i))
      + (guess === null ? '' : tryModel(left,guess,t.total)) + progress;
    if (t.mode === 'explore') return picture + progress;
    return picture + `<button class="primary" data-action="save-parts" id="save-parts">${t.mode==='empty'?'Check':'Save'}</button>` + progress;
  }

  function afterRender() {
    const prediction = activity.querySelector('.plate-predict');
    if (prediction) {
      const play = activity.querySelector('[data-action="guided"]');
      play.disabled = true;
      prediction.onclick = e=>{
        const choice = e.target.closest('[data-predict]');
        if (!choice) return;
        const n = Number(choice.dataset.predict);
        if (n !== 2) {
          prediction.querySelector('[role=status]').innerHTML = tryModel(2,n,4);
          return;
        }
        prediction.innerHTML = bondPicture({total:4,kind:'mango'},2) +
          '<div role="status">Yes! Count on from 2. Say 3, then 4. That’s 2 more mangoes!</div>';
        play.disabled = false;
      };
      return;
    }
    const demo = activity.querySelector('[data-plate-demo]');
    if (demo) return animatePlates(demo);
    if (state.stage !== 'guided' && state.stage !== 'check') return;
    if (task().mode === 'draw') return bindPads(activity,addMark);
    if (changed != null && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const cube = activity.querySelectorAll('.bond-bar i')[changed];
      cube?.animate([{backgroundColor:changed<left?'#ed862e':'#287dcc',transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:500});
      changed = null;
    }
  }

  function addMark(side,mark) {
    if (state.roundDone || task().mode !== 'draw') return;
    if (marks.length >= 4) return report('You have 4 marks. Tap Check or Undo.', 'instruction');
    const onPlate = marks.filter(m=>m.side===side);
    if (!mark || (!mark.path && onPlate.some(m=>Math.hypot(m.x-mark.x,m.y-mark.y)<20))) {
      const [x,y] = [[40,36],[88,36],[40,76],[88,76]].find(([x,y])=>onPlate.every(m=>Math.hypot(m.x-x,m.y-y)>=20));
      mark = {x,y};
    }
    marks.push({side,...mark});
    report('', 'instruction');
  }

  function drop({ piece }, target) {
    if (state.roundDone || covered || !['0','1'].includes(piece) || String(1-Number(piece)) !== target) return;
    const t = task();
    const next = left + (piece === '0' ? -1 : 1);
    if (next < 0 || next > t.total) return;
    changed = Math.min(left,next);
    left = next;
    if (t.mode === 'explore') {
      found.add(left);
      if (found.size === 6) return finishRound('All six ways! Each time there are 5 mangoes.');
    }
    report('', 'instruction');
  }

  function handle({ dataset }) {
    if (state.roundDone || covered) return;
    if (dataset.pad !== undefined) return addMark(Number(dataset.pad));
    if (dataset.action === 'undo-dot') {
      marks.pop();
      return report('', 'instruction');
    }
    if (dataset.action === 'check-dots') {
      if (marks.length < 4) return report('Count your marks. Draw one more.', 'instruction');
      left = marks.filter(m=>m.side===0).length;
      if (!left || left===4) return report('One plate is empty. Tap Undo. Draw on the empty plate.', 'instruction');
      return finishRound(left+' and '+(4-left)+' make 4!');
    }
    if (dataset.piece !== undefined) return drop(dataset,dataset.piece==='0'?'1':'0');
    if (dataset.action !== 'save-parts') return;
    if (task().mode === 'empty') {
      if (left !== 0) return report('Move each block from the blue plate to the orange plate.', 'save-parts');
      return finishRound('The blue plate is empty. Zero and two make two!');
    }
    if (found.has(left)) return report('You found that way already. Move one to the other plate.', 'save-parts');
    covered = true;
    report('', 'instruction');
  }

  function answer(n) {
    if (!covered || state.roundDone) return;
    const t = task();
    if (n !== t.total-left) {
      guess = n;
      return error(n+left>t.total ? 'Too many. Try a smaller number.' : 'Too few. Try a bigger number.', 'answer-'+n);
    }
    covered = false;
    guess = null;
    if (t.mode === 'split') {
      found.add(left);
      if (found.size < 2) return report('Yes! '+left+' and '+n+' make four.', 'instruction');
      return finishRound('You made four in two different ways!');
    }
    return finishRound(t.kind === 'seat' ? 'Yes! Three seats are taken and two are empty.' :
      left+' and '+n+' make '+t.total+'!');
  }

  function hint() {
    const t = task();
    if (covered) return report(left===t.total ? 'You can see them all. How many are left to hide?' :
      'Start at '+left+'. Count up to '+t.total+'. Raise one finger for each number you say.', 'hint');
    if (t.mode === 'draw') return report('Try 2 dots on each plate.', 'hint');
    if (t.mode === 'explore') return report('You can leave a plate empty. '+direction(), 'hint');
    return report(t.mode==='empty'?'Leave the blue plate empty.':'Move one to the other plate. Then tap Save.', 'hint');
  }
  return { teachingArt, reset, prompt, spokenPrompt, board, afterRender, handle, drop, answer, hint };
}
