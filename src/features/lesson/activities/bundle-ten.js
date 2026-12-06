import { tenFrame } from './boards.js';

export function createBundleTen({ task, state, report, error, finishRound }) {
  let bundled = false;
  let loose = 0;
  let digits;

  function reset() {
    bundled = false;
    loose = 0;
    digits = { tens: null, ones: null };
  }

  function prompt() {
    return bundled ? `Build ${task().count}. Add any loose sticks you need, then pick a digit for each column.`
      : 'Trade the full frame of ten sticks for one bundle.';
  }

  function board() {
    if (!bundled) return `${tenFrame(10, '🪵', 'stick')}
      <button class="primary" id="bundle-sticks" data-action="bundle-sticks">Tie ten sticks together</button>`;
    const column = (place, title, art) => `<div class="bundle-column"><strong>${title}</strong>${art}
      <output aria-label="Digit in the ${place} column">${digits[place] ?? '?'}</output>
      ${state.roundDone ? '' : `<div class="bundle-digits" aria-label="Choose the ${place} digit">${[0, 1, 2].map(n =>
        `<button class="number" id="${place}-${n}" data-place="${place}" data-digit="${n}"
          aria-label="${n} ${place}" aria-pressed="${digits[place] === n}">${n}</button>`).join('')}</div>`}</div>`;
    return `<div class="bundle-columns">
      ${column('tens', 'Tens', '<div class="stick-bundle" role="img" aria-label="One bundle of ten sticks">'+ '<i></i>'.repeat(10) + '</div>')}
      ${column('ones', 'Ones', `<div class="loose-sticks" role="img" aria-label="${loose} loose sticks">${loose
        ? '<i aria-hidden="true"></i>'.repeat(loose) : '<span>Empty</span>'}</div>`)}
    </div>${state.roundDone ? '' : `<div class="frame-actions">
      <button class="quiet" id="add-stick" data-action="add-stick" ${loose >= 2 ? 'disabled' : ''}>Add a loose stick</button>
      <button class="quiet" id="undo-stick" data-action="undo-stick" ${!loose ? 'disabled' : ''}>Remove a loose stick</button>
      <button class="primary" id="check-bundle" data-action="check-bundle">Check my number</button></div>`}`;
  }

  function handle(button) {
    const { action, place, digit } = button.dataset;
    if (action === 'bundle-sticks') {
      bundled = true;
      return report('Ten sticks make one bundle in the tens column.', 'instruction');
    }
    if (action === 'add-stick' || action === 'undo-stick') {
      loose += action === 'add-stick' ? 1 : -1;
      return report(`There ${loose === 1 ? 'is 1 loose stick' : `are ${loose} loose sticks`} in the ones column.`,
        loose === 2 ? 'ones-0' : 'add-stick');
    }
    if (place) {
      digits[place] = Number(digit);
      return report('', `${place}-${digit}`);
    }
    if (action === 'check-bundle') {
      if (digits.tens === null || digits.ones === null) return report('Choose a digit for each column.', digits.tens === null ? 'tens-0' : 'ones-0');
      if (10 + loose !== task().count) return error(`You built ${10 + loose}. Change the number of loose sticks to make ${task().count}.`,
        10 + loose < task().count ? 'add-stick' : 'undo-stick');
      if (digits.tens !== 1 || digits.ones !== loose) return error('Count the whole bundle once. Then count only the loose sticks for ones.', 'check-bundle');
      return finishRound(`One ten and ${loose} ones make ${task().count}!`);
    }
  }

  function hint() {
    return report(bundled ? 'The tied sticks count as one bundle. Count the loose sticks separately.'
      : 'Count five sticks in each row. Five and five make ten.', 'hint');
  }

  return { reset, prompt, board, handle, hint };
}
