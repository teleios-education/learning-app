import { toyPark, toyPicture } from './toy-park.js';

const groups = {
  kind: ['car', 'bear'],
  colour: ['red', 'blue'],
  size: ['big', 'little'],
};
const names = { car: 'Cars', bear: 'Bears', red: 'Red', blue: 'Blue', big: 'Big', little: 'Little' };
function picture({ kind, colour, size }) {
  return toyPicture(kind, `toy-${colour}-${kind} toy-${size}`);
}

function tag(group) {
  return group === 'car' || group === 'bear' ? toyPicture(group)
    : `<i class="rule-dot dot-${group}" aria-hidden="true"></i>`;
}

export function sortingExample(rule, toys) {
  return `<div class="worked-example rule-demo ${rule}">${toyPark()}${groups[rule].map(group =>
    `<section class="rule-set"><strong>${tag(group)}${names[group]}</strong><div>${toys.filter(t => t[rule] === group)
      .map(t => `<span class="example-item">${picture(t)}</span>`).join('')}</div></section>`
  ).join('')}</div>`;
}

export function createRuleSort({ task, state, report, error, finishRound, choices }) {
  let placed, selected, index;
  function reset() {
    placed = new Set();
    selected = null;
    index = 0;
  }
  const sorted = () => placed.size === task().toys.length;
  const target = () => groups[task().rule][index];
  const members = group => task().toys.filter((t, i) => placed.has(i) && t[task().rule] === group);
  function prompt() {
    const { rule, prompts } = task();
    return prompts[sorted() ? target() + '-count' : (selected === null ? 'sort-' : 'move-') + rule];
  }
  function board() {
    const { toys, rule } = task();
    const counting = sorted();
    const tray = toys.map((t, i) => placed.has(i) ? '' :
      `<button id="toy-${i}" class="token sort-toy ${selected === i ? 'selected' : ''}" data-toy="${i}" data-drag-icon="${t.kind}"
        aria-label="Pick ${t.size} ${t.colour} ${t.kind} ${i + 1}" aria-pressed="${selected === i}">${picture(t)}</button>`).join('');
    return `<div class="sort-board toy-sort rule-sort">${toyPark()}
      <strong class="rule-label">Sort by ${rule}</strong>
      ${counting ? '' : `<div class="tokens toy-tray">${tray}</div>`}
      <div class="baskets">${groups[rule].map(group => `<button id="basket-${group}" data-basket="${group}"
        aria-label="${names[group]} basket, ${members(group).length} inside"
        class="basket ${counting && target() === group ? 'count-this' : ''}" ${counting ? 'disabled' : ''}>
        <span class="basket-art"><span class="basket-handle"></span><span class="basket-opening"></span>
        <span class="packed">${members(group).map(t => `<span>${picture(t)}</span>`).join('')}</span>
        <span class="basket-weave"></span><span class="basket-rim"></span><span class="basket-tag">${tag(group)}</span></span>
        <span class="basket-title">${names[group]}</span></button>`).join('')}</div>
      ${counting ? '' : '<p class="sort-help">Drag a toy, or tap it and then tap its basket.</p>'}
      </div>${counting && !state.roundDone ? choices() : ''}`;
  }
  function move(group) {
    if (state.roundDone || sorted()) return;
    if (selected === null) return report('Pick a toy first.', 'basket-' + group);
    const { rule, toys } = task();
    const toy = toys[selected];
    const expected = toy[rule];
    if (expected !== group) {
      const clue = rule === 'kind' ? toy.kind === 'bear' ? 'Look at its paws.' : 'Look at its wheels.'
        : rule === 'colour' ? 'Look at its colour.' : 'Look at its size.';
      return error(`${clue} This is a ${toy.size} ${toy.colour} ${toy.kind}. Try the ${names[expected]} basket.`, 'basket-' + group);
    }
    placed.add(selected);
    selected = null;
    const next = toys.findIndex((_, i) => !placed.has(i));
    report(sorted() ? 'Look at the basket with the purple edge.' : '', sorted() ? 'instruction' : 'toy-' + next);
  }
  function handle({ dataset: { toy, basket } }) {
    if (state.roundDone || sorted()) return;
    if (toy !== undefined) {
      selected = Number(toy);
      return report('', 'toy-' + toy);
    }
    if (basket) move(basket);
  }
  function drop({ toy }, basket) {
    if (toy === undefined || placed.has(Number(toy))) return;
    selected = Number(toy);
    move(basket);
  }
  function answer(n) {
    if (!sorted() || state.roundDone) return;
    if (n !== members(target()).length) return error('Count the toys above the rim. Leave out the picture on the basket.', 'answer-' + n);
    if (index === 0) {
      index++;
      return report('Now count the other group.', 'instruction');
    }
    finishRound(task().rule === 'colour' ? 'You put toys of the same colour together!' : 'You sorted the toys and counted both groups!');
  }
  function hint() {
    const rule = task().rule;
    report(sorted() ? 'Count only the toys in the basket with the purple edge.'
      : rule === 'size' ? 'Compare the toys. The big circle is for big toys.'
      : rule === 'colour' ? 'A red car and a red bear can go together. Both are red.'
      : 'Look for wheels on cars and paws on bears.', 'hint');
  }
  return { reset, board, prompt, answer, handle, drop, hint };
}

