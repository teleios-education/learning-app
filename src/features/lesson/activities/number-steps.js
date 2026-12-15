import { digitModel } from './digit-tracing.js';
import { createCountingActivities } from './counting.js';
import { createDigitRecognizer } from './digit-recognition.js';
import { useWritingPad } from './writing-pad.js';

export function createNumberSteps(context) {
  const { activity, state, lesson, task, choices, report, error, finishRound, visuals } = context;
  const depotSort = createCountingActivities({ ...context, lesson: () => ({ type: 'sort', depot: true }) });
  const inkByBox = new Map();
  const retry = new Set();
  const confirmed = new Set();
  const pads = new Map();
  const recognizeDigit = createDigitRecognizer(visuals.digitStrokes);
  const sorting = () => Array.isArray(task());
  const depot = () => lesson().type === 'parcel-depot';
  let ordered;
  let steps;
  let writing;
  let revealed;
  let paper;

  function reset() {
    if (sorting()) return depotSort.reset();
    ordered = [...task().numbers].sort((a, b) => a - b);
    steps = task().steps ? [...task().steps] : ordered.map(() => null);
    writing = revealed = paper = false;
    inkByBox.clear();
    retry.clear();
    confirmed.clear();
    pads.clear();
  }

  function prompt() {
    if (sorting()) return depotSort.prompt();
    if (revealed) return 'Look at the number shown beside each writing box. Does your number match?';
    if (writing) return depot() ? 'Count each group of parcels. Write the number in the box below that group.'
      : 'Count each group of stars. Write the number in the box below that group.';
    return depot() ? 'Arrange the house numbers in order from smallest to biggest. Tap a number below to fill the next empty step.'
      : 'Arrange the numbers in order from smallest to biggest. Tap a number below to fill the next empty step.';
  }

  function staircase(values, focus = -1) {
    return `<ol class="star-stairs" aria-label="Number steps">${values.map((n, i) => {
      const current = i === focus;
      const count = i + 1;
      const showStars = n !== null || state.stage === 'guided';
      return `<li style="--level:${count}" class="${current ? 'next-step' : ''}"
        ${current && n === null ? 'data-basket="next-step"' : ''}
        aria-label="${showStars ? count + (count === 1 ? ' star' : ' stars') : 'Empty step'}${current ? ', next step' : ''}">
        <b>${n ?? (current ? '?' : '')}</b>
        <span aria-hidden="true">${showStars ? '⭐'.repeat(count) : ''}</span></li>`;
    }).join('')}</ol>`;
  }

  function teachingArt(scene) {
    if (scene === 'grow') return staircase([1, 2, 3]);
    if (scene === 'gap') return staircase([1, 2, 3, 4, 5], 3);
    return `<div class="star-copy">${[1, 2, 3, 4, 5].map(n =>
      `<div><span>${'⭐'.repeat(n)}</span><b>${n === 3 ? digitModel(n, visuals.digitStrokes) : n}</b></div>`).join('')}</div>`;
  }

  function board() {
    if (sorting()) return depotSort.board();
    if (!writing && !depot()) {
      if (state.roundDone) return staircase(steps);
      const cards = task().numbers.filter(n => !steps.includes(n));
      return staircase(steps, steps.indexOf(null)) + `<div class="choices step-cards">${cards.map(n =>
        `<button class="number" id="answer-${n}" data-answer="${n}" data-drag-icon="${n}">${n}</button>`).join('')}</div>
        <p class="step-help">You can also drag a number to the yellow step.</p>`;
    }
    if (!writing) {
      return `<ol class="path-stones" aria-label="Number steps">${steps.map(n =>
        `<li class="path-stone ${n === null ? 'missing-stone' : ''}">${n ?? '?'}</li>`).join('')}</ol>
        ${choices(task().numbers.filter(n => !steps.includes(n)))}`;
    }

    const groups = `<div class="write-steps${depot() ? '' : ' star-writing'}" aria-label="${depot() ? 'Parcel groups' : 'Star groups'}">${ordered.map((n, i) => {
      const checked = state.roundDone || confirmed.has(i);
      return `<div class="write-step${checked ? ' write-step-confirmed' : ''}">
        <div class="step-dots" role="img" aria-label="${n} ${depot() ? 'parcels' : 'stars'}">${`<span aria-hidden="true">${depot() ? '📦' : '⭐'}</span>`.repeat(n)}</div>
        <canvas height="80" width="100" data-write-step="${i}" aria-label="Write the number for group ${i + 1}"></canvas>
        <strong class="writing-reference" data-reference ${checked || (!paper && retry.has(i)) || (paper && revealed) ? '' : 'hidden'}>${n}</strong>
        ${checked ? '<span class="writing-confirmed">✓ Checked</span>' : paper ? '' :
          retry.has(i) ? `<button class="quiet" id="retry-box-${i}" data-writing-index="${i}" data-action="retry-box"
            aria-label="Try group ${i + 1} again">Try again</button>` :
          `<button class="quiet" id="check-box-${i}" data-writing-index="${i}" data-action="check-box"
            aria-label="Check group ${i + 1}" ${inkByBox.has(i) ? '' : 'disabled'}>Check</button>`}
      </div>`;
    }).join('')}</div>`;
    if (state.roundDone) return groups;
    return `${groups}<div class="frame-actions">
        <button class="quiet" id="clear-steps" data-action="clear-steps">Start writing over</button>
        <button class="quiet" id="paper-steps" data-action="paper-steps" ${paper ? 'hidden' : ''}>Use paper instead</button>
        <button class="primary" id="check-writing" data-action="check-writing" ${paper && !revealed ? '' : 'hidden'}>I wrote the numbers on paper</button>
      </div>
      <p id="writing-status" class="sort-help" role="status" tabindex="-1">${paper ? '' : 'Tap Check after you write each number.'}</p>
      <button class="primary" id="confirm-writing" data-action="confirm-writing" ${paper && revealed ? '' : 'hidden'}>My numbers match</button>`;
  }

  function answer(n) {
    if (sorting()) return depotSort.answer(n);
    if (writing) return;
    const next = steps.indexOf(null);
    if (n !== ordered[next]) {
      return error('Look below the steps. Tap the smallest number you can see there.', `answer-${n}`);
    }
    steps[next] = n;
    writing = !steps.includes(null);
    // Only ordering errors trigger this retry. Handwriting has already been checked.
    if (writing && state.alternate && !depot()) {
      writing = false;
      return finishRound('You put the numbers in order!');
    }
    report(writing ? '' : `${n} is in place.`, 'instruction');
  }

  function afterRender() {
    if (state.stage === 'intro' || state.stage === 'complete' || sorting() || !writing) return;
    activity.querySelectorAll('[data-write-step]').forEach(canvas => {
      const index = Number(canvas.dataset.writeStep);
      const saved = pads.get(index);
      const pad = saved ?? canvas;
      if (saved) canvas.replaceWith(saved);
      const locked = state.roundDone || confirmed.has(index);
      pad.setAttribute('aria-label', locked ? `Checked number for group ${index + 1}` : `Write the number for group ${index + 1}`);
      pad.setAttribute('aria-disabled', String(locked || paper || retry.has(index)));
      if (saved) return;
      pads.set(index, pad);
      useWritingPad(pad, segment => {
        if (!inkByBox.has(index)) {
          inkByBox.set(index, []);
          activity.querySelector(`#check-box-${index}`).disabled = false;
        }
        inkByBox.get(index).push(segment);
      }, () => !paper && !confirmed.has(index) && !retry.has(index));
    });
  }

  function status(text) {
    activity.querySelector('#writing-status').textContent = text;
  }

  function eraseBox(index) {
    const pad = pads.get(index);
    pad.getContext('2d').clearRect(0, 0, pad.width, pad.height);
    inkByBox.delete(index);
    retry.delete(index);
  }

  function checkBox(index) {
    if (paper || confirmed.has(index) || retry.has(index) || !inkByBox.has(index)) return;
    const digit = recognizeDigit(inkByBox.get(index));
    if (digit !== ordered[index]) {
      retry.add(index);
      report(digit === null ? 'Try writing one clear number like the example.' : 'Count the group again, then try writing the example number.', `retry-box-${index}`);
      return;
    }
    confirmed.add(index);
    if (confirmed.size === ordered.length) return finishWriting();
    report('', 'writing-status');
    status('Checked! Choose another box.');
  }

  function finishWriting() {
    return finishRound('You put the numbers in order and checked your writing!');
  }

  function handle(button) {
    if (sorting()) return depotSort.handle(button);
    const { action, writingIndex } = button.dataset;
    if (action === 'check-box') return checkBox(Number(writingIndex));
    if (action === 'retry-box') {
      eraseBox(Number(writingIndex));
      report('', 'writing-status');
      return status('Write your number again, then tap Check.');
    }
    if (action === 'clear-steps') {
      for (const index of pads.keys()) if (!confirmed.has(index)) eraseBox(index);
      paper = revealed = false;
      report('', 'clear-steps');
      return status(confirmed.size ? 'Checked numbers stayed in their boxes.' : 'Write your numbers again.');
    }
    if (action === 'paper-steps') {
      paper = true;
      report('', 'check-writing');
      return status('Write the numbers you still need to check on paper. Then tap the button to compare.');
    }
    if (action === 'check-writing' && paper) {
      revealed = true;
      report('', 'confirm-writing');
      return status('Compare the numbers you wrote on paper with the numbers shown.');
    }
    if (action === 'confirm-writing' && paper && revealed) return finishWriting();
  }

  function hint() {
    if (sorting()) return depotSort.hint();
    if (writing) return status('Touch the objects one at a time. Write the last number you say.');
    return report('Look below the steps. Which of those numbers would you say first when counting?', 'hint');
  }

  return {
    teachingArt, reset, prompt, board, answer, handle, hint, afterRender,
    continueInBoard: () => !sorting() && writing,
    drop(source, target) {
      if (sorting()) return depotSort.drop(source, target);
      if (!depot() && !writing && target === 'next-step' && source.answer !== undefined) answer(Number(source.answer));
    },
  };
}
