import { tenFrame } from './boards.js';

export function createBundleTen({ lesson, task, state, report, error, finishRound }) {
  let step;
  let loose = 0;

  function reset() {
    loose = task().startLoose ?? 0;
    step = task().tie ? 'tie' : stepWithBundle();
  }

  function stepWithBundle() {
    return 10 + loose === task().count ? 'tens' : 'build';
  }

  const bundle = '<div class="stick-bundle" role="img" aria-label="One bundle of ten sticks">' + '<i></i>'.repeat(10) + '</div>';
  const singles = n => `<div class="loose-sticks" role="img" aria-label="${n} loose sticks">${'<i></i>'.repeat(n)}</div>`;

  function teachingArt(scene) {
    if (scene === 'tied') return `<div class="tie-example">${singles(5)}${singles(5)}<strong>↓</strong>${bundle}<strong>10 sticks</strong></div>`;
    if (scene === 'side') return `<div class="shop-line">${[0,1,2].map(n =>
      `<div>${bundle}${singles(n)}<strong>1<em>${n}</em></strong></div>`).join('')}</div>`;
    const n = scene === 'twoMore' ? 2 : scene === 'extra' ? 1 : 0;
    const left = scene === 'left';
    return `<div class="bundle-columns">
      <div class="bundle-column ${left ? 'bundle-column-active' : ''}"><strong>Tens</strong>${bundle}1 bundle<output>1</output></div>
      <div class="bundle-column ${left ? '' : 'bundle-column-active'}">${left ? '' :
        `<strong>Ones</strong>${singles(n)}${n || 'No'} loose stick${n === 1 ? '' : 's'}<output>${n}</output>`}</div>
    </div>${left ? '' : `<div class="shop-total">1<em>${n}</em> sticks</div>`}`;
  }

  function prompt() {
    const { speech } = lesson();
    if (step === 'tie') return speech.trade;
    if (step === 'tens') return speech.tens;
    if (step === 'ones') return state.stage === 'guided' && !loose ? speech.emptyOnes : speech.ones;
    if (state.stage === 'guided') return [speech.plus, speech.ready, speech.minus][loose];
    return speech['shop' + task().count];
  }

  function board() {
    if (step === 'tie') return `${tenFrame(10, '<i class="loose-stick"></i>', 'stick')}
      <button class="primary" id="bundle-sticks" data-action="bundle-sticks">Tie ten sticks together</button>`;
    const guided = state.stage === 'guided';
    const showPlaces = step !== 'build';
    const column = (place, title, art, label, value) => `<div class="bundle-column${step === place ? ' bundle-column-active' : ''}"><strong>${title}</strong>${art}
      <span class="bundle-label">${label}</span>
      ${showPlaces ? `<output aria-label="Digit in the ${place} box">${value ?? '?'}</output>` : ''}
      ${step === place ? `<div class="bundle-digits" role="group" aria-label="Choose the ${place} digit">${[0, 1, 2].map(n =>
        `<button class="number" id="${place}-${n}" data-place="${place}" data-digit="${n}"
          aria-label="${n} ${place}">${n}</button>`).join('')}</div>` : ''}</div>`;
    const sticks = `<div class="bundle-columns">
      ${column('tens', 'Tens', bundle, 'Tied bundles', step === 'ones' || step === 'done' ? 1 : null)}
      ${column('ones', 'Ones', singles(loose), !loose ? 'No loose sticks' : 'Loose sticks', step === 'done' ? loose : null)}
    </div>`;
    if (showPlaces) return sticks + (state.roundDone ? `<div class="shop-total">1<em>${loose}</em> sticks</div>` : '');
    const total = 10 + loose;
    const target = task().count;
    return `<div class="bundle-tally" aria-label="Stick count">
      <span>Make <strong>${target}</strong></span>
      ${guided ? `<span>You have <strong>${total}</strong></span>` : '<span>🏪 Stick shop</span>'}
    </div>` + sticks + `<div class="frame-actions bundle-actions">
      <button class="${guided && total < target ? 'primary' : 'quiet'}" id="add-stick" data-action="add-stick" ${loose >= 2 ? 'disabled' : ''}>Add 1 stick</button>
      <button class="${guided && total > target ? 'primary' : 'quiet'}" id="undo-stick" data-action="undo-stick" ${!loose ? 'disabled' : ''}>Remove 1 stick</button>
      <button class="${guided && total === target ? 'primary' : 'quiet'}" id="check-sticks" data-action="check-sticks">Check my sticks</button></div>`;
  }

  function handle(button) {
    const { action, place, digit } = button.dataset;
    if (state.roundDone) return;
    if (step === 'tie' && action === 'bundle-sticks') {
      step = stepWithBundle();
      return report('You tied 10 sticks into one bundle.', 'instruction');
    }
    if (step === 'build' && (action === 'add-stick' || action === 'undo-stick')) {
      if (action === 'add-stick' ? loose >= 2 : loose === 0) return;
      loose += action === 'add-stick' ? 1 : -1;
      const total = 10 + loose;
      const target = task().count;
      return report('', state.stage !== 'guided' ? action : total === target ? 'check-sticks' : total < target ? 'add-stick' : 'undo-stick');
    }
    if (step === 'build' && action === 'check-sticks') {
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

  return { reset, teachingArt, prompt, board, handle, hint };
}
