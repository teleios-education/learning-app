import { coinModel, coinStyles, noteModel, noteValues } from './money-models.js';

const outlineSizes = [31, 40, 48];

export function createMoneyRecognition({ activity, state, task, report, error, finishRound }) {
  let traced;
  const isNote = () => task().kind === 'note' || task().kind === 'note-price';
  const currencyUnit = ({ code, value }) => code === 'ng' ? (value.startsWith('₦') ? 'Naira' : 'Kobo')
    : value.startsWith('£') ? 'Pounds' : 'Pence';

  function prompt() {
    const round = task();
    if (round.kind === 'trace') {
      return traced ? 'Which paper model is the same size as the outline?'
        : `Trace all the way around the play coin on ${round.paper} paper.`;
    }
    if (round.kind === 'pair') return 'Match this coin to its other side.';
    if (round.kind === 'note-price') return `Which one note pays exactly ${round.value}?`;
    if (round.kind === 'unit') return 'Look at the sign or letter beside the number. Tap the name of the money it shows.';
    return 'Read the amount printed on the money. Tap the same amount below.';
  }

  function valueOptions() {
    const { code, kind, value } = task();
    if (kind === 'unit') return code === 'ng' ? ['Kobo', 'Naira'] : ['Pence', 'Pounds'];
    if (isNote()) return noteValues;
    const values = Object.keys(coinStyles[code]);
    const index = values.indexOf(value);
    return [0, 1, 2].map(n => values[(index + n + values.length - 1) % values.length]);
  }

  function options(labels) {
    if (state.roundDone) return '';
    const shift = (state.round + Number(state.stage === 'check')) % labels.length;
    return `<div class="choices money-model-choices">${labels.map((_, position) => {
      const i = (position + shift) % labels.length;
      return `<button class="quiet" id="answer-${i}" data-answer="${i}">${labels[i]}</button>`;
    }).join('')}</div>`;
  }

  function traceBoard() {
    const { paper, value } = task();
    const sheet = `<div class="coin-paper coin-paper-${paper}">
      <strong>${paper === 'brown' ? 'Brown' : 'White'} paper · ${value} model</strong>
      <canvas id="coin-outline-pad" width="180" height="120" aria-label="Trace the circular coin outline"></canvas>
    </div>`;
    if (traced) return sheet + options(outlineSizes.map((radius, i) =>
      `<span class="paper-model" style="--model-size:${radius * 2}px" role="img" aria-label="${['Small', 'Medium', 'Large'][i]} round model"></span>`));
    return sheet + '<div class="frame-actions"><button class="quiet" data-action="clear-coin-trace" id="clear-coin-trace">Start over</button><button class="quiet" data-action="paper-coin-trace" id="paper-coin-trace">Use real paper</button></div>'
      + '<div id="paper-coin-directions" hidden><p>Trace around a coin or a card model with a crayon. Ask a grown-up to check with you.</p><button class="quiet" data-action="paper-traced" id="paper-traced">I traced the outline</button></div>';
  }

  function board() {
    const round = task();
    const { kind, value, code, angle } = round;
    if (kind === 'trace') return traceBoard();
    const values = valueOptions();
    if (kind === 'note-price') {
      return `<p class="frame-target">Price <strong>${value}</strong></p>` + options(values.map(label => noteModel(label)));
    }
    const card = isNote() ? noteModel(value, round) : coinModel(value, code, { angle });
    const labels = kind === 'pair' ? values.map(label => coinModel(label, code, { reverse: true })) : values;
    return `<div class="money-model-preview">${card}</div>` + options(labels);
  }

  function afterRender() {
    if (task()?.kind !== 'trace') return;
    const canvas = activity.querySelector('#coin-outline-pad');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const radius = outlineSizes[task().outline];
    const centreX = 90;
    const centreY = 60;
    ctx.beginPath();
    ctx.arc(centreX, centreY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = traced ? '#286446' : '#856a42';
    ctx.lineWidth = traced ? 4 : 2;
    ctx.stroke();
    if (traced) return;

    const segments = new Set();
    let activePointer = null;
    let previous;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || activePointer !== null) return;
      activePointer = event.pointerId;
      previous = null;
      canvas.setPointerCapture(activePointer);
    });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId !== activePointer) return;
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.x) * canvas.width / rect.width;
      const y = (event.clientY - rect.y) * canvas.height / rect.height;
      if (Math.abs(Math.hypot(x - centreX, y - centreY) - radius) > 10) {
        previous = null;
        return;
      }
      const angle = Math.atan2(y - centreY, x - centreX) + Math.PI;
      segments.add(Math.floor(angle * 4 / Math.PI) % 8);
      if (previous) {
        ctx.beginPath();
        ctx.moveTo(...previous);
        ctx.lineTo(x, y);
        ctx.strokeStyle = '#286446';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      previous = [x, y];
    });
    canvas.addEventListener('pointerup', event => {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      if (segments.size === 8) finishTrace();
    });
    canvas.addEventListener('lostpointercapture', () => { activePointer = null; });
  }

  function finishTrace() {
    traced = true;
    return report('Now match the outline.', 'instruction');
  }

  function answer(index) {
    const round = task();
    if (round.kind === 'trace') {
      if (!traced) return;
      if (index !== round.outline) return error('Compare the size of the paper models with the traced outline.', `answer-${index}`);
      return finishRound('You matched the outline to the same-sized model.');
    }
    const value = round.kind === 'unit' ? currencyUnit(round) : round.value;
    if (valueOptions()[index] !== value) return error(isNote() ? 'Look for the pound sign and the number on the play note.'
      : 'Look for the number and its unit. Size alone cannot tell you the value.', `answer-${index}`);
    return finishRound(round.kind === 'pair' ? `Both pictures show ${value}.` : `Yes. The label is ${value}.`);
  }

  function handle(button) {
    if (button.dataset.action === 'clear-coin-trace') return report('', button.id);
    if (button.dataset.action === 'paper-coin-trace') {
      const directions = activity.querySelector('#paper-coin-directions');
      directions.hidden = false;
      directions.querySelector('button').focus();
    }
    if (button.dataset.action === 'paper-traced') return finishTrace();
  }

  function hint() {
    if (task().kind === 'trace') return report(traced ? 'Look for the circle that is the same size as your outline.' : 'Follow the circle all the way around, or trace it on paper.', 'hint');
    return report('Look at the number and the sign or letter beside it.', 'hint');
  }

  return { reset: () => { traced = false; }, prompt, board, afterRender, answer, handle, hint };
}
