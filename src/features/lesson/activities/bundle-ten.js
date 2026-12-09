import { tenFrame } from './boards.js';

export function createBundleTen({ task, state, report, error, finishRound }) {
  let step;
  let loose = 0;
  let digits;

  function reset() {
    step = 'tie';
    loose = 0;
    digits = { tens: null, ones: null };
  }

  function prompt() {
    if (step === 'tie') return 'Tap “Tie ten sticks together” to make one bundle.';
    if (step === 'build') return `Make ${task().count} sticks altogether. The bundle has ten. Add or remove loose sticks, then tap “Check my sticks”.`;
    return `Write ${task().count}. Choose how many bundles are in Tens and how many loose sticks are in Ones.`;
  }

  function board() {
    if (step === 'tie') return `${tenFrame(10, '🪵', 'stick')}
      <button class="primary" id="bundle-sticks" data-action="bundle-sticks">Tie ten sticks together</button>`;
    const column = (place, title, art) => `<div class="bundle-column"><strong>${title}</strong>${art}
      ${step === 'digits' ? `<output aria-label="Digit in the ${place} column">${digits[place] ?? '?'}</output>` : ''}
      ${step === 'digits' && !state.roundDone ? `<div class="bundle-digits" aria-label="Choose the ${place} digit">${[0, 1, 2].map(n =>
        `<button class="number" id="${place}-${n}" data-place="${place}" data-digit="${n}"
          aria-label="${n} ${place}" aria-pressed="${digits[place] === n}">${n}</button>`).join('')}</div>` : ''}</div>`;
    const sticks = `<div class="bundle-columns">
      ${column('tens', 'Tens', '<div class="stick-bundle" role="img" aria-label="One bundle of ten sticks">'+ '<i></i>'.repeat(10) + '</div>')}
      ${column('ones', 'Ones', `<div class="loose-sticks" role="img" aria-label="${loose} loose sticks">${loose
        ? '<i aria-hidden="true"></i>'.repeat(loose) : '<span>Empty</span>'}</div>`)}
    </div>`;
    if (state.roundDone) return sticks;
    if (step === 'digits') return sticks + `<div class="frame-actions">
      <button class="quiet" id="change-sticks" data-action="change-sticks">Change sticks</button>
      <button class="primary" id="check-bundle" data-action="check-bundle">Check my digits</button></div>`;
    return sticks + `<div class="frame-actions">
      <button class="quiet" id="add-stick" data-action="add-stick" ${loose >= 2 ? 'disabled' : ''}>Add a loose stick</button>
      <button class="quiet" id="undo-stick" data-action="undo-stick" ${!loose ? 'disabled' : ''}>Remove a loose stick</button>
      <button class="primary" id="check-sticks" data-action="check-sticks">Check my sticks</button></div>`;
  }

  function handle(button) {
    const { action, place, digit } = button.dataset;
    if (action === 'bundle-sticks') {
      step = 'build';
      return report('Ten sticks make one bundle in the tens column.', 'instruction');
    }
    if (action === 'add-stick' || action === 'undo-stick') {
      loose += action === 'add-stick' ? 1 : -1;
      return report(`There ${loose === 1 ? 'is 1 loose stick' : `are ${loose} loose sticks`} in the ones column.`,
        loose === 2 ? 'check-sticks' : 'add-stick');
    }
    if (action === 'check-sticks') {
      const stickTotal = 10 + loose;
      const target = task().count;
      if (stickTotal !== target) {
        const needsMore = stickTotal < target;
        return error(`The sticks show ${stickTotal}. ${needsMore ? 'Add' : 'Remove'} loose sticks to make ${target}.`,
          needsMore ? 'add-stick' : 'undo-stick');
      }
      step = 'digits';
      return report('', 'instruction');
    }
    if (action === 'change-sticks') {
      step = 'build';
      digits = { tens: null, ones: null };
      return report('', 'instruction');
    }
    if (place) {
      digits[place] = Number(digit);
      return report('', `${place}-${digit}`);
    }
    if (action === 'check-bundle') {
      if (digits.tens === null || digits.ones === null) return report('Choose a digit for each column.', digits.tens === null ? 'tens-0' : 'ones-0');
      if (digits.tens !== 1) return error(`You chose ${digits.tens} tens. Count the tied bundles in the Tens column.`, `tens-${digits.tens}`);
      if (digits.ones !== loose) return error(`You chose ${digits.ones} ones. Count the loose sticks in the Ones column.`, `ones-${digits.ones}`);
      const ones = loose === 1 ? 'one one' : `${loose} ones`;
      return finishRound(`One ten and ${ones} make ${task().count}!`);
    }
  }

  function hint() {
    const hints = {
      tie: 'Count five sticks in each row. Five and five make ten.',
      build: 'Start at ten. Count on for each loose stick you add.',
      digits: 'Count the tied bundles for the tens digit. Count the loose sticks for the ones digit.',
    };
    return report(hints[step], 'hint');
  }

  return { reset, prompt, board, handle, hint };
}
