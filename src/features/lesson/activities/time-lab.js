const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function choices(labels, state) {
  if (state.roundDone) return '';
  return `<div class="choices home-choices">${labels.map((label, i) =>
    `<button class="quiet" id="answer-${i}" data-answer="${i}">${label}</button>`).join('')}</div>`;
}

export function createCalendarTrail({ state, task, nearbyChoices, report, error, finishRound }) {
  const isWeek = () => task().today !== undefined;
  const expectedDay = () => task().today + (task().kind === 'tomorrow' ? 1 : -1);

  function prompt() {
    const { kind } = task();
    const prompts = {
      yesterday: 'The paw print shows today. Which day was yesterday?',
      tomorrow: 'The paw print shows today. Which day is tomorrow?',
      week: 'Count the days in one complete week. How many are there?',
      'now-month': 'Read the date on the feeding card. Which month is it?',
      'next-month': 'Read the date on the feeding card. Which month comes next?',
      year: 'Look at the date on the feeding card. Which year is it?',
    };
    return prompts[kind];
  }

  function weekStrip() {
    const { today, kind } = task();
    const dateCards = (start, name) => `<div class="calendar-week"><strong>${name}</strong><ol class="week-days">${weekdays.map((day, i) => {
      const index = start + i;
      const label = `${day}${index === today ? ' · Today 🐾' : ''}`;
      return `<li>${kind === 'week' || state.roundDone ? `<span>${label}</span>`
        : `<button class="quiet" id="answer-${index}" data-answer="${index}" ${index === today ? 'aria-current="date"' : ''}>${label}</button>`}</li>`;
    }).join('')}</ol></div>`;
    const oneWeek = dateCards(0, 'This week');
    return oneWeek + (kind === 'week' ? state.roundDone ? '' : nearbyChoices(7) : dateCards(7, 'Next week'));
  }

  function calendar() {
    const { month, year, kind } = task();
    const date = `<p class="date-card"><span aria-hidden="true">🐾 </span><strong>12 ${months[month]} ${year}</strong></p>`;
    const options = kind === 'year' ? nearbyChoices(year) : choices(months, state);
    return date + (state.roundDone ? '' : options);
  }

  function answer(value) {
    const { kind, month, year } = task();
    const expected = kind === 'year' ? year : kind === 'week' ? 7 : isWeek() ? expectedDay()
      : kind === 'now-month' ? month : (month + 1) % months.length;
    if (value !== expected) return error(hintText(), `answer-${value}`);
    const label = kind === 'year' ? `${year} is the year on the date card.`
      : kind === 'week' ? 'Seven days make one week.'
        : isWeek() ? `${weekdays[value % 7]} is ${kind}.` : `Yes, ${months[value]}.`;
    return finishRound(label);
  }

  function hintText() {
    if (task().kind === 'year') return 'The year is the four-digit number at the end of the date.';
    if (task().kind === 'week') return 'Count from Monday to Sunday, one number for each day.';
    if (isWeek()) return task().kind === 'yesterday' ? 'Start at today and move one day back.' : 'Move one day forward. After Sunday comes Monday.';
    return 'Find the month word on the card. The months in the list are in order.';
  }

  return { reset: () => {}, prompt, board: () => isWeek() ? weekStrip() : calendar(),
    answer, hint: () => report(hintText(), 'hint'), handle: () => {} };
}

