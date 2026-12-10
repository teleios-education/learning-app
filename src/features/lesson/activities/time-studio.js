import { analogueClock } from './boards.js';
import { digitalTime, minuteLabel, sundayWeek } from './time-boards.js';

const dial = [12,1,2,3,4,5,6,7,8,9,10,11];
const pick = (id, label, attributes = '') =>
  `<button class="quiet" type="button" id="${id}" ${attributes}>${label}</button>`;
const action = (id, label, attributes = '') => pick(id, label, `data-action="${id}" ${attributes}`);

export function createTimeStudio({ state, task, choices, report, error, finishRound }) {
  let selectedHand;
  let minuteMark;
  let hourMark;
  let hourSteps;
  let selectedDays;
  let steps;

  function reset() {
    selectedHand = 'long';
    minuteMark = hourMark = null;
    hourSteps = steps = 0;
    selectedDays = [];
  }

  function prompt() {
    const { kind, label, event, start, end, today, direction } = task();
    if (kind === 'clock') return `Show ${label}${event ? ` for ${event}` : ''}. Choose the long or short hand, then tap a clock number or drag the hand to it.`;
    if (kind === 'week') return 'Arrange the days from Sunday to Saturday. Tap a day to put it in the next calendar space.';
    if (kind === 'neighbour') return `Find the day ${direction} ${sundayWeek[today % 7]}. Tap it on the calendar. The star marks where to start.`;
    if (kind === 'day') return steps < 2 ? 'Build a whole day. Add the first 12 hours and then the next 12 hours.' : 'How many hours make one whole day?';
    return steps < (end - start)/5 ? `Find how long the trip takes. Count in five-minute jumps from ${minuteLabel(start)} to ${minuteLabel(end)}.`
      : 'How many minutes did the trip take? Tap the total.';
  }

  function clockBoard() {
    const { hour, minute, event } = task();
    const label = `<p class="frame-target">${event ? `${event} · ` : ''}${task().label}</p>`;
    const model = analogueClock(hourMark === null ? null : hourMark + hourSteps / 12, minuteMark);
    if (state.roundDone) return label + model + `<p class="sum-equation">${digitalTime(hour,minute)}</p>`;
    const controls = `<div class="choices" aria-label="Choose a hand">
      ${action('select-long', 'Long hand', `aria-pressed="${selectedHand === 'long'}" data-drag-icon="↗"`)}
      ${action('select-short', 'Short hand', `aria-pressed="${selectedHand === 'short'}" data-drag-icon="➚"`)}
    </div><div class="clock-positions" role="group" aria-label="Clock numbers">
      ${dial.map(n => pick(`time-dial-${n}`, n, `data-time-dial="${n}" data-basket="time-dial-${n}" aria-label="At ${n}"`)).join('')}
    </div>`;
    const adjust = hourMark !== null ? `<div class="choices">
      ${action('short-step-back', 'Move short hand back a little', hourSteps === 0 ? 'disabled' : '')}
      ${action('short-step-forward', 'Move short hand forward a little', hourSteps === 11 ? 'disabled' : '')}</div>` : '';
    return label + model + controls + adjust + action('check-time-hands', 'Check the clock');
  }

  function weekBoard() {
    const { kind, cards, today } = task();
    if (kind === 'week') {
      const strip = `<ol class="week-days" aria-label="Sunday-first calendar">${sundayWeek.map((_, slot) => `<li><span>${selectedDays[slot] ?? '□'}</span></li>`).join('')}</ol>`;
      return strip + (state.roundDone ? '' : `<div class="choices">${cards.map(day =>
        pick(`week-card-${day}`, day, `data-week-card="${day}" ${selectedDays.includes(day) ? 'disabled' : ''}`)).join('')}</div>`);
    }
    return [0,7].map((start,i) => `<section class="calendar-week"><strong>Week ${i+1}</strong>
      <ol class="week-days">${sundayWeek.map((day,n) => {
        const idx = start + n;
        const isToday = idx === today;
        return `<li>${pick(`weekday-${idx}`, `${day}${isToday ? ' ★' : ''}`, `data-weekday="${idx}" aria-label="${day}, week ${i+1}${isToday ? ', marked day' : ''}" ${isToday || state.roundDone ? 'disabled' : ''}`)}</li>`;
      }).join('')}</ol></section>`).join('');
  }

  function countBoard() {
    const { kind, start, end, name } = task();
    if (kind === 'day') {
      const blocks = ['First 12 hours','Next 12 hours'].map((text,i) => `<li class="${i < steps ? 'time-filled' : ''}">${i < steps ? text : '□'}</li>`);
      return `<ol class="time-track" aria-label="Two halves of a day">${blocks.join('')}</ol>`
        + (state.roundDone ? '' : steps < 2 ? action('time-step', 'Add 12 hours') : choices([12,24,48]));
    }
    const distance = (end - start) / 5;
    const marks = Array.from({ length: distance + 1 }, (_,i) => `<li class="${i === steps ? 'time-filled' : ''}">
      ${i <= steps || i === distance ? minuteLabel(start + i*5) : '·'}</li>`).join('');
    return `<p class="frame-target">🚌 ${name} · ${minuteLabel(start)} to ${minuteLabel(end)}</p><ol class="time-track" aria-label="Trip timeline">${marks}</ol>`
      + (state.roundDone ? '' : steps < distance ? action('time-step', 'Jump five minutes') : choices([(end-start)-5, end-start, (end-start)+10]));
  }

  function board() {
    const { kind } = task();
    return `<div class="time-studio">${kind === 'clock' ? clockBoard()
      : ['week','neighbour'].includes(kind) ? weekBoard() : countBoard()}</div>`;
  }

  function hintText() {
    const { kind, minute } = task();
    if (kind === 'week') return `Start at Sunday and follow one day at a time. Look for the day after ${selectedDays.at(-1) ?? 'Saturday'}.`;
    if (kind === 'neighbour') return task().direction === 'after' ? 'Move one space forward. After Saturday, go to the following Sunday.'
      : 'Move one space back. Before Sunday, look at Saturday in the previous week.';
    if (kind === 'day') return 'One turn of a 12-hour clock is 12 hours. A day takes two turns.';
    if (kind === 'interval') return 'Count the jumps, five minutes each. Keep counting when you reach the next hour.';
    return minute === 0 ? 'Place the long hand on 12 and the short hand right on the hour.'
      : 'Count five minutes for each number from 12 to place the long hand. Start the short hand at the hour you have passed, then move it towards the next hour.';
  }

  function setHand(hand, n) {
    selectedHand = hand;
    if (hand === 'long') minuteMark = n;
    else { hourMark = n; hourSteps = 0; }
    return report(`${hand === 'long' ? 'Long' : 'Short'} hand on ${n}.`, `time-dial-${n}`);
  }

  function answer(value) {
    const { kind, start, end } = task();
    const answer = kind === 'day' ? 24 : end-start;
    if (value !== answer) return error(hintText(), `answer-${value}`);
    return finishRound(kind === 'day' ? '12 hours + 12 hours makes 24 hours in one day.' : `The trip took ${answer} minutes.`);
  }

  function handle(control) {
    if (state.roundDone) return;
    const { action: command, timeDial, weekCard, weekday } = control.dataset;
    const { hour, minute, today, direction } = task();
    if (timeDial !== undefined) return setHand(selectedHand, Number(timeDial));
    if (command === 'select-short' || command === 'select-long') {
      selectedHand = command.slice(7);
      return report('', control.id);
    }
    if (command === 'short-step-forward' || command === 'short-step-back') {
      hourSteps += command.endsWith('forward') ? 1 : -1;
      return report('', hourSteps === 0 || hourSteps === 11 ? 'check-time-hands' : control.id);
    }
    if (command === 'check-time-hands') {
      if (minuteMark !== (minute / 5 || 12)) return error('Check the long hand. Count five minutes for each number from 12.', control.id);
      if (hourMark !== hour || hourSteps !== minute / 5) return error(hintText(), control.id);
      return finishRound(`The clock shows ${digitalTime(hour,minute)}.`);
    }
    if (weekCard !== undefined) {
      if (weekCard !== sundayWeek[selectedDays.length]) return error(hintText(), control.id);
      selectedDays.push(weekCard);
      return selectedDays.length === 7 ? finishRound('A Sunday-first week goes from Sunday to Saturday.') : report('', 'instruction');
    }
    if (weekday !== undefined) {
      const expected = today + (direction === 'after' ? 1 : -1);
      if (Number(weekday) !== expected) return error(hintText(), control.id);
      return finishRound(`${sundayWeek[expected % 7]} comes ${direction} ${sundayWeek[today % 7]}.`);
    }
    if (command === 'time-step') {
      steps++;
      return report('', 'instruction');
    }
  }

  function drop(source, destination) {
    if (task().kind === 'clock' && !state.roundDone && source.action?.startsWith('select-') && destination.startsWith('time-dial-')) {
      setHand(source.action.slice(7), Number(destination.slice(10)));
    }
  }

  return { reset, prompt, board, answer, handle, drop, hint: () => report(hintText(), 'hint') };
}
