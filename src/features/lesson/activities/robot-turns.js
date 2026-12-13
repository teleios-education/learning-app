const headings = ['up', 'right', 'down', 'left'];
const turnNames = ['a quarter', 'a half', 'a three-quarter', 'a whole'];
const directions = { clockwise: 1, anticlockwise: -1 };

function headingAt(quarterPosition) {
  return headings[((quarterPosition % 4) + 4) % 4];
}

export function createRobotTurns({ state, task, report, error, finishRound }) {
  let steps;
  let previous;
  let prediction;

  function reset() {
    steps = 0;
    previous = 0;
    prediction = null;
  }

  function prompt() {
    const { start, quarters, direction } = task();
    if (prediction === null) return `Start facing ${start}. Where will the robot face after ${turnNames[quarters - 1]} turn ${direction}?`;
    return `Now show ${turnNames[quarters - 1]} turn ${direction}. Tap one quarter turn at a time, then check.`;
  }

  function board() {
    const start = headings.indexOf(task().start);
    const total = steps * 90 + start * 90;
    const from = previous * 90 + start * 90;
    const facing = headingAt(start + steps);
    return `<div class="turn-dial" role="img" aria-label="The robot faces ${facing}">
      ${headings.map(heading => `<span class="turn-label turn-label-${heading}" aria-hidden="true">${heading}</span>`).join('')}
      <span class="turn-sweep" aria-hidden="true" style="--spin-from:${from}deg;--spin-to:${total}deg"><span>▲</span></span>
      <span class="turn-robot" aria-hidden="true">🤖</span></div>`
      + (prediction === null ? `<div class="choices">${headings.map((heading, i) => `<button class="quiet" id="answer-${i}" data-answer="${i}">${heading}</button>`).join('')}</div>`
        : `<div class="turn-tally">Now facing <strong>${facing}</strong> · ${Math.abs(steps)} quarter ${Math.abs(steps) === 1 ? 'turn' : 'turns'}
          ${steps ? steps > 0 ? 'clockwise' : 'anticlockwise' : ''}</div>`
        + (state.roundDone ? '' : `<div class="choices turn-controls">
          <button class="quiet" id="turn-clockwise" data-action="clockwise" ${steps === 4 ? 'disabled' : ''}>↻ Quarter turn clockwise</button>
          <button class="quiet" id="turn-anticlockwise" data-action="anticlockwise" ${steps === -4 ? 'disabled' : ''}>↺ Quarter turn anticlockwise</button>
          <button class="quiet" id="reset-turn" data-action="reset-turn">Start turn again</button>
          <button class="primary" id="check-turn" data-action="check-turn">Check my turn</button>
        </div>`));
  }

  function expectedSteps() {
    return task().quarters * directions[task().direction];
  }

  function answer(i) {
    const start = headings.indexOf(task().start);
    if (headings[i] !== headingAt(start + expectedSteps())) {
      return error('Start where the arrow points. Each move to the next label is one quarter turn.', `answer-${i}`);
    }
    prediction = headings[i];
    return report(`You picked ${prediction}. Try the turn to see.`, 'instruction');
  }

  function handle(button) {
    if (state.roundDone || prediction === null) return;
    const { action } = button.dataset;
    if (action === 'reset-turn') {
      steps = 0;
      previous = 0;
      return report('Back at the starting direction.', 'instruction');
    }
    if (Object.hasOwn(directions, action)) {
      if (steps !== 0 && Math.sign(steps) !== directions[action]) {
        return report('To change direction, start the turn again.', 'reset-turn');
      }
      previous = steps;
      steps += directions[action];
      return report('', Math.abs(steps) === 4 ? 'check-turn' : button.id);
    }
    if (action === 'check-turn') {
      previous = steps;
      if (steps !== expectedSteps()) {
        return error('Check both the number of quarter turns and the direction in the clue.', 'check-turn');
      }
      return finishRound(`You made ${turnNames[task().quarters - 1]} turn ${task().direction} and ended facing ${prediction}!`);
    }
  }

  return {
    reset, prompt, board, answer, handle,
    hint: () => {
      previous = steps;
      report('Clockwise follows the hands of a clock. Anticlockwise goes the other way. Count each quarter turn.', 'hint');
    },
  };
}
