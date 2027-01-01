import { treasureGate } from './treasure-gate.js';

function frame(start, added, eggs, active, counting = false) {
  const name = eggs ? 'egg' : 'gem';
  const piece = eggs ? '🥚' : '💎';
  const total = start + added.size;
  const cells = Array.from({ length: 10 }, (_, i) => {
    if (i < start || added.has(i)) return `<span class="${i < start ? 'given' : 'new'}">${piece}</span>`;
    if (counting) return `<span class="gem-gap" style="--step:${i-start}">${i-start+1}</span>`;
    return active ? `<button id="gap-${i}" data-gap="${i}" data-basket="gap-${i}" aria-label="Put one ${name} in space ${i+1}">+</button>` : '<span></span>';
  });
  return `<div class="treasure-grid${eggs?' egg-carton':''}${counting?' count-gaps':''}" role="group" aria-label="Box with ${total} ${name}s">${cells.join('')}</div>`;
}

function example(scene) {
  if (scene==='ten') return `<div class="meet-ten"><b>10</b> ten</div>
    ${frame(10,new Set(),false,false)}<strong class="gate-label">5 and 5 make 10</strong>`;
  if (scene==='count') return `${frame(6,new Set(),false,false,true)}
    <strong class="gate-label gem-reveal">4 empty spaces. We need 4 more gems!</strong>`;
  const last = scene==='last';
  const start = last ? 9 : 6;
  return `${last?'':treasureGate(false)}${frame(start,new Set(),false,false)}
    <div class="gem-ruler">${Array.from({length:11-start},(_,i)=>`<b>${start+i}</b>`).join('<span>→</span>')}</div>
    <strong class="gate-label" role="status">${start} gems</strong>`;
}

function playExample(root) {
  const last = root.dataset.gemDemo === 'last';
  const start = last ? 9 : 6;
  const cells = root.querySelectorAll('.treasure-grid span');
  const steps = root.querySelectorAll('.gem-ruler b');
  const label = root.querySelector('.gate-label');
  const gate = root.querySelector('.gem-gate');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n) {
    if (!root.isConnected) return;
    if (n>start) {
      const cell = cells[n-1];
      cell.className = 'new';
      cell.textContent = '💎';
      cell.parentElement.setAttribute('aria-label',n+' gems');
      if (!reduced) cell.animate([{transform:'translateY(-28px)',opacity:0},{transform:'none',opacity:1}],{duration:380});
    }
    steps.forEach((step,i)=>step.classList.toggle('current',i===n-start));
    label.textContent = n===10 ? (last?'9 and 1 make 10!':'6 and 4 make 10!') : n+' gems';
    if (n===10) gate?.classList.add('unlocked');
    else if (reduced) show(n+1);
    else setTimeout(()=>show(n+1),n===start?1500:950);
  }
  show(start);
}

export function createTreasure({ activity, lesson, state, task, choices, report, error, finishRound }) {
  const added = new Set();
  let filling, counting;

  function teachingArt(scene) {
    return `<div data-gem-demo="${scene}">${example(scene)}</div>`;
  }
  function afterRender() {
    const demo = activity.querySelector('[data-gem-demo]');
    if (demo?.querySelector('.gem-ruler')) playExample(demo);
  }
  function prompt() {
    const { speech } = lesson();
    return task().eggs ? (filling ? speech.eggs : speech.carton) : (filling ? speech.fill : speech.predict);
  }
  function board() {
    const { start, eggs, options } = task();
    const done = state.roundDone;
    const count = start+added.size;
    const title = eggs ? '<strong class="gate-label">A box for 10 eggs</strong>' : treasureGate(done);
    const tally = !done && state.stage==='guided' ?
      `<strong class="gem-tally">${count} gems · ${filling ? (10-count)+' more to go' : 'How many more?'}</strong>` : '';
    return `<section class="gem-game">${title}${tally}
      ${frame(start,added,eggs,filling && !done,counting)}
      ${done ? `<strong class="gate-label">${start} and ${10-start} make 10</strong>`
        : filling ? `<button class="quiet" id="gem" data-action="gem" data-drag-icon="${eggs?'🥚':'💎'}">${eggs?'🥚':'💎'} Add one</button>`
        : choices(options)}</section>`;
  }
  function answer(n) {
    if (filling || state.roundDone) return;
    const {start,eggs} = task();
    if (n !== 10-start) {
      counting = true;
      return error(n===start ? `You found ${start} ${eggs?'eggs':'gems'}! Now count the empty spaces.`
        : n<10-start ? 'Some spaces would still be empty. Count the spaces that light up.'
          : 'That’s too many. Count just the empty spaces.', 'answer-'+n);
    }
    counting = false;
    filling = true;
    report('Yes! You need ' + n + ' more.', 'gem');
  }
  function put(i) {
    if (!filling || state.roundDone || !Number.isInteger(i) || i < task().start || i >= 10 || added.has(i)) return;
    added.add(i);
    const count = task().start + added.size;
    if (count === 10) return finishRound(task().eggs ? 'Ten eggs fill the box!' : 'Ten gems opened the gate!');
    report(state.stage==='guided' ? 'Keep going!' : count+' so far. Add '+(10-count)+' more.', 'gem');
  }
  function handle({ dataset }) {
    if (dataset.action === 'gem') {
      let i = task().start;
      while (added.has(i)) i++;
      put(i);
    } else if (dataset.gap !== undefined) put(Number(dataset.gap));
  }
  function drop(source, target) {
    if (source.action === 'gem' && target.startsWith('gap-')) put(Number(target.slice(4)));
  }
  function hint() {
    counting = !filling;
    report(filling ? 'Tap a plus sign to fill one space.' : 'Count the empty spaces. Each needs one more.', 'hint');
  }
  return { teachingArt, afterRender, prompt, board, answer, handle, drop, hint, reset() { filling = counting = false; added.clear(); } };
}
