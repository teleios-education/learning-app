import { createCountingActivities } from './counting.js';

function useWritingPad(canvas, onInk) {
  const context = canvas.getContext('2d');
  context.strokeStyle = '#287452';
  context.lineWidth = 5;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  let pointer = null;
  let start;
  const point = event => {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.left) * canvas.width / box.width,
      (event.clientY - box.top) * canvas.height / box.height];
  };
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    start = point(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const end = point(event);
    if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 2) return;
    context.beginPath();
    context.moveTo(...start);
    context.lineTo(...end);
    context.stroke();
    start = end;
    onInk();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, e => {
      if (e.pointerId === pointer) pointer = null;
    });
  }
}

export function createNumberSteps(context) {
  const { activity, state, lesson, task, choices, report, error, finishRound } = context;
  const depotSort = createCountingActivities({ ...context, lesson: () => ({ type: 'sort', depot: true }) });
  const written = new Set();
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
    written.clear();
  }

  function prompt() {
    if (sorting()) return depotSort.prompt();
    if (revealed) return 'Look at the number shown beside each writing box. Does your number match?';
    if (writing) return depot() ? 'Count each group of parcels. Write the number in the box below that group.'
      : 'Count each group of stars. Write the number in the box below that group.';
    return depot() ? 'Arrange the house numbers in order from smallest to biggest. Tap a number below to fill the next empty step.'
      : 'Arrange the numbers in order from smallest to biggest. Tap a number below to fill the next empty step.';
  }

  function board() {
    if (sorting()) return depotSort.board();
    if (state.roundDone) return `<ol class="path-stones" aria-label="Numbers in order">${ordered.map(n =>
      `<li class="path-stone">${n}</li>`).join('')}</ol>`;
    if (!writing) {
      return `<ol class="path-stones" aria-label="Number steps">${steps.map(n =>
        `<li class="path-stone ${n === null ? 'missing-stone' : ''}">${n ?? '?'}</li>`).join('')}</ol>
        ${choices(task().numbers.filter(n => !steps.includes(n)))}`;
    }

    return `<div class="write-steps" aria-label="${depot() ? 'Parcel groups' : 'Star groups'}">${ordered.map((n, i) =>
      `<div class="write-step">
        <div class="step-dots" role="img" aria-label="${n} ${depot() ? 'parcels' : 'stars'}">${`<span aria-hidden="true">${depot() ? '📦' : '⭐'}</span>`.repeat(n)}</div>
        <canvas height="80" width="100" data-write-step="${i}" aria-label="Write the number for group ${i + 1}"></canvas>
        <strong class="writing-reference" data-reference hidden>${n}</strong>
      </div>`).join('')}</div>
      <div class="frame-actions">
        <button class="quiet" id="clear-steps" data-action="clear-steps">Start writing over</button>
        <button class="quiet" id="paper-steps" data-action="paper-steps">Use paper instead</button>
        <button class="primary" id="check-writing" data-action="check-writing">Compare my writing</button>
      </div>
      <p id="writing-status" class="sort-help" role="status"></p>
      <button class="primary" id="confirm-writing" data-action="confirm-writing" hidden>My numbers match</button>`;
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
    report(writing ? 'The numbers are in order! Write them beside the groups.' : `${n} is in place.`, 'instruction');
  }

  function afterRender() {
    if (sorting() || !writing || state.roundDone) return;
    activity.querySelectorAll('[data-write-step]').forEach(canvas => {
      useWritingPad(canvas, () => written.add(canvas.dataset.writeStep));
    });
  }

  function status(text) {
    activity.querySelector('#writing-status').textContent = text;
  }

  function revealWriting() {
    if (!paper && written.size !== ordered.length) return status('Write one number in every box, then compare.');
    revealed = true;
    activity.querySelectorAll('[data-reference]').forEach(reference => { reference.hidden = false; });
    status('Check your writing against the numbers beside the boxes. If a number looks different, try writing it again.');
    const confirm = activity.querySelector('#confirm-writing');
    confirm.hidden = false;
    confirm.focus();
  }

  function handle(button) {
    if (sorting()) return depotSort.handle(button);
    const { action } = button.dataset;
    if (action === 'clear-steps') {
      written.clear();
      paper = revealed = false;
      return report('', 'clear-steps');
    }
    if (action === 'paper-steps') {
      paper = true;
      const check = activity.querySelector('#check-writing');
      check.textContent = 'I wrote the numbers on paper';
      status('Write the number for each group on paper. Then tap the button to compare.');
      check.focus();
    }
    if (action === 'check-writing') return revealWriting();
    if (action === 'confirm-writing' && revealed) return finishRound('You put the numbers in order and checked your writing!');
  }

  function hint() {
    if (sorting()) return depotSort.hint();
    if (writing) return status('Touch the objects one at a time. Write the last number you say.');
    return report('Look below the steps. Which of those numbers would you say first when counting?', 'hint');
  }

  return {
    reset, prompt, board, answer, handle, hint, afterRender,
    drop: (source, target) => { if (sorting()) depotSort.drop(source, target); },
  };
}
