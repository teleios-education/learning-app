import { analogueClock } from './boards.js';

const clockNumbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const nextHour = hour => hour % 12 + 1;
const timeLabel = ({ hour, half }) => half ? `half past ${hour}` : `${hour} o’clock`;

export function createClockWorkshop({ state, task, report, error, finishRound }) {
  let longHand;
  let shortHand;
  let placement;
  let between;

  function reset() {
    longHand = shortHand = null;
    placement = 'long';
    between = false;
  }

  function prompt() {
    if (task().kind === 'read') return 'What time does this clock show?';
    const { outing } = task();
    const time = timeLabel(task());
    if (outing) return `Teddy is going to ${outing}. It starts at ${time}. ${placement === 'long'
      ? 'Set the long hand first.' : 'Now set the short hand.'}`;
    return placement === 'long' ? `Show ${time}. Put the long hand in place first.`
      : `Show ${time}. Where should the short hand go?`;
  }

  function readBoard() {
    const { hour, half } = task();
    const labels = [timeLabel({ hour, half }), timeLabel({ hour, half: !half }), timeLabel({ hour: nextHour(hour), half })];
    const order = [0, 1, 2].map((n) => (n + state.round + Number(state.stage === 'check')) % 3);
    return analogueClock(hour + (half ? 0.5 : 0), half ? 6 : 12)
      + (state.roundDone ? '' : `<div class="choices home-choices">${order.map(i =>
        `<button class="quiet" id="answer-${i}" data-answer="${i}">${labels[i]}</button>`).join('')}</div>`);
  }

  function handControls() {
    const positionButtons = clockNumbers.map(hour => `<button class="quiet clock-position" id="clock-position-${hour}"
      data-clock-position="${hour}" aria-label="${between ? `Halfway between ${hour} and ${nextHour(hour)}` : `At ${hour}`}">
      ${between ? `${hour} → ${nextHour(hour)}` : hour}</button>`).join('');
    return (placement === 'short' ? `<div class="choices" aria-label="Place the short hand">
      <button class="quiet" id="clock-direct" data-action="clock-direct" aria-pressed="${!between}">On a number</button>
      <button class="quiet" id="clock-between" data-action="clock-between" aria-pressed="${between}">Between numbers</button>
    </div>` : '') + `<div class="clock-positions" role="group" aria-label="Where the ${placement} hand points">${positionButtons}</div>`;
  }

  function handle(button) {
    const { action, clockPosition } = button.dataset;
    const { hour, half } = task();
    if (action === 'clock-direct' || action === 'clock-between') {
      between = action === 'clock-between';
      return report('', button.id);
    }
    if (clockPosition === undefined) return;
    const position = Number(clockPosition);
    if (placement === 'long') {
      if (position !== (half ? 6 : 12)) return error('The long hand at 12 means o’clock. At 6 it means half past.', button.id);
      longHand = position;
      placement = 'short';
      return report('The long hand is in the right place. Now place the short hand.', 'instruction');
    }
    if (position !== hour || between !== Boolean(half)) {
      return error(half ? 'At half past, the short hand is halfway from the hour named to the next hour.'
        : 'At o’clock, the short hand sits right on the hour named.', button.id);
    }
    shortHand = position + (between ? 0.5 : 0);
    return finishRound(task().outing ? `Teddy’s clock shows ${timeLabel(task())}. Teddy is ready for ${task().outing}!`
      : `Your hands show ${timeLabel(task())}.`);
  }

  function answer(value) {
    if (value !== 0) return error('Look at the long hand first. If it points to 6, the short hand is halfway to the next number.', `answer-${value}`);
    return finishRound(`Yes, the clock shows ${timeLabel(task())}.`);
  }

  function board() {
    if (task().kind === 'read') return readBoard();
    const { outing, icon } = task();
    const scene = outing ? `<div class="clock-outing" aria-hidden="true">🧸 ${icon}</div>` : '';
    return scene + analogueClock(shortHand, longHand) + (state.roundDone ? '' : handControls());
  }
  const hint = () => report('Long hand on 12 means o’clock. Long hand on 6 means half past. The short hand shows the hour.', 'hint');
  return { reset, prompt, board, answer, handle, hint };
}
