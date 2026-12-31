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
  if (rule === 'count') {
    const big = toys.filter(t=>t.size==='big');
    return `<div class="worked-example toy-count-demo">${toyPark()}
      ${big.map((toy,i)=>`<span class="example-item" style="--item:${i}">${picture(toy)}<b>${i+1}</b></span>`).join('')}
      <strong>2 big toys</strong></div>`;
  }
  // Start with the same mixed row each time, then move one toy at a time.
  const cards = toys.map((toy,i)=>{
    const side = groups[rule].indexOf(toy[rule]);
    const peers = toys.filter(t=>t[rule]===toy[rule]);
    const end = 25 + side*50 + (peers.length===1 ? 0 : peers.indexOf(toy)===0 ? -11 : 11);
    return `<span class="example-item" style="--start:${20+i*30}%;--end:${end}%;--item:${i}">${picture(toy)}</span>`;
  });
  return `<div class="worked-example rule-demo ${rule}">${toyPark()}
    ${groups[rule].map(group=>`<section class="rule-set"><strong>${names[group]}</strong></section>`).join('')}
    ${cards.join('')}</div>`;
}

export function createRuleSort({ task, state, report, error, finishRound, choices }) {
  let placed, selected, index, counted;
  function reset() {
    placed = new Set();
    selected = null;
    index = 0;
    counted = [];
  }
  const sorted = () => placed.size === task().toys.length;
  const target = () => groups[task().rule][index];
  const members = group => task().toys.filter((t, i) => placed.has(i) && t[task().rule] === group);
  const explaining = () => index === 2;
  const guided = () => state.stage === 'guided';
  function prompt() {
    const { rule, prompts, reason } = task();
    if (explaining()) return reason.prompt;
    if (!sorted()) return prompts[(selected === null ? 'sort-' : 'move-') + rule];
    if (guided() && counted.length < members(target()).length) return 'Tap each toy in the purple box once. Count out loud.';
    return prompts[target() + '-count'];
  }
  function reasonBoard() {
    const {reason} = task();
    const pair = ['car','bear'].map(kind=>members(reason.colour).find(t=>t.kind===kind));
    const options = reason.colour==='red' ? [0,2,1] : [2,1,0];
    return `<div class="worked-example toy-reason">${toyPark()}${pair.map(t=>`<span class="example-item">${picture(t)}</span>`).join('')}</div>
      ${state.roundDone?'':`<div class="choices toy-reasons">${options.map(i=>`<button class="quiet" id="answer-${i}" data-answer="${i}">${reason.options[i]}</button>`).join('')}</div>`}`;
  }
  function countBoard() {
    const toys = members(target());
    const row = toys.map((t,i)=>{
      const order = counted.indexOf(i);
      return `<button class="example-item" data-touch-toy="${i}" id="touch-toy-${i}" aria-label="${t.size} ${t.colour} ${t.kind} ${i+1}" aria-pressed="${order>=0}" ${state.roundDone?'disabled':''}>
        ${picture(t)}${order<0?'':`<b>${guided()?order+1:'✓'}</b>`}</button>`;
    }).join('');
    return `<div class="worked-example toy-count-box count-this" data-basket="${target()}">${toyPark()}${row}</div>
      ${state.roundDone || (guided() && counted.length<toys.length) ? '' : choices([1,2,3])}`;
  }
  function board() {
    if (explaining()) return reasonBoard();
    if (sorted()) return countBoard();
    const { toys, rule } = task();
    const tray = toys.map((t, i) => placed.has(i) ? '' :
      `<button id="toy-${i}" class="token sort-toy ${selected === i ? 'selected' : ''}" data-toy="${i}" data-drag-icon="${t.kind}"
        aria-label="Pick ${t.size} ${t.colour} ${t.kind} ${i + 1}" aria-pressed="${selected === i}">${picture(t)}</button>`).join('');
    return `<div class="sort-board toy-sort rule-sort">${toyPark()}
      <div class="tokens toy-tray">${tray}</div>
      <div class="baskets">${groups[rule].map(group => `<button id="basket-${group}" data-basket="${group}"
        aria-label="${names[group]} basket, ${members(group).length} inside" class="basket">
        <span class="basket-art"><span class="basket-handle"></span><span class="basket-opening"></span>
        <span class="packed">${members(group).map(t => `<span>${picture(t)}</span>`).join('')}</span>
        <span class="basket-weave"></span><span class="basket-rim"></span><span class="basket-tag">${tag(group)}</span></span>
        <span class="basket-title">${names[group]}</span></button>`).join('')}</div>
      ${selected===null?'<p class="sort-help">Drag a toy, or tap it and then tap its basket.</p>':''}</div>`;
  }
  function move(group) {
    if (state.roundDone || sorted()) return;
    if (selected === null) return report('Pick a toy first.', 'basket-' + group);
    const { rule, toys } = task();
    const toy = toys[selected];
    const expected = toy[rule];
    if (expected !== group) {
      const clue = rule === 'kind' ? toy.kind === 'bear' ? 'This bear has paws.' : 'This car has wheels.'
        : `This ${toy.kind} is ${expected}.`;
      return error(`${clue} Put it in the ${names[expected]} basket.`, 'basket-' + group);
    }
    placed.add(selected);
    selected = null;
    const next = toys.findIndex((_, i) => !placed.has(i));
    report('', sorted() ? 'instruction' : 'toy-' + next);
  }
  function handle({ dataset: { toy, basket, touchToy } }) {
    if (touchToy !== undefined && sorted() && !explaining() && !state.roundDone) {
      const i = Number(touchToy);
      if (counted.includes(i)) return report('You counted this toy already.', 'touch-toy-'+i);
      counted.push(i);
      const next = members(target()).findIndex((_,j)=>!counted.includes(j));
      return report(next<0 && guided() ? 'The last number tells you how many.' : '', next<0?'instruction':'touch-toy-'+next);
    }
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
    if (explaining()) {
      if (n!==2) return error('One is a car. One is a bear. Look at their colours.', 'answer-'+n);
      return finishRound(`Yes! They are both ${task().reason.colour}.`);
    }
    const total = members(target()).length;
    if (guided() && counted.length<total) return;
    if (n !== total) {
      counted = [];
      return error('Let’s count again. Tap each toy in the purple box once.', 'touch-toy-0');
    }
    if (index === 0 || task().reason) {
      index++;
      counted = [];
      return report('', 'instruction');
    }
    finishRound(task().rule === 'colour' ? 'You put toys of the same colour together!' : 'You sorted the toys and counted both groups!');
  }
  function hint() {
    const rule = task().rule;
    if (explaining()) return report('Look at the colours of the car and the bear.', 'hint');
    report(sorted() ? 'Count only the toys in the purple box.'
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
  let phase, touched, moving;
  function reset() { phase='row'; touched=new Set(); moving=false; }
  function prompt() {
    const {object,prompts} = task();
    if (phase==='predict') return `What will happen when the ${object} spread out?`;
    if (phase==='apart') return `How many ${object} are there now? Choose the number.`;
    if (touched.size===task().count) return `How many ${object} did you count?`;
    return prompts[object==='buttons'?'line-up':'line-'+object];
  }
  function board() {
    const {count,object} = task();
    const ready = touched.size===count;
    const items = Array.from({length:count},(_,i)=>{
      const marked = touched.has(i);
      const label = marked && state.stage==='guided' ? [...touched].indexOf(i)+1 : null;
      return `<button class="spread-item ${marked?'marked':''}" data-mark="${i}" id="mark-${i}"
        style="--slot:${i-(count-1)/2};--offset:${i%2?1:-1};--item:${i}"
        aria-label="${singular[object]} ${i+1}" aria-pressed="${marked}" ${phase==='predict'||state.roundDone?'disabled':''}>
        ${objects[object]}${label?`<b>${label}</b>`:''}</button>`;
    }).join('');
    const motion = state.roundDone ? 'returning' : moving ? 'moving' : '';
    moving=false;
    const scene = `<div class="spread-scene ${motion} ${phase==='apart'&&!state.roundDone?'apart':''}">${items}</div>`;
    if (state.roundDone) return scene;
    if (phase==='predict') return scene + `<div class="choices picnic-prediction">
      <button class="quiet" data-predict="more">More</button>
      <button class="quiet" data-predict="fewer">Fewer</button>
      <button class="quiet" data-predict="same">The same number</button></div>`;
    return scene + (phase==='apart' ? choices([3,4,5,1,2]) : ready ? choices() : '');
  }
  function handle({dataset:{mark,predict},id}) {
    if (state.roundDone) return;
    if (phase==='predict') {
      if (!predict) return;
      phase='apart';
      touched.clear();
      moving=true;
      const feedback = predict==='same'?report:error;
      return feedback('Watch them move. Tap each one to count again.', 'instruction');
    }
    if (mark===undefined) return;
    const i=Number(mark);
    if (touched.has(i)) return report('You counted this one already.',id);
    touched.add(i);
    report('',touched.size===task().count?'instruction':id);
  }
  function answer(n) {
    if (state.roundDone || phase==='predict' || (phase==='row' && touched.size!==task().count)) return;
    if (n!==task().count) {
      touched.clear();
      return error('Tap each one once. Say a number each time.', 'mark-0');
    }
    if (phase==='row') {
      phase='predict';
      return report('', 'instruction');
    }
    touched.clear();
    finishRound(`Still ${n}! We moved the ${task().object}. We did not add any or take any away.`);
  }
  function hint() {
    report(phase==='row'?'Point to each one. Say one number each time.':'Did we add any or take any away?', 'hint');
  }
  return {reset,prompt,board,handle,answer,hint};
}
