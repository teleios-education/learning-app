import { sumGroup, sumPockets } from './boards.js';

export function createSnackTrays({ state, task, nearbyChoices, report, error, finishRound }) {
  const snacks = ['🍎', '🍌', '🍐'];
  let joined;
  const total = () => task().reduce((sum, count) => sum + count, 0);

  function prompt() {
    return joined < task().length ? 'Move the trays into the shop stock. Join two groups first, then add any extras.'
      : 'Count all the snacks. Choose the number to record the total.';
  }

  function board() {
    const groups = task();
    const trays = groups.map((count, i) =>
      `<div class="snack-tray">${sumGroup(snacks[i], i < joined ? 0 : count, `Tray ${i + 1}`)}</div>`).join('');
    const stock = groups.slice(0, joined).map((count, i) => `<span>${snacks[i]}</span>`.repeat(count)).join('');
    return `<div class="snack-trays">${trays}</div>
      <div class="sum-group"><strong>Shop stock</strong><div class="sum-objects">${stock || '<small>No snacks moved yet</small>'}</div></div>
      <p class="sum-equation">${groups.join(' + ')} = ${state.roundDone ? total() : '?'}</p>
      ${state.roundDone ? '' : joined === groups.length ? nearbyChoices(total())
        : `<button class="primary" id="join-tray" data-action="join-tray">Add tray ${joined + 1} to the stock</button>`}`;
  }

  function handle(button) {
    if (button.dataset.action !== 'join-tray' || joined === task().length) return;
    const count = task()[joined];
    joined += 1;
    const runningTotal = task().slice(0, joined).reduce((sum, n) => sum + n, 0);
    const feedback = count === 0 ? 'This tray is empty. Adding zero keeps the same total.'
      : state.stage === 'guided' ? `${runningTotal} in the stock so far.` : '';
    report(feedback, joined === task().length ? 'instruction' : 'join-tray');
  }

  function answer(number) {
    if (joined !== task().length) return;
    if (number !== total()) return error('Count the first two groups together. Then count on for the last group.', `answer-${number}`);
    return finishRound(`You recorded ${number} snacks altogether!`);
  }

  return {
    reset: () => { joined = 0; }, prompt, board, handle, answer,
    hint: () => report('Keep the snacks you already counted together. Count on as you add the next tray.', 'hint'),
  };
}

export function createMarketTotals({ state, task, choices, report, error, finishRound }) {
  const onesOf = number => number % 10;
  const tensOf = number => Math.floor(number / 10);
  let ones;

  function prompt() {
    return ones === null ? 'Combine the loose items in the ones column. What number goes in the box below?'
      : 'Combine the bundles in the tens column. What number goes in the box below?';
  }

  function matCell(count, kind) {
    const marks = `<span class="market-${kind}" aria-hidden="true"></span>`.repeat(count);
    return `<td><strong>${count}</strong><div class="market-marks" aria-hidden="true">${marks}</div></td>`;
  }

  function board() {
    const [left, right] = task();
    const total = left + right;
    const [first, second] = task().map(n => [tensOf(n), onesOf(n)]);
    const row = (label, [tens, units]) => `<tr><th scope="row">${label}</th>${matCell(tens, 'bar')}${matCell(units, 'dot')}</tr>`;
    const possible = ones === null
      ? [...new Set([onesOf(left), onesOf(right), onesOf(total), (onesOf(total) + 1) % 10])].sort((a, b) => a - b)
      : [...new Set([tensOf(left), tensOf(right), tensOf(total), tensOf(total) - 1])].sort((a, b) => a - b);
    return `<table class="market-mat">
      <thead><tr><th scope="col">Stock</th><th scope="col">Tens</th><th scope="col">Ones</th></tr></thead>
      <tbody>${row('First stall', first)}${row('Second stall', second)}
      <tr class="market-result"><th scope="row">Together</th>
        ${state.roundDone ? matCell(tensOf(total), 'bar') : '<td>□</td>'}
        ${ones !== null ? matCell(ones, 'dot') : '<td>□</td>'}</tr></tbody></table>
      <p class="sum-equation">${left} + ${right} = ${state.roundDone ? total : '?'}</p>
      ${state.roundDone ? '' : choices(possible)}`;
  }

  function answer(number) {
    const [left, right] = task();
    const total = left + right;
    const expected = ones === null ? onesOf(total) : tensOf(total);
    if (number !== expected) return error(ones === null ? 'Count only the loose items in the ones column.'
      : 'Count each bundle once in the tens column.', `answer-${number}`);
    if (ones === null) {
      ones = number;
      return report(`You recorded ${number} ones. Now combine the tens.`, 'instruction');
    }
    return finishRound(`${number} tens and ${ones} ones make ${total}. Read the whole number sentence aloud.`);
  }

  function hint() {
    return report(ones === null ? 'The ones are the dots. Count the dots in both rows.'
      : 'Each bar is one bundle of ten. Count the bars in both rows.', 'hint');
  }

  return { reset: () => { ones = null; }, prompt, board, answer, hint, handle: () => {} };
}

