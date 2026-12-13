import { tenFrame } from './boards.js';

export function createBundleTen({ task, state, report, error, finishRound }) {
  let step;
  let loose = 0;

  function reset() {
    loose = task().startLoose ?? 0;
    step = task().tie ? 'tie' : stepWithBundle();
  }

  function stepWithBundle() {
    return 10 + loose === task().count ? 'tens' : 'build';
  }

  function prompt() {
    if (step === 'tie') return 'These are 10 loose sticks. Tap “Tie ten sticks together” to make one bundle.';
    const target = task().count;
    if (step === 'tens') return 'Count the tied bundles. Tap how many you see in the Tens box.';
    if (step === 'ones') {
      if (state.stage === 'guided' && loose === 0) return 'There are no loose sticks. Tap 0 in the Ones box.';
      return 'Count the loose sticks. Tap how many you see in the Ones box.';
    }
    if (10 + loose === target) return `You have ${target} sticks. That’s enough! Tap “Check my sticks”.`;
    const button = 10 + loose < target ? 'Add 1 stick' : 'Remove 1 stick';
    return `Make ${target} sticks. Tap “${button}”.`;
  }

  function spokenPrompt() {
    if (step === 'tie') return 'Tap “Tie ten sticks together” to make one bundle.';
    return prompt();
  }

  function board() {
    if (step === 'tie') return `${tenFrame(10, '<i class="loose-stick"></i>', 'stick')}
      <button class="primary" id="bundle-sticks" data-action="bundle-sticks">Tie ten sticks together</button>`;
    const showPlaces = step !== 'build';
    const column = (place, title, art, label, value) => `<div class="bundle-column${step === place ? ' bundle-column-active' : ''}"><strong>${title}</strong>${art}
      <span class="bundle-label">${label}</span>
      ${showPlaces ? `<output aria-label="Digit in the ${place} box">${value ?? '?'}</output>` : ''}
      ${step === place ? `<div class="bundle-digits" role="group" aria-label="Choose the ${place} digit">${[0, 1, 2].map(n =>
        `<button class="number" id="${place}-${n}" data-place="${place}" data-digit="${n}"
          aria-label="${n} ${place}">${n}</button>`).join('')}</div>` : ''}</div>`;
    const sticks = `<div class="bundle-columns">
      ${column('tens', 'Tens', '<div class="stick-bundle" role="img" aria-label="One bundle of ten sticks">' + '<i></i>'.repeat(10) + '</div>',
        step === 'tens' ? 'Tied bundles' : '10 sticks in 1 bundle', step === 'ones' || step === 'done' ? 1 : null)}
      ${column('ones', 'Ones', `<div class="loose-sticks" role="img" aria-label="${loose} loose ${loose === 1 ? 'stick' : 'sticks'}">${'<i></i>'.repeat(loose)}</div>`,
        !loose ? 'No loose sticks' : step === 'build' || step === 'done' ? `${loose} loose ${loose === 1 ? 'stick' : 'sticks'}` : 'Loose sticks',
        step === 'done' ? loose : null)}
    </div>`;
    if (showPlaces) return sticks;
    const total = 10 + loose;
    const target = task().count;
    return `<div class="bundle-tally" aria-label="Stick count">
      <span>Make <strong>${target}</strong></span>
      <span>You have <strong>${total}</strong></span>
    </div>` + sticks + `<div class="frame-actions bundle-actions">
      <button class="${total < target ? 'primary' : 'quiet'}" id="add-stick" data-action="add-stick" ${loose >= 2 ? 'disabled' : ''}>Add 1 stick</button>
      <button class="${total > target ? 'primary' : 'quiet'}" id="undo-stick" data-action="undo-stick" ${!loose ? 'disabled' : ''}>Remove 1 stick</button>
      <button class="${total === target ? 'primary' : 'quiet'}" id="check-sticks" data-action="check-sticks">Check my sticks</button></div>`;
  }

  function handle(button) {
    const { action, place, digit } = button.dataset;
    if (action === 'bundle-sticks') {
      step = stepWithBundle();
      return report('You tied 10 sticks into one bundle.', 'instruction');
    }
    if (action === 'add-stick' || action === 'undo-stick') {
      loose += action === 'add-stick' ? 1 : -1;
      const total = 10 + loose;
      const target = task().count;
      return report('', total === target ? 'check-sticks' : total < target ? 'add-stick' : 'undo-stick');
    }
    if (action === 'check-sticks') {
      const stickTotal = 10 + loose;
      const target = task().count;
      if (stickTotal !== target) {
        const needsMore = stickTotal < target;
        return error(`You have ${stickTotal} sticks. ${needsMore ? 'Add' : 'Remove'} ${Math.abs(target - stickTotal)} to make ${target}.`,
          needsMore ? 'add-stick' : 'undo-stick');
      }
      step = 'tens';
      return report('', 'instruction');
    }
    if (place === 'tens' && step === 'tens') {
      if (Number(digit) !== 1) return error('Look for the green tie. How many bundles can you see?', `tens-${digit}`);
      step = 'ones';
      return report('1 goes in Tens because there is 1 tied bundle.', 'instruction');
    }
    if (place === 'ones' && step === 'ones') {
      if (Number(digit) !== loose) return error('Count only the loose sticks in Ones. If there are none, tap 0.', `ones-${digit}`);
      step = 'done';
      const sticks = loose === 1 ? 'loose stick' : 'loose sticks';
      return finishRound(`10 sticks in the bundle and ${loose} ${sticks} make ${task().count} sticks!`);
    }
  }

  function hint() {
    const hints = {
      tie: 'Count five sticks in each row. Five and five make ten.',
      build: 'The bundle has 10 sticks. Count each loose stick to find how many you have.',
      tens: 'Look at the green tie. Count the whole bundle together.',
      ones: 'Look at the sticks outside the bundle. Count only those sticks.',
    };
    return report(hints[step], 'hint');
  }

  return { reset, prompt, spokenPrompt, board, handle, hint };
}
