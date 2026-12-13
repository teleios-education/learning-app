import { tenFrame } from './boards.js';
import { mountDigitTracing } from './digit-tracing.js';
export function createTracing({ activity, state, lesson, task, choices, render, report, error, finishRound, visuals }) {
  let traceReady = false;
  const { digitStrokes } = visuals;

  function prompt() {
    if (!traceReady) return 'How many stars are in the frame? Choose the matching number.';
    return task().count === 5
      ? 'Start at the green dot. Go down and around, then draw the top dash.'
      : `Start at the green dot and trace the number ${task().count}.`;
  }

  function answer(n) {
    if (n !== task().count) return error('Count the stars one at a time. Then choose their number.', `answer-${n}`);
    traceReady = true;
    return report('You found it! Now write the number.', 'instruction');
  }

  function hint() {
    if (traceReady) {
      activity.querySelector('#trace-status').textContent = 'Start at the green dot. Follow the wide line slowly.';
      return;
    }
    return error('Point to one star at a time. If there are no stars, the number is zero.', 'hint');
  }

  function numeralBoard() {
    const n = task().count;
    if (!traceReady) {
      const range = (lesson().largestChoice ?? 10) + 1;
      const numbers = [n, (n + 2) % range, (n + 5) % range];
      const rotation = (state.round + (state.stage === 'check' ? 1 : 0) + (state.alternate ? 1 : 0)) % numbers.length;
      return tenFrame(n, state.alternate ? '🌟' : '⭐', 'star') + choices([...numbers.slice(rotation), ...numbers.slice(0, rotation)]);
    }
    return `<p class="trace-target">Write <strong>${n}</strong></p>
      <canvas id="trace-pad" width="360" height="180" aria-label="Draw the number ${n}"></canvas>
      <p id="trace-status" class="trace-status" role="status">${n === 5 ? (state.roundDone ? '' : 'Go down and around first.') : 'Follow one line at a time.'}</p>
      <div class="frame-actions">
        ${state.roundDone ? '' : '<button class="quiet" id="clear-trace" data-action="clear-trace">Start over</button><button class="quiet" data-action="paper-trace">Use paper instead</button>'}
      </div>
      <div id="paper-trace" hidden>
        <p>Copy the number onto paper. Ask a grown-up to look at it with you.</p>
        <button class="quiet" data-action="finish-trace">I wrote it on paper</button>
      </div>`;
  }

  function setupTrace() {
    const canvas = activity.querySelector('#trace-pad');
    if (!canvas) return;
    mountDigitTracing(canvas, {
      numeral: task().count, digitStrokes, done: state.roundDone,
      status: activity.querySelector('#trace-status'),
      onDone: () => finishRound('You wrote the number!'),
    });
  }

  function handle(button) {
    const { action } = button.dataset;
    if (action === 'clear-trace') return render('clear-trace');
    if (action === 'paper-trace') {
      const paper = activity.querySelector('#paper-trace');
      paper.hidden = false;
      paper.querySelector('button').focus();
      return;
    }
    if (action === 'finish-trace') return finishRound('Well done for writing it on paper!');
  }

  return { reset: () => { traceReady = false; }, prompt, hint, answer, board: numeralBoard, afterRender: setupTrace, handle };
}
