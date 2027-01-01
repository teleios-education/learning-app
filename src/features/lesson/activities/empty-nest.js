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

function compareGroups({ place, groups }, done, wrongGroup) {
  const nests = place === 'find';
  return `<div class="zero-compare">${groups.map((count, i) => {
    const art = nests ? `<div class="nest">${eggs(count)}${twigs}</div>`
      : `<span class="apple-bowl">${'<span>🍎</span>'.repeat(count)}</span>`;
    return `<button id="group-${i}" data-group="${i}" aria-label="${nests ? 'Nest' : 'Bowl'} with ${count} ${nests ? 'eggs' : 'apples'}"
      ${wrongGroup===i ? 'class="count-these"' : ''} ${done ? 'disabled' : ''}>${art}${done || wrongGroup===i ? count : ''}</button>`;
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

function countdown(n, current) {
  return `<div class="zero-count" aria-label="Count down from ${n}">${Array.from({ length:n+1 }, (_,i) =>
    `<b ${n-i===current?'aria-current="step"':''}>${n-i}</b>`).join('<span aria-hidden="true">→</span>')}</div>`;
}

function example(scene, left) {
  const count = scene === 'count';
  const text = count ? (left ? total(left)+' left in the nest.' : 'No eggs left. That’s zero!')
    : left ? 'Now there is 1 egg in the nest.' : 'There are 0 eggs in the nest.';
  return `<div class="${!count || !left ? 'zero-focus' : ''}">
    ${nestScene(left,3-left,{teaching:true})}</div>
    ${count ? countdown(3,left) : `<div class="zero-number">${left}</div>`}
    <div class="zero-caption" role="status">${text}</div>`;
}

function playExample(root) {
  const scene = root.dataset.zeroScene;
  if (scene === 'none') return;
  const back = scene === 'back';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.innerHTML = example(scene,Number(back));
    return;
  }
  async function move() {
    if (!root.isConnected) return;
    const source = root.querySelector(back ? '.packed .still-egg' : '.nest .still-egg:last-of-type');
    const target = root.querySelector(back ? '.nest' : '.packed');
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const dx = to.left+to.width/2-from.left-from.width/2;
    const dy = to.top+to.height/2-from.top-from.height/2;
    const left = back ? 1 : root.querySelectorAll('.nest .still-egg').length-1;
    source.style.zIndex = '6';
    await source.animate([
      {transform:'translate(0,0)'},
      {transform:`translate(${dx/2}px,-55px) rotate(15deg)`},
      {transform:`translate(${dx}px,${dy}px)`}
    ],{ duration:800, easing:'ease-in-out', fill:'forwards' }).finished;
    if (!root.isConnected) return;
    root.innerHTML = example(scene,left);
    if (!back && left) setTimeout(move,1050);
  }
  setTimeout(move,1300);
}

export function createZero({ activity, task, state, lesson, choices, report, error, finishRound }) {
  let left, back, moving, showHelp, wrongGroup;
  function reset() {
    const t = task();
    back = Boolean(t.returning);
    left = back ? 0 : t.total ?? 0;
    moving = Boolean(t.total);
    showHelp = false;
    wrongGroup = null;
  }

  function teachingArt(scene) {
    return `<div data-zero-scene="${scene}">${example(scene,scene === 'count' ? 3 : 0)}</div>`;
  }

  function afterRender() {
    const root = activity.querySelector('[data-zero-scene]');
    if (root) return playExample(root);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (wrongGroup !== null || showHelp) {
      const objects = activity.querySelectorAll('.count-these .apple-bowl span, .count-these .still-egg, .zero-focus:not(.look-basket) .nest .still-egg, .zero-focus .zero-pair > :first-child .zero-zone span');
      objects.forEach((item,i)=>item.animate([
        {transform:'translateY(0)'},{transform:'translateY(-12px)'},{transform:'translateY(0)'}
      ],{duration:500,delay:i*550}));
    }
  }

  function prompt() {
    const t = task();
    if (t.question) return t.question;
    const actions = { nest: ['out','in'], pond: ['ducks','return'], box: ['balls','replace'] };
    return lesson().lines[moving ? actions[t.place][Number(back)] : t.place];
  }

  function board() {
    const t = task();
    if (t.groups) return compareGroups(t,state.roundDone,wrongGroup);
    const basket = t.place === 'basket';
    const art = t.place === 'nest' ? nestScene(left,t.total-left,{moving,back})
      : t.place === 'emptyNest' || basket ? nestScene(basket ? 2 : 0,basket ? 0 : 2)
      : playArea(t,left,moving,back);
    const focus = showHelp || state.roundDone || t.countdown;
    const count = t.countdown ? countdown(t.total,left) : '';
    const options = moving || state.roundDone ? '' : choices(Array.from({length:(t.total ?? 3)+1},(_,i)=>i));
    return `<div class="zero-view ${focus?'zero-focus':''} ${basket?'look-basket':''}">${art}</div>${count}${options}`;
  }

  function transfer() {
    if (!moving || state.roundDone) return;
    left += back ? 1 : -1;
    moving = left !== Number(back);
    showHelp = false;
    if (task().countdown) {
      if (!left) return finishRound('No ducks left in the pond. That’s zero!');
      return report('1 duck left in the pond. Move it to the grass.', 'move-0');
    }
    report('', moving ? 'move-0' : 'instruction');
  }
  function drop(source, target) {
    if (source.action === 'transfer' && target === (back ? 'home' : task().place === 'nest' ? 'egg-storage' : 'away')) transfer();
  }
  function handle({ dataset }) {
    if (state.roundDone) return;
    if (dataset.action === 'transfer') return transfer();
    if (dataset.group === undefined) return;
    const n = task().groups[dataset.group];
    if (n !== 0) {
      wrongGroup = Number(dataset.group);
      const item = task().place === 'bowl' ? 'apple' : 'egg';
      return error(`You found ${n} ${item}${n===1?'':'s'}. Look for the empty ${item==='egg'?'nest':'bowl'}.`, 'group-'+dataset.group);
    }
    wrongGroup = null;
    finishRound(task().place === 'bowl' ? 'The empty bowl has 0 apples!' : 'The empty nest has 0 eggs!');
  }
  function help() {
    const place = task().place === 'emptyNest' ? 'nest' : task().place;
    const item = {pond:'duck',box:'ball',basket:'egg',nest:'egg'}[place];
    return left ? `Count just the ${item} in the ${place}. One came back.`
      : `Look inside the ${place}. No ${item}s are left there. Which number means none?`;
  }
  function answer(n) {
    if (moving || state.roundDone || task().groups || task().countdown) return;
    if (n !== left) {
      showHelp = true;
      return error(help(), 'answer-'+n);
    }
    const place = task().place;
    if (place === 'nest' && !back) {
      back = true;
      moving = true;
      showHelp = false;
      return report('The egg is in the basket. There are 0 eggs in the nest!', 'instruction');
    }
    finishRound(left ? 'One came back. Now there is 1!' : 'Zero! The '+(place==='emptyNest'?'nest':place)+' is empty.');
  }
  function hint() {
    if (task().groups) return report('Find the one with nothing in it.', 'hint');
    if (moving) return report(back ? 'Move just one back.' : task().place === 'nest'
      ? 'Tap the egg in the nest.' : 'Keep moving them until none are left.', 'hint');
    showHelp = true;
    report(help(), 'hint');
  }
  return { reset, teachingArt, afterRender, prompt, board, drop, handle, answer, hint };
}
