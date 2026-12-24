import { createDigitRecognizer } from './digit-recognition.js';
import { useWritingPad } from './writing-pad.js';
import { tenFrame } from './boards.js';
import { digitModel, mountDigitTracing } from './digit-tracing.js';
export function createTracing({ activity, state, lesson, task, choices, render, report, error, finishRound, visuals }) {
  let traceReady = false;
  let copying = false;
  let ink = [];
  let acceptedOne;
  let failed = false;
  let recognize;
  const freehand = () => copying || Boolean(task().treat);
  const { digitStrokes } = visuals;

  const model = n => n === 10
    ? `<span class="ten-model">${digitModel(1, digitStrokes)}${digitModel(0, digitStrokes)}</span>`
    : digitModel(n, digitStrokes);

  function starFrame(n) {
    return `<div class="star-page">${tenFrame(n, state.alternate ? '🌟' : '⭐', 'star')}</div>`;
  }

  function teachingArt(scene) {
    if (scene === 'all') return `<div class="digit-gallery">${lesson().strokesHelp.map((_, n) =>
      `<div>${model(n)}<strong>${['zero', 'one', 'two', 'three', 'four', 'five'][n]}</strong></div>`).join('')}</div>`;
    return `<div class="digit-example">${starFrame(scene)}${model(scene)}
      <button class="quiet" data-action="repeat-digit">Watch again</button></div>`;
  }

  function prompt() {
    if (task().count === 10 && lesson().speech) {
      if (task().treat) return acceptedOne ? lesson().speech.right : lesson().speech.pair;
      if (traceReady) return lesson().speech.trace10;
    }
    if (task().treat) return lesson().recallPrompt;
    if (copying) return lesson().copyPrompt;
    if (!traceReady) return 'How many stars are in the frame? Choose the matching number.';
    return task().count === 5
      ? 'Start at the green dot. Go down and around, then draw the top dash.'
      : `Start at the green dot and trace the number ${task().count}.`;
  }

  function answer(n) {
    if (n !== task().count) return error('Count the stars one at a time. Then choose their number.', `answer-${n}`);
    traceReady = true;
    return report(lesson().strokesHelp ? '' : 'You found it! Now write the number.', 'instruction');
  }

  function replayDigit(container) {
    for (const line of container.querySelectorAll('.pencil-line')) {
      for (const animation of line.getAnimations()) {
        animation.cancel();
        animation.play();
      }
    }
  }

  function hint() {
    if (freehand()) {
      activity.querySelector('#trace-status').textContent = copying
        ? 'Watch the line in the example. Write the same shape in the box.'
        : lesson().speech ? 'Count each picture once. An empty box means zero.'
        : 'Count each treat once. If the plate is empty, write zero.';
      return;
    }
    if (traceReady) {
      const demo = activity.querySelector('.digit-preview');
      if (demo && !demo.hidden) {
        demo.querySelector('p').textContent = 'Watch the purple line. Choose “My turn” to try it yourself.';
        replayDigit(demo);
        return;
      }
      activity.querySelector('#trace-status').textContent = 'Start at the green dot. Follow the wide line slowly.';
      return;
    }
    return report('Point to one star at a time. If there are no stars, the number is zero.', 'hint');
  }

  function writingBoard() {
    const { count, treat } = task();
    const done = state.roundDone;
    const ten = count === 10;
    const pad = (id, label, locked) => `<canvas id="${id}" width="${ten ? 160 : 360}" height="180" aria-label="${label}" aria-disabled="${locked}"></canvas>`;
    const single = pad('trace-pad', 'Write your number', done || failed);
    const pair = ten ? `<div class="ten-pads">${acceptedOne
      ? pad('locked-one', 'First digit checked', true) + pad('trace-pad', 'Write the second digit', done || failed)
      : pad('trace-pad', 'Write the first digit', failed) + '<span></span>'}</div>` : '';
    const plate = lesson().speech ? tenFrame(count, treat, 'picture') : treat ? `<div class="treat-plate${state.alternate ? ' new-plate' : ''}" role="img" aria-label="Plate with ${count} treats">
      ${Array.from({ length: count }, () => `<span>${treat}</span>`).join('')}</div>` : '';
    return `<div class="writing-page free-writing">
      ${plate}
      ${copying || failed || done ? `<div class="copy-model">${model(count)}<b>${done ? '✓ ' + count : 'Copy this'}</b></div>` : ''}
      ${ten ? pair : single}
      <p class="trace-status" id="trace-status" role="status">${failed ? 'Look at the example. Tap Try again.' : ''}</p>
      ${done ? '' : `<div class="frame-actions">
        ${failed ? '' : '<button class="primary" data-action="check-digit" id="check-digit" disabled>Check</button>'}
        <button class="quiet" id="clear-trace" data-action="clear-trace">${failed ? 'Try again' : 'Start over'}</button>
        <button class="quiet" data-action="paper-trace">Use paper instead</button>
      </div>
      <div id="paper-trace" hidden>
        <p>Write your number on paper. Ask a grown-up to check it with you.</p>
        <button class="quiet" data-action="finish-trace">I wrote it on paper</button>
      </div>`}
    </div>`;
  }

  function numeralBoard() {
    if (freehand()) return writingBoard();
    const n = task().count;
    if (!traceReady) {
      const range = (lesson().largestChoice ?? 10) + 1;
      const numbers = [n, (n + 2) % range, (n + 5) % range];
      const rotation = (state.round + (state.stage === 'check' ? 1 : 0) + (state.alternate ? 1 : 0)) % numbers.length;
      return (lesson().strokesHelp ? starFrame(n) : tenFrame(n, state.alternate ? '🌟' : '⭐', 'star')) + choices([...numbers.slice(rotation), ...numbers.slice(0, rotation)]);
    }
    const guide = lesson().strokesHelp;
    const show = guide && !state.roundDone;
    return `<div class="${guide ? 'writing-page' : 'trace-sheet'}">
      <p class="trace-target">Write <strong>${n}</strong></p>
      ${show ? `<div class="digit-preview" hidden>${model(n)}<p>${guide[n]}</p></div>` : ''}
      <canvas id="trace-pad" width="360" height="180" aria-label="Draw the number ${n}"></canvas>
      <p id="trace-status" class="trace-status" role="status">${n === 5 ? (state.roundDone ? '' : 'Go down and around first.') : 'Follow one line at a time.'}</p>
      <div class="frame-actions">
        ${show ? '<button class="quiet" data-action="show-digit" aria-expanded="false">Show me</button>' : ''}
        ${state.roundDone ? '' : '<button class="quiet" id="clear-trace" data-action="clear-trace">Start over</button><button class="quiet" data-action="paper-trace">Use paper instead</button>'}
      </div>
      <div id="paper-trace" hidden>
        <p>Copy the number onto paper. Ask a grown-up to look at it with you.</p>
        <button class="quiet" data-action="finish-trace">I wrote it on paper</button>
      </div></div>`;
  }

  function setupTrace() {
    const canvas = activity.querySelector('#trace-pad');
    if (!canvas) return;
    if (freehand()) {
      if (acceptedOne) activity.querySelector('#locked-one').getContext('2d').putImageData(acceptedOne, 0, 0);
      const ctx = canvas.getContext('2d');
      useWritingPad(canvas, segment => {
        ink.push(segment);
        activity.querySelector('#check-digit').disabled = false;
      }, () => !failed && !state.roundDone);
      for (const [a, b] of ink) {
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.stroke();
      }
      return;
    }
    mountDigitTracing(canvas, {
      fade: Boolean(lesson().copyPrompt || lesson().speech),
      numeral: task().count, digitStrokes, done: state.roundDone,
      status: activity.querySelector('#trace-status'),
      onDone: () => {
        if (!lesson().copyPrompt) return finishRound('You wrote the number!');
        copying = true;
        report('', 'instruction');
      },
    });
  }

  function handle(button) {
    const { action } = button.dataset;
    if (action === 'repeat-digit') return replayDigit(button.parentElement);
    if (action === 'show-digit') {
      const demo = activity.querySelector('.digit-preview');
      demo.hidden = !demo.hidden;
      demo.querySelector('p').textContent = lesson().strokesHelp[task().count];
      activity.querySelector('#trace-pad').hidden = !demo.hidden;
      activity.querySelector('#trace-status').hidden = !demo.hidden;
      activity.querySelector('#clear-trace').hidden = !demo.hidden;
      button.setAttribute('aria-expanded', String(!demo.hidden));
      button.textContent = demo.hidden ? 'Show me' : 'My turn';
      return;
    }
    if (action === 'clear-trace') {
      ink = [];
      failed = false;
      return report('', 'clear-trace');
    }
    if (action === 'check-digit' && ink.length && !failed && !state.roundDone) {
      recognize ??= createDigitRecognizer(digitStrokes);
      const ten = task().count === 10;
      const expected = ten ? (acceptedOne ? 0 : 1) : task().count;
      if (recognize(ink) !== expected) {
        failed = true;
        return error('Let’s practise that shape again.', 'clear-trace');
      }
      if (ten && !acceptedOne) {
        const canvas = activity.querySelector('#trace-pad');
        acceptedOne = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
        ink = [];
        return report('✓ First digit checked!', 'instruction');
      }
      return finishRound('You wrote ' + task().count + '!');
    }
    if (action === 'paper-trace') {
      const paper = activity.querySelector('#paper-trace');
      paper.hidden = false;
      paper.querySelector('button').focus();
      return;
    }
    if (action === 'finish-trace') return finishRound('Well done for writing it on paper!');
  }

  return {
    teachingArt, prompt, hint, answer, board: numeralBoard, afterRender: setupTrace, handle,
    reset() {
      acceptedOne = null;
      traceReady = copying = failed = false;
      ink = [];
    },
  };
}