const objects = {
  apples: '🍎', spoons: '🥄',
  buttons: '<span class="sewing-button" aria-hidden="true"></span>',
};
const singular = { apples: 'apple', spoons: 'spoon', buttons: 'button' };

export function createSpread({ task, state, report, error, finishRound, choices }) {
  let touched, spread, recount, animate;
  function reset() { touched = new Set(); spread = false; recount = new Set(); animate = false; }
  function prompt() {
    return task().prompts[spread ? 'how-many-now' : task().object === 'buttons' ? 'line-up' : 'line-' + task().object];
  }
  function board() {
    const { count, object } = task();
    const ready = touched.size === count;
    const items = Array.from({ length: count }, (_, i) => {
      const marked = (spread ? recount : touched).has(i);
      return `<button class="spread-item ${marked ? 'marked' : ''}" data-mark="${i}" id="mark-${i}"
        style="--slot:${i - (count - 1) / 2};--offset:${i % 2 ? 1 : -1}"
        aria-label="${singular[object]} ${i + 1}" aria-pressed="${marked}" ${state.roundDone ? 'disabled' : ''}>
        ${objects[object]}${marked && !spread && state.stage === 'guided' ? `<b>${[...touched].indexOf(i) + 1}</b>` : ''}</button>`;
    }).join('');
    const moving = animate;
    animate = false;
    return `<div class="spread-scene ${moving ? 'moving' : ''} ${spread ? 'apart' : ''}">${items}</div>
      ${ready && !state.roundDone ? choices(spread ? [3, 4, 5, 1, 2] : undefined) : ''}`;
  }
  function handle(button) {
    if (state.roundDone || button.dataset.mark === undefined) return;
    const i = Number(button.dataset.mark);
    if (spread) {
      recount.add(i);
      return report('Count each one just once.', button.id);
    }
    if (touched.has(i)) return report('You counted this one already.', button.id);
    touched.add(i);
    report(touched.size === task().count ? 'Choose how many you counted.' : '', touched.size === task().count ? 'instruction' : button.id);
  }
  function answer(n) {
    if (state.roundDone || touched.size !== task().count) return;
    if (n !== task().count) return error(spread ? 'They moved apart. None came or went. Count them again.' : 'Count each one just once.', 'answer-' + n);
    if (!spread) {
      spread = true;
      animate = true;
      return report('', 'instruction');
    }
    finishRound(`Still ${n}! Moving the ${task().object} did not change how many there were.`);
  }
  function hint() { report(spread ? 'Did we add any or take any away?' : 'Point to each one. Say one number each time.', 'hint'); }
  return { reset, prompt, board, handle, answer, hint };
}
