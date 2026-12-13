import { measuringVessel, weighingScale } from './measure-lab.js';
import { measuredObject } from './measure-room.js';

const supplies = {
  length: { unit: 'blocks', action: 'Lay one block', names: [['🎀', 'Blue ribbon'], ['🎀', 'Green ribbon']] },
  weight: { unit: 'weights', action: 'Add one weight', names: [['📦', 'Blue parcel'], ['📦', 'Green parcel']] },
  liquid: { unit: 'scoops', action: 'Add one scoop', names: [['🥤', 'Blue cup'], ['🥤', 'Green cup']] },
  time: { unit: 'seconds', action: 'Count one second', names: [['🧺', 'Unpack the basket'], ['🧸', 'Seat the toys']] },
};

export function createPicnicMeasure({ state, task, nearbyChoices, report, error, finishRound }) {
  let phase;
  let recorded;
  let steps;
  let selected;

  const details = () => supplies[task().kind];
  const unit = () => details().unit;
  const amount = () => task().amounts[recorded.length];

  function reset() {
    phase = 'unit';
    recorded = [];
    steps = 0;
    selected = null;
  }

  function goalPrompt() {
    const { kind, goal, item } = task();
    if (kind === 'length') return `Which ribbon is exactly as long as a table that is ${goal} blocks long?`;
    if (kind === 'time') return 'Which job takes less time?';
    return `Which ${item} ${kind === 'weight' ? 'is ' : ''}${goal}?`;
  }

  function prompt() {
    const { kind, item } = task();
    if (phase === 'unit') {
      if (kind === 'length') return 'What can you lay end to end to measure each ribbon?';
      if (kind === 'weight') return 'What can you put on the other side of the scales to weigh each parcel?';
      if (kind === 'liquid') return 'What can you count as you fill each cup?';
      return 'What can you count on the timer for these short jobs?';
    }
    if (phase === 'reason') return 'Which sentence explains your choice?';
    if (phase === 'compare') return goalPrompt();
    if (steps === amount()) return `How many ${unit()} did you count? Tap the number to save it.`;
    if (kind === 'time') return 'Run the pretend timer one second at a time until the job is done.';
    if (kind === 'weight') return 'Add weights of the same size until both sides are level.';
    if (kind === 'liquid') return 'Fill the cup with scoops of the same size.';
    return `Start at the left edge of the ${item}. Lay blocks of the same size with no gaps.`;
  }

  function visual() {
    const { names } = details();
    const [icon, name] = names[recorded.length];
    const total = amount();
    switch (task().kind) {
      case 'length': return measuredObject([icon, name, total], 'blocks', steps, false);
      case 'weight': return weighingScale([icon, name, total], steps);
      case 'liquid': return `<strong>${name}</strong>` + measuringVessel(total, steps);
      case 'time': return `<div class="time-card"><strong>${name}</strong>
        <span aria-hidden="true">${icon}</span><p class="time-reading">${steps} <small>${steps === 1 ? 'second' : 'seconds'}</small></p>
        <p>${steps === total ? 'Job done!' : 'Still going…'}</p></div>`;
    }
  }

  function explanation() {
    const { kind, goal } = task();
    const name = details().names[selected][1];
    const n = recorded[selected];
    const other = recorded[1 - selected];
    if (kind === 'length') return [`It is ${n} blocks long, the same as the ${goal}-block table.`, `The ${other}-block ribbon is the same length as the ${goal}-block table.`];
    const prefix = kind === 'time' ? `${name} took` : kind === 'liquid' ? `${name} held` : `${name} needed`;
    const word = kind === 'liquid' ? 'more' : 'fewer';
    return [
      `${prefix} ${n} ${unit()}. That is ${word} than ${other}.`,
      `${prefix} ${n} ${unit()}. That is ${word === 'more' ? 'fewer' : 'more'} than ${other}.`,
    ];
  }

  function board() {
    if (phase === 'unit') return `<div class="sum-pair" role="group" aria-label="What you will measure">${details().names.map(([icon, name]) =>
      `<div class="sum-group"><span aria-hidden="true">${icon}</span> <strong>${name}</strong></div>`).join('')}</div>
      <div class="choices" aria-label="Choose what to count">${Object.values(supplies).map(({ unit: label }) =>
        `<button class="quiet" id="picnic-unit-${label}" data-picnic-unit="${label}">${label}</button>`).join('')}</div>`;
    const records = recorded.length ? `<dl class="measurement-records">${recorded.map((n, i) =>
      `<div><dt>${details().names[i][1]}</dt><dd>${n} ${unit()}</dd></div>`).join('')}</dl>` : '';
    if (state.roundDone) return records;
    if (phase === 'measure') {
      return records + visual() + (steps === amount() ? nearbyChoices(amount())
        : `<button class="quiet" id="picnic-measure" data-action="picnic-measure">${details().action}</button>`);
    }
    if (phase === 'compare') return records + `<div class="choices">${details().names.map(([, label], i) =>
      `<button class="quiet" id="picnic-item-${i}" data-picnic-item="${i}">${label}</button>`).join('')}</div>`;
    const order = (state.round + Number(state.stage === 'check')) % 2 ? [1, 0] : [0, 1];
    return records + `<div class="equation-answers">${order.map(i =>
      `<button class="quiet" id="picnic-reason-${i}" data-picnic-reason="${i}">${explanation()[i]}</button>`).join('')}</div>`;
  }

  function answer(n) {
    if (phase !== 'measure' || steps !== amount()) return;
    if (n !== steps) return error(task().kind === 'time' ? 'Read the number on the timer.' : `Count the ${unit()} you used.`, `answer-${n}`);
    recorded.push(n);
    steps = 0;
    if (recorded.length === 2) phase = 'compare';
    return report(`You wrote down ${n} ${unit()}.`, 'instruction');
  }

  function handle(button) {
    if (state.roundDone) return;
    const { action, picnicUnit, picnicItem, picnicReason } = button.dataset;
    if (phase === 'unit' && picnicUnit) {
      if (picnicUnit !== unit()) return error('Think about what you need to measure. Read the question and choose again.', button.id);
      phase = 'measure';
      return report(`Use ${unit()} for both.`, 'instruction');
    }
    if (phase === 'measure' && action === 'picnic-measure') {
      if (steps === amount()) return;
      steps += 1;
      return report('', steps === amount() ? 'instruction' : button.id);
    }
    if (phase === 'compare' && picnicItem !== undefined) {
      const { kind, goal } = task();
      const target = kind === 'length' ? goal : kind === 'liquid' ? Math.max(...recorded) : Math.min(...recorded);
      const index = Number(picnicItem);
      if (recorded[index] !== target) return error('Look at both numbers you wrote down. Check what the question asks for.', button.id);
      selected = index;
      phase = 'reason';
      return report('', 'instruction');
    }
    if (phase === 'reason' && picnicReason !== undefined) {
      if (picnicReason !== '0') return error('Use the two numbers you measured to explain your choice.', button.id);
      return finishRound(explanation()[0]);
    }
  }

  function hint() {
    return report(phase === 'unit' ? 'Start by asking what you are measuring. Use the same thing for both.'
      : phase === 'measure' ? 'Count one at a time. Stop when you reach the end, fill the cup, balance the scales or finish the job.'
        : 'Read the two measurements and compare the numbers.', 'hint');
  }

  return { reset, prompt, board, answer, handle, hint };
}