export function createDurationLab({ state, task, nearbyChoices, report, error, finishRound }) {
  const units = ['seconds', 'minutes', 'hours'];
  let ticks;
  let startedAt;
  let elapsed;

  function prompt() {
    const { kind, activity, question, start, end, unit, amount } = task();
    if (kind === 'unit') return `Would you count in seconds, minutes or hours for “${activity.toLowerCase()}”?`;
    if (kind === 'timer') return ticks < amount ? `Tap “Advance one ${unit === 'minutes' ? 'minute' : 'second'}” until the practice timer stops.` : `Look at the timer. Tap the number of ${unit} it shows.`;
    if (kind === 'hours') return `From ${start} o’clock to ${end} o’clock, how many hours does the activity last?`;
    return `Which activity ${kind === 'start' ? 'starts' : 'is'} ${question}?`;
  }

  function board() {
    const { kind, activity, icon, unit, amount, records, start, end } = task();
    if (kind === 'timer') {
      const tickUnit = unit === 'minutes' ? 'minute' : 'second';
      return `<div class="time-card"><span aria-hidden="true">${icon}</span><strong>${activity}</strong>
        <p class="time-reading" aria-label="Timer: ${ticks} ${unit}">${ticks} <small>${ticks === 1 ? tickUnit : unit}</small></p></div>`
        + (state.roundDone ? '' : ticks === amount ? nearbyChoices(amount)
          : `<button class="quiet" id="tick-timer" data-action="tick-timer">Advance one ${tickUnit}</button>`)
        + (state.stage === 'guided' && !state.roundDone ? realTimer() : '');
    }
    if (kind === 'hours') {
      return `<div class="time-card"><strong>${activity}</strong><ol class="path-stones" aria-label="Hourly timetable">
        ${Array.from({ length: end - start + 1 }, (_, i) => `<li class="path-stone">${start + i}:00</li>`).join('')}
      </ol></div>` + (state.roundDone ? '' : nearbyChoices(end - start));
    }
    if (kind === 'unit') return `<div class="time-card"><span aria-hidden="true">${icon}</span><strong>${activity}</strong></div>` + choices(units, state);
    return choices(records.map(([name, time]) => `<strong>${name}</strong> · ${time} ${kind === 'start' ? 'o’clock' : unit}`), state)
      || `<div class="time-card">${records.map(([name, time]) => `<span>${name} · ${time} ${kind === 'start' ? 'o’clock' : unit}</span>`).join('')}</div>`;
  }

  function realTimer() {
    const reading = elapsed === null ? '' : `<p>Write down the real time: ${elapsed} seconds.</p>`;
    return `<details class="number-writing-guide" ${startedAt !== null || elapsed !== null ? 'open' : ''}>
      <summary>Time a real activity</summary><p>Start the timer, do the action, then stop it.</p>
      <button class="quiet" id="real-timer" data-action="real-timer">${startedAt === null ? 'Start real timer' : 'Stop real timer'}</button>
      ${reading}</details>`;
  }

  function answer(value) {
    const { kind, unit, amount, records, question, start, end } = task();
    let expected;
    let feedback;
    if (kind === 'timer') {
      expected = amount;
      feedback = `You recorded ${amount} ${unit}.`;
    } else if (kind === 'hours') {
      expected = end - start;
      feedback = `You recorded ${expected} ${expected === 1 ? 'hour' : 'hours'}.`;
    } else if (kind === 'unit') {
      expected = units.indexOf(unit);
      feedback = `Measure this activity in ${unit}.`;
    } else {
      const times = records.map(([, time]) => time);
      const smaller = question === 'quicker' || question === 'earlier';
      expected = times.indexOf(smaller ? Math.min(...times) : Math.max(...times));
      feedback = `${records[expected][0]} ${kind === 'start' ? 'starts' : 'is'} ${question}.`;
    }
    if (value !== expected) return error(hintText(), `answer-${value}`);
    return finishRound(feedback);
  }

  function hintText() {
    const { kind, question } = task();
    if (kind === 'timer') return 'Read the number beside the unit on the timer.';
    if (kind === 'hours') return 'Count one hour for each jump from the start to the end of the timetable.';
    if (kind === 'unit') return 'Quick actions take seconds. Some activities take minutes, and much longer ones take hours.';
    return question === 'earlier' || question === 'quicker'
      ? 'Compare the two numbers and find the smaller one.' : 'Compare the two numbers and find the larger one.';
  }

  function handle(button) {
    if (button.dataset.action === 'real-timer') {
      if (startedAt === null) {
        startedAt = performance.now();
        elapsed = null;
      } else {
        elapsed = Math.floor((performance.now() - startedAt) / 1000);
        startedAt = null;
      }
      return report(startedAt === null ? 'The real timer stopped.' : 'The real timer is running.', button.id);
    }
    if (button.dataset.action !== 'tick-timer') return;
    ticks += 1;
    return report(ticks === task().amount ? 'The timer stopped. Write down what it shows.' : '',
      ticks === task().amount ? 'instruction' : 'tick-timer');
  }

  return {
    reset() { ticks = 0; startedAt = elapsed = null; },
    prompt, board, answer, handle, hint: () => report(hintText(), 'hint'),
  };
}