export function createShopCheck({ state, task, nearbyChoices, report, error, finishRound }) {
  let stage;
  const difference = () => Math.abs(task().after - task().before);
  const growing = () => task().after > task().before;

  function prompt() {
    if (stage === 'sign') return task().story;
    if (stage === 'amount') return 'Find how many boxes changed. Match the boxes in the pictures. Count the boxes with no match.';
    if (stage === 'inverse') return 'Which number sentence gets you back to the number you started with?';
    return 'Why does the shopkeeper need an accurate count? Say your reason, then choose one.';
  }

  function checkOptions() {
    const { before, after } = task();
    const change = difference();
    return growing()
      ? [`${after} − ${change} = ${before}`, `${after} + ${change} = ${before}`]
      : [`${after} + ${change} = ${before}`, `${after} − ${change} = ${before}`];
  }

  function board() {
    const { before, after } = task();
    const pictures = `<div class="stock-pair">
      <div class="sum-frames"><strong>Start: ${before}</strong>${sumPockets(before, 0, 0, '📦')}</div>
      <div class="sum-frames"><strong>${growing() ? 'Goal' : 'After'}: ${after}</strong>${sumPockets(after, 0, 0, '📦')}</div>
    </div>`;
    const equation = `<p class="sum-equation">${before} ${growing() ? '+' : '−'} ${stage === 'amount' ? '□' : difference()} = ${after}</p>`;
    if (state.roundDone) return pictures + equation + `<p>Check: ${checkOptions()[0]}</p>`;
    if (stage === 'amount') return pictures + equation + nearbyChoices(difference());
    if (stage === 'sign') return pictures + `<div class="choices" aria-label="What changed?">
      <button class="quiet" id="stock-add" data-stock-step="add">Add boxes</button>
      <button class="quiet" id="stock-remove" data-stock-step="remove">Take boxes away</button></div>`;
    const options = stage === 'inverse' ? checkOptions()
      : ['To know if there are enough boxes for customers.', 'A guess always tells you exactly how many are in stock.'];
    const order = (state.round + (stage === 'inverse' ? 0 : 1)) % 2 ? [1, 0] : [0, 1];
    return pictures + equation + `<div class="equation-answers">${order.map(i =>
      `<button class="quiet" id="stock-check-${i}" data-stock-step="${i}">${options[i]}</button>`).join('')}</div>`;
  }

  function answer(number) {
    if (stage !== 'amount') return;
    if (number !== difference()) return error('Count the boxes with a match first. How many are left without a match?', `answer-${number}`);
    stage = 'inverse';
    return report(`You found the change: ${number} boxes.`, 'instruction');
  }

  function handle(button) {
    const step = button.dataset.stockStep;
    if (!step || state.roundDone) return;
    if (stage === 'sign') {
      if (step !== (growing() ? 'add' : 'remove')) return error('Compare the starting amount with the new amount. Did it grow or shrink?', button.id);
      stage = 'amount';
      return report('Now find how many.', 'instruction');
    }
    if (stage === 'inverse') {
      if (step !== '0') return error('Undo the change. Adding undoes taking away, and taking away undoes adding.', button.id);
      stage = 'why';
      return report('Your check brought you back to the starting amount.', 'instruction');
    }
    if (stage === 'why') {
      if (step !== '0') return error('Think about what could happen if the shop expects more boxes than it has.', button.id);
      return finishRound('An accurate count tells the shopkeeper how many boxes are really available.');
    }
  }

  function hint() {
    const hints = {
      sign: 'Check whether the number of boxes changes to a bigger or smaller number.',
      amount: 'Find the gap between the two counts. Count on from the smaller number to the larger one.',
      inverse: 'Start from the new amount. Do the opposite to get back to the first number.',
      why: 'If customers ask for boxes, the shopkeeper needs to know how many are actually on the shelves.',
    };
    return report(hints[stage], 'hint');
  }

  return { reset: () => { stage = 'sign'; }, prompt, board, handle, answer, hint };
}
