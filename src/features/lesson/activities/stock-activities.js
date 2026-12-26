import { sumPockets } from './boards.js';

export function createShopCheck({ state, task, nearbyChoices, report, error, finishRound }) {
  let stage;
  const difference = () => Math.abs(task().after - task().before);
  const growing = () => task().after > task().before;

  function prompt() {
    if (stage === 'sign') return task().story;
    if (stage === 'amount') return 'Find how many boxes changed. Match the boxes in the pictures. Count the boxes with no match.';
    if (stage === 'inverse') return 'Which number sentence gets you back to the number you started with?';
    return 'Why does the shopkeeper need to know exactly how many boxes there are? Tap a reason below.';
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
