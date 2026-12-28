import { analogueClock } from './boards.js';
export function createEverydayMaths({ state, task, report, error, finishRound }) {
  let counted = [];
  function reset() {
    counted = [];
  }

  function homeChoices(labels, unavailable = []) {
    return `<div class="choices home-choices">${labels.map((label, i) =>
      `<button class="quiet" id="answer-${i}" data-answer="${i}" ${state.roundDone || unavailable.includes(i) ? 'disabled' : ''}>${label}</button>`
    ).join('')}</div>`;
  }

  function timeBoard() {
    const { kind, events, event, hour, half, options } = task();
    if (kind === 'clock') return analogueClock(hour + (half ? 0.5 : 0), half ? 6 : 12) + homeChoices(options);
    if (kind === 'part') return `<p class="home-scene"><span aria-hidden="true">${event[0]}</span></p>` + homeChoices(options);
    const timeline = counted.length
      ? `<ol class="routine-events">${counted.map(i => `<li><span aria-hidden="true">${events[i][0]}</span> ${events[i][1]}</li>`).join('')}</ol>`
      : '';
    return timeline + homeChoices(events.map(([icon, label]) => `<span aria-hidden="true">${icon}</span> ${label}`), counted);
  }

  function homePrompt() {
    const model = task();
    if (model.kind === 'sequence') return counted.length ? 'What happens after the last card? Tap the event that comes next.'
      : 'Arrange the events in order from first to last. Tap an event below to add it to the list.';
    return model.kind === 'clock' ? 'What time does the clock show?' : `${model.event[1]} What part of the day is it?`;
  }

  function homeHint() {
    const { kind, half } = task();
    if (kind === 'clock') return half ? 'The long hand at 6 means half past. The short hand has just passed the hour.'
      : 'The long hand at 12 means o’clock. Read the number at the short hand.';
    return 'Think about your own day, starting with when you wake up.';
  }

  function answerHome(n) {
    const model = task();
    const { kind, order, options } = model;
    const expected = kind === 'sequence' ? order[counted.length] : model.right;
    let success = kind === 'clock' ? `Yes! The clock shows ${options[expected].toLowerCase()}.` : 'You got it!';
    if (n !== expected) return error(homeHint(), `answer-${n}`);
    if (kind === 'sequence') {
      counted.push(n);
      const targetCount = order.length;
      if (counted.length < targetCount) return report('In place! What goes next?', 'instruction');
      success = 'You put the day in order!';
    }
    return finishRound(success);
  }

  return { reset, prompt: homePrompt, board: timeBoard, hint: () => error(homeHint(), 'hint'), answer: answerHome, handle() {} };
}
