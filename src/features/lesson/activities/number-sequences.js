import { placeBlocks, placeDigits } from './place-blocks.js';

export function createNumberSequences({ activity, state, task, choices, report, error, finishRound }) {
  let filled;
  let writing;
  const order = () => [...task().numbers].sort((a, b) => task().reverse ? b - a : a - b);
  const target = () => task().path ? task().path[filled.length + 1] : order()[filled.length];

  function reset() {
    filled = [];
    writing = false;
  }

  function prompt() {
    const { numbers, path, step, reverse, scene } = task();
    if (writing) return 'Write the shelf labels in the order you made. Use commas or spaces between the numbers.';
    if (numbers) return `Arrange the numbers in order from ${reverse ? 'biggest to smallest' : 'smallest to biggest'}. Tap a number to put it on the next shelf.`;
    const moving = path[1] > path[0] ? 'forward' : 'backward';
    const start = filled.at(-1) ?? path[0];
    if (step) return `${scene ? scene + ' ' : ''}Count ${moving} in ${step}s from ${start}. ${task().write ? 'Write' : 'Tap'} the next number.`;
    return `Move the van ${moving} ${Math.abs(path.at(-1) - path[0])} spaces altogether. ${task().explain ?? 'Tap the next stop.'}`;
  }

  function display(values, label, icons) {
    return `<ol class="path-stones sequence-stones" aria-label="${label}">${values.map((n, i) =>
      `<li class="path-stone ${n === null ? 'missing-stone' : ''}">${icons && i === filled.length ? '<span aria-hidden="true">🚚 </span>' : ''}${n ?? '?'}</li>`).join('')}</ol>`;
  }

  function board() {
    const { numbers, path, step, write, windowStart } = task();
    const track = numbers ? display(numbers.map((_, i) => filled[i] ?? null), 'Library shelves')
      : display(path.map((n, i) => i <= filled.length ? n : null), 'Number route', !step);
    const chart = windowStart === undefined ? '' : `<div class="hundred-chart mini-hundred-chart" aria-label="Number chart">
      ${Array.from({ length: 40 }, (_, i) => i + windowStart).map(n =>
        `<span class="${(filled.at(-1) ?? path[0]) === n ? 'chart-target' : ''}">${n}</span>`).join('')}</div>`;
    const blocks = task().blocks ? placeBlocks(placeDigits(filled.at(-1) ?? path[0]), { columns: [1, 2] }) : '';
    if (state.roundDone) return chart + track + blocks;
    if (writing || write) return (writing ? '' : chart + track) + `<form class="number-entry" id="sequence-entry">
      <label for="sequence-answer">${writing ? 'Numbers in shelf order' : 'Next number'}</label>
      <input id="sequence-answer" inputmode="${writing ? 'text' : 'numeric'}" maxlength="28" autocomplete="off">
      <button class="primary" type="submit">Check my answer</button></form>`;
    if (numbers) return track + choices(numbers.filter(n => !filled.includes(n)));
    const expected = target();
    const before = filled.at(-1) ?? path[0];
    const options = task().choices?.[filled.length] ?? [expected, before, expected + 1];
    return chart + track + blocks + choices([...new Set(options)].sort((a,b) => state.round % 2 ? a-b : b-a));
  }

  function hintText() {
    const { numbers, reverse, step } = task();
    if (numbers) return writing ? 'Think of the numbers you put on the shelf first and last.'
      : `Look at the numbers still below the shelf. Compare hundreds, then tens, then ones to find the ${reverse ? 'biggest' : 'smallest'}.`;
    if (step === 10) return 'A jump of ten changes the tens. The ones digit stays the same.';
    if (step) return `Make each jump exactly ${step} spaces.`;
    return task().hint ?? 'Work out how far you still need to go.';
  }

  function answer(value, focus = `answer-${value}`) {
    const { path, writeOrder } = task();
    if (value !== target()) return error(hintText(), focus);
    filled.push(value);
    if (filled.length === (path ? path.length - 1 : task().numbers.length)) {
      if (!writeOrder) return finishRound(path ? (task().success ?? 'You reached the last stop!') : 'Your shelf is in order!');
      writing = true;
      return report('Your shelf is in order. Write the numbers from memory.', 'sequence-answer');
    }
    return report(path ? `You landed on ${value}.` : `${value} is on the shelf.`, path && task().write ? 'sequence-answer' : 'instruction');
  }

  function afterRender() {
    const input = activity.querySelector('#sequence-answer');
    activity.querySelector('#sequence-entry')?.addEventListener('submit', event => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return report('Write your answer first.', input.id);
      if (writing) {
        if (value.split(/[ ,]+/).join(',') === order().join(',')) return finishRound('You wrote the shelf labels in order!');
        return error(hintText(), input.id);
      }
      return answer(Number(value), input.id);
    });
  }

  return { reset, prompt, board, answer, afterRender, handle() {}, hint: () => report(hintText(), 'hint') };
}
