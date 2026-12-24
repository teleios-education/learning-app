import { toyPark } from './toy-park.js';

const bird = `<svg class="nest-bird" viewBox="0 0 100 90" aria-hidden="true">
  <path d="M37 68v12h9m11-14v14h9" fill="none" stroke="#984f22" stroke-width="5" stroke-linecap="round"/>
  <path d="M24 50Q17 4 59 12Q87 16 81 53Q78 81 39 73L7 65L1 46Z" fill="#418be5" stroke="#26599b" stroke-width="3"/>
  <ellipse cx="60" cy="56" rx="19" ry="16" fill="#d9faff"/>
  <path d="M49 46Q37 33 12 56Q38 72 49 46" fill="#265fc2"/>
  <path d="M78 32L98 41L78 47Z" fill="#ffa418"/>
  <circle cx="64" cy="32" r="6" fill="#282049"/><circle cx="66" cy="30" r="2" fill="white"/>
  <ellipse cx="61" cy="43" rx="6" ry="3" fill="#ffb5a4"/>
</svg>`;

const egg = `<svg class="play-toy" viewBox="0 0 44 54" aria-hidden="true">
  <path d="M22 2C11 2 2 24 2 33a20 19 0 0 0 40 0C42 24 33 2 22 2Z" fill="#fff6d8" stroke="#a9602b" stroke-width="3"/>
  <path d="M9 34Q8 44 22 48Q40 48 38 27Q31 43 9 34" fill="#ffdda6"/>
  <g fill="#cc884e"><circle cx="17" cy="21" r="2"/><circle cx="28" cy="28" r="2.5"/><circle cx="13" cy="31" r="2"/></g>
</svg>`;

const twigs = `<svg class="twigs" viewBox="0 0 180 56" aria-hidden="true">
  <path d="M5 6Q90 26 175 6Q164 56 90 53T5 6" fill="#c68039" stroke="#844725" stroke-width="4"/>
  <path d="M6 17L103 43M26 34L149 13M74 15L162 28M74 48L179 13M6 6L63 41" fill="none" stroke="#935126" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 21L76 35M63 46L139 21M104 42L163 17M36 17L102 26" fill="none" stroke="#ffca68" stroke-width="5" stroke-linecap="round"/>
</svg>`;

function eggs(count, moving = false, back = false) {
  return Array.from({ length: count }, (_, i) => moving
    ? `<button class="egg" id="egg-${i}" data-action="transfer" data-drag-icon="🥚" aria-label="Move egg ${i + 1} to the ${back ? 'nest' : 'basket'}">${egg}</button>`
    : `<span class="still-egg">${egg}</span>`).join('');
}

function total(count) {
  return `${count} ${count === 1 ? 'egg' : 'eggs'}`;
}

function nestScene(left, moved, { teaching = false, moving = false, back = false } = {}) {
  return `<div class="nest-park">${toyPark()}${bird}
    <div class="egg-transfer">
      <div class="egg-place">
        <div class="nest" ${moving && back ? 'data-basket="home"' : ''} role="group" aria-label="Nest with ${total(left)}">${eggs(left, moving && !back)}${twigs}</div>
        <strong>${teaching ? `${total(left)} in the nest` : 'Nest'}</strong>
      </div>
      <div class="egg-place egg-basket" ${moving && !back ? 'data-basket="egg-storage"' : ''} role="group" aria-label="Egg basket with ${total(moved)}">
        <span class="basket-art"><span class="basket-handle"></span><span class="basket-opening"></span>
          <span class="packed">${eggs(moved, moving && back, true)}</span><span class="basket-weave"></span><span class="basket-rim"></span>
        </span><strong>${teaching ? total(moved) + ' in the basket' : 'Basket'}</strong>
      </div>
    </div>
  </div>`;
}

