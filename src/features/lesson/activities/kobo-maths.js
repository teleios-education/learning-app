function verificationButtons(correct, distractor, state) {
  const order = state.round % 2 ? [1, 0] : [0, 1];
  return `<div class="equation-answers">${order.map(i =>
    `<button class="quiet" id="verify-kobo-${i}" data-verify-kobo="${i}">${i ? distractor : correct}</button>`).join('')}</div>`;
}

export function createKoboChange({ state, task, nearbyChoices, report, error, finishRound }) {
  let position;
  let verifying;
  const change = () => task().paid - task().price;

  function reset() {
    position = task().price;
    verifying = false;
  }

  function prompt() {
    if (verifying) return 'Which addition sentence checks your change?';
    if (position === task().paid) return 'How many one-kobo steps did you take? Choose the change.';
    return 'Start at the price. Count up one kobo at a time until you reach what was paid.';
  }

  function board() {
    const { price, paid } = task();
    const strip = `<div class="money-price"><strong>Price: ${price}k · Paid: ${paid}k</strong></div>
      <ol class="path-stones kobo-track" aria-label="Number line from the price to what was paid">${Array.from({ length: change() + 1 }, (_, i) =>
        `<li class="path-stone${i + price < position ? ' crossed-kobo' : ''}"${i + price === position ? ' aria-current="location"' : ''}>${i + price}k</li>`).join('')}</ol>`;
    if (state.roundDone) return strip + `<p class="sum-equation">${price}k + ${change()}k = ${paid}k</p>`;
    if (verifying) return strip + verificationButtons(`${price}k + ${change()}k = ${paid}k`, `${price}k + ${change() + 1}k = ${paid}k`, state);
    return strip + (position === paid ? nearbyChoices(change())
      : '<button class="quiet" id="step-kobo" data-action="step-kobo">Count on 1k</button>');
  }

  function answer(value) {
    if (value !== change()) return error('Count the jumps, starting with the jump after the price.', `answer-${value}`);
    verifying = true;
    return report('', 'instruction');
  }

  function handle(button) {
    if (button.dataset.action === 'step-kobo') {
      position += 1;
      return report('', position === task().paid ? 'instruction' : button.id);
    }
    if (button.dataset.verifyKobo === undefined) return;
    if (button.dataset.verifyKobo !== '0') return error('The price plus the change should equal what the shopper paid.', button.id);
    return finishRound(`Give back ${change()}k. The price and the change add up to ${task().paid}k.`);
  }

  return { reset, prompt, board, answer, handle,
    hint: () => report('Each jump is one kobo. Add the jumps back to the price to check.', 'hint') };
}

export function createKoboShares({ state, task, nearbyChoices, report, error, finishRound }) {
  let valuePerShare;
  let verifying;
  const remaining = () => task().total - task().parts * valuePerShare;
  const portion = () => task().parts === 2 ? 'half' : 'quarter';

  function reset() {
    valuePerShare = 0;
    verifying = false;
  }

  function prompt() {
    if (verifying) return 'Which number sentence checks that the equal shares make the whole pot?';
    return remaining() ? `Deal equally among ${task().parts} pots. Give each pot the same amount.`
      : `What is one ${portion()} of ${task().total}k? Read the value in one pot.`;
  }

  function board() {
    const { total, parts } = task();
    const contents = `<span class="kobo-chip">5k</span>`.repeat(Math.floor(valuePerShare / 5))
      + '<span class="kobo-chip">1k</span>'.repeat(valuePerShare % 5);
    const pots = `<div class="money-price"><strong>Whole pot: ${total}k</strong><span>Left to share: ${remaining()}k</span><small>Play tokens for sharing</small></div>
      <div class="kobo-pots">${Array.from({ length: parts }, (_, i) => `<div class="kobo-pot"><strong>Pot ${i + 1}</strong>
        <div class="kobo-chips">${contents || '<small>Empty</small>'}</div></div>`).join('')}</div>`;
    if (state.roundDone) return pots;
    if (verifying) {
      const sum = Array(parts).fill(`${valuePerShare}k`).join(' + ');
      const uneven = [`${valuePerShare - 1}k`, `${valuePerShare + 1}k`,
        ...Array(parts - 2).fill(`${valuePerShare}k`)].join(' + ');
      return pots + verificationButtons(`${sum} = ${total}k`, `${uneven} = ${total}k`, state);
    }
    if (!remaining()) return pots + nearbyChoices(valuePerShare);
    return pots + `<div class="frame-actions">
      <button class="quiet" id="deal-kobo-1" data-deal-kobo="1">Give 1k to each pot</button>
      ${remaining() >= parts * 5 ? '<button class="quiet" id="deal-kobo-5" data-deal-kobo="5">Give 5k to each pot</button>' : ''}
      </div>`;
  }

  function answer(value) {
    if (value !== valuePerShare) return error('Look in just one pot. Add up the kobo in that pot.', `answer-${value}`);
    verifying = true;
    return report('', 'instruction');
  }

  function handle(button) {
    const { dealKobo, verifyKobo } = button.dataset;
    if (dealKobo) {
      valuePerShare += Number(dealKobo);
      return report('', remaining() ? 'deal-kobo-1' : 'instruction');
    }
    if (verifyKobo === undefined) return;
    if (verifyKobo !== '0') return error('Every pot must have the same value as the others.', button.id);
    return finishRound(`One ${portion()} of ${task().total}k is ${valuePerShare}k. The equal shares add back to the whole.`);
  }

  return { reset, prompt, board, answer, handle,
    hint: () => report('Give the same value to every pot. One pot shows one equal share.', 'hint') };
}
