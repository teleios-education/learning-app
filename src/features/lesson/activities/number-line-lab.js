import { placeBlocks, placeDigits } from './place-blocks.js';

function hundredSquare(number) {
  const [, tens, ones] = placeDigits(number);
  return `<span class="estimate-grid" role="img" aria-label="${tens} full rows of ten and ${ones} squares in the next row">
    ${Array.from({ length: 100 }, (_, i) => `<span ${i < number ? 'class="filled"' : ''}></span>`).join('')}</span>`;
}

export function createNumberLineLab({ activity, state, task, report, error, finishRound }) {
  let phase;
  let position;
  const bounds = () => {
    if (phase === 'estimate') return [0, 100];
    const min = Math.min(90, Math.floor(task().target / 10) * 10);
    return [min, min + 10];
  };
  const tolerance = 5;

  function reset() {
    phase = 'estimate';
    position = 50;
  }

  function prompt() {
    const { target } = task();
    if (phase === 'estimate') return `Estimate where ${target} belongs. Slide the flag along the line, then check your estimate.`;
    if (phase === 'exact') return `Place ${target} exactly. Move the flag one mark at a time on the close-up line.`;
    if (phase === 'blocks') return `Show ${target} with bundles and loose seeds. Tap the matching card.`;
    return `Show ${target} on a hundred square. Tap the square with that many spaces filled.`;
  }

  function line() {
    const [min, max] = bounds();
    const zoomed = phase === 'exact';
    const tickCount = zoomed ? 11 : 3;
    return `<div class="estimate-line">
      <label for="estimate-slider">${zoomed ? 'Find the exact position' : 'Find a nearby position'}</label>
      <input id="estimate-slider" type="range" min="${min}" max="${max}" step="1" value="${position}"
        aria-valuetext="${zoomed ? position : 'Flag on number line'}">
      <div class="estimate-ticks ${zoomed ? 'estimate-ticks-close' : ''}" aria-hidden="true">${Array.from({ length: tickCount }, (_, i) =>
        `<span>${i === 0 ? min : i === tickCount - 1 ? max : i === (tickCount - 1) / 2 ? (min + max) / 2 : ''}</span>`).join('')}</div>
      ${zoomed ? `<output id="estimate-position" for="estimate-slider">${position}</output>` : ''}
      <button class="primary" type="button" id="check-position" data-action="check-position">${zoomed ? 'Check my number' : 'Check my estimate'}</button>
    </div>`;
  }

  function representations() {
    const blocks = phase === 'blocks';
    return `<div class="estimate-models" aria-label="Choose a model">${task().options.map((n, i) => {
      const [, tens, ones] = placeDigits(n);
      return `<button class="quiet estimate-model" type="button" id="model-choice-${i}" data-model-number="${n}"
        aria-label="${blocks ? `${tens} tens and ${ones} ones` : `${tens} full rows and ${ones} extra squares`}"
        ${state.roundDone ? 'disabled' : ''}>
        ${blocks ? placeBlocks(placeDigits(n), { columns: [1, 2] }) : hundredSquare(n)}</button>`;
    }).join('')}</div>`;
  }

  function board() {
    return phase === 'estimate' || phase === 'exact' ? line() : representations();
  }

  function afterRender() {
    const slider = activity.querySelector('#estimate-slider');
    const output = activity.querySelector('#estimate-position');
    slider?.addEventListener('input', () => {
      position = Number(slider.value);
      if (output) {
        output.value = position;
        slider.setAttribute('aria-valuetext', position);
      } else {
        slider.setAttribute('aria-valuetext', `Around ${Math.round(position / 10) * 10}`);
      }
    });
  }

  function handle(button) {
    if (state.roundDone) return;
    const { target } = task();
    if (button.dataset.action === 'check-position') {
      if (phase === 'estimate') {
        if (Math.abs(position - target) > tolerance) {
          return error(`Move the flag a little ${position < target ? 'to the right' : 'to the left'}. Look at the marked numbers to get closer.`, 'estimate-slider');
        }
        phase = 'exact';
        const [min, max] = bounds();
        position = Math.min(max, Math.max(min, position));
        return report('That estimate is close. Now find the exact mark.', 'estimate-slider');
      }
      if (position !== target) return error(`You’re at ${position}. Move the flag one mark at a time toward ${target}.`, 'estimate-slider');
      phase = 'blocks';
      return report(`You found ${target} on the line. Now build the same number in your head.`, 'instruction');
    }
    if (button.dataset.modelNumber === undefined) return;
    if (Number(button.dataset.modelNumber) !== target) return error('Count the tens first, then add the extra ones.', button.id);
    if (phase === 'blocks') {
      phase = 'grid';
      return report('That’s the right number of bundles and loose seeds. Now find it on the hundred square.', 'instruction');
    }
    return finishRound(`You showed ${target} on a line, with bundles and on a hundred square!`);
  }

  function hint() {
    const { target } = task();
    const text = phase === 'estimate'
      ? `${target} belongs ${target < 50 ? 'between 0 and 50' : 'between 50 and 100'}. Look for the nearer landmark.`
      : phase === 'exact' ? 'Each mark adds one. Use the labels at the ends to count the marks.'
        : 'Count the full groups of ten, then count the extra ones.';
    report(text, 'hint');
  }

  return { reset, prompt, board, afterRender, handle, hint };
}