function compareGroups({ place, groups }, done) {
  const nests = place === 'find';
  return `<div class="zero-compare">${groups.map((count, i) => {
    const art = nests ? `<div class="nest">${eggs(count)}${twigs}</div>`
      : `<span class="apple-bowl">${'🍎'.repeat(count)}</span>`;
    return `<button id="group-${i}" data-group="${i}" aria-label="${nests ? 'Nest' : 'Bowl'} with ${count} ${nests ? 'eggs' : 'apples'}"
      ${done ? 'disabled' : ''}>${art}${done ? count : ''}</button>`;
  }).join('')}</div>`;
}

function playArea(t, left, moving, back) {
  const pond = t.place === 'pond';
  const icon = pond ? '🦆' : '⚽';
  const labels = pond ? ['Pond', 'Grass'] : ['Box', 'Mat'];
  return `<div class="zero-pair ${t.place}-pair">${[left, t.total - left].map((n, i) => {
    const source = moving && i === Number(back);
    const target = i ? 'away' : 'home';
    const objects = Array.from({ length: n }, (_, j) => source
      ? `<button id="move-${j}" data-action="transfer" data-drag-icon="${icon}" aria-label="Move ${pond ? 'duck' : 'ball'} ${j + 1} to the ${labels[1-i].toLowerCase()}">${icon}</button>`
      : `<span>${icon}</span>`).join('');
    return `<div ${moving && !source ? 'data-basket="' + target + '"' : ''}><div class="zero-zone">${objects}</div><strong>${labels[i]}</strong></div>`;
  }).join('')}</div>`;
}

export function createZero({ task, state, lesson, choices, report, error, finishRound }) {
  let left, back, moving, turn;
  function reset() {
    back = Boolean(task().returning);
    left = back ? 0 : task().total;
    moving = !task().groups;
    turn = 0;
  }
  function teachingArt(n) {
    return nestScene(n, 1 - n, { teaching: true }) +
      `<div class="zero-label">${n ? 'One egg = 1' : 'None = zero = 0'}</div>`;
  }
  function prompt() {
    const { place } = task();
    const actions = { nest: ['out','in'], pond: ['ducks','return'], box: ['balls','replace'] };
    return lesson().lines[moving ? actions[place][Number(back)] : place];
  }
  function board() {
    const t = task();
    if (t.groups) return compareGroups(t, state.roundDone);
    const art = t.place === 'nest' ? nestScene(left, t.total - left, { moving, back }) : playArea(t, left, moving, back);
    return art + (moving || state.roundDone ? '' : choices(Array.from({ length: t.total + 1 }, (_, i) => i)));
  }
  function transfer() {
    if (!moving || state.roundDone) return;
    left += back ? 1 : -1;
    moving = left !== Number(back);
    report('', moving ? 'move-0' : 'instruction');
  }
  function drop(source, target) {
    if (source.action === 'transfer' && target === (back ? 'home' : task().place === 'nest' ? 'egg-storage' : 'away')) transfer();
  }
  function handle({ dataset }) {
    if (state.roundDone) return;
    if (dataset.action === 'transfer') return transfer();
    if (dataset.group === undefined) return;
    if (task().groups[dataset.group] !== 0) return error('There is something inside. Find the empty one.', 'group-' + dataset.group);
    finishRound('Yes! Empty means there are zero.');
  }
  function answer(n) {
    if (moving || state.roundDone || task().groups) return;
    if (n !== left) return error('Look only inside the ' + task().place + '. ' +
      (left ? 'Count what came back.' : 'It is empty. Which number means none?'), 'answer-' + n);
    if (task().place === 'nest' && turn < 2) {
      back = ++turn === 1;
      moving = true;
      return report(back ? 'No eggs. That is zero!' : 'One egg is back!', 'instruction');
    }
    finishRound(left ? 'One came back. Now there is one!' : 'Zero! The ' + task().place + ' is empty.');
  }
  function hint() {
    report(task().groups ? 'Find the one with nothing in it.' : moving ? prompt()
      : 'Look in the ' + task().place + '. Nothing means zero. One thing means one.', 'hint');
  }
  return { reset, teachingArt, prompt, board, drop, handle, answer, hint };
}
