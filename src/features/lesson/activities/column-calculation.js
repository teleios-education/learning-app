import { placeBlocks, placeDigits, places } from './place-blocks.js';

export function createColumnCalculation({ activity, state, task, report, error, finishRound }) {
  let column;
  let counts;
  let digits;
  let regrouped;
  const subtracting = () => task().operation === '−';
  const columns = () => Math.max(task().a, task().b, total()) >= 100 ? [0, 1, 2] : [1, 2];
  const total = () => task().a + (subtracting() ? -task().b : task().b);
  const needed = () => placeDigits(task().b)[column];
  const mustTrade = () => subtracting() ? counts[column] < needed() : counts[column] >= 10;
  const label = () => places[column].toLowerCase();

  function reset() {
    column = 2;
    const b = placeDigits(task().b);
    counts = placeDigits(task().a).map((count, i) => subtracting() ? count : count + b[i]);
    digits = [null, null, null];
    regrouped = false;
  }

  function prompt() {
    if (mustTrade()) return subtracting()
      ? `There are ${counts[column]} ${label()} and you need to take away ${needed()}. Trade one ${places[column - 1].toLowerCase().slice(0, -1)} first.`
      : `There are ${counts[column]} ${label()}. Trade ten ${label()} for one ${places[column - 1].toLowerCase().slice(0, -1)}.`;
    return `${subtracting() ? 'Subtract' : 'Add'} the ${label()}. Write the result for this column.`;
  }

  function table() {
    const cols = columns();
    const cells = values => cols.map(i => `<td class="${i === column && !state.roundDone ? 'current-place' : ''}">${values[i] ?? '□'}</td>`).join('');
    const operand = value => String(value).padStart(3, ' ').split('');
    return `<table class="column-calculation" aria-label="Calculation in columns"><thead><tr><th></th>
      ${cols.map(i => `<th scope="col">${places[i]}</th>`).join('')}</tr></thead><tbody>
      <tr><th scope="row" aria-label="First number"></th>${cells(operand(task().a))}</tr>
      <tr><th scope="row">${task().operation}</th>${cells(operand(task().b))}</tr>
      <tr class="column-total"><th scope="row">=</th>${cells(digits)}</tr></tbody></table>`;
  }

  function board() {
    const model = state.stage === 'guided' || task().showModel || regrouped || state.roundDone
      ? placeBlocks(counts, { columns: columns() }) : '';
    if (state.roundDone) return table() + model;
    const controls = mustTrade()
      ? `<button class="primary" type="button" id="column-trade" data-action="column-trade">Trade ${subtracting()
        ? `one ${places[column - 1].toLowerCase().slice(0, -1)}` : `ten ${label()}`}</button>`
      : `<form class="number-entry" id="column-entry"><label for="column-answer">${places[column]} digit</label>
         <input id="column-answer" inputmode="numeric" maxlength="1" autocomplete="off">
         <button class="primary" type="submit">Check this digit</button></form>`;
    return table() + model + controls;
  }

  function hintText() {
    if (mustTrade()) return subtracting() ? 'Exchange one bundle from the column on the left for ten pieces in this column.'
      : 'Move ten pieces together into the next place on the left.';
    return subtracting() ? `Start with ${counts[column]} in this column. Take away ${needed()}.`
      : `Count what is in the ${label()} column after any trade.`;
  }

  function afterRender() {
    activity.querySelector('#column-entry')?.addEventListener('submit', event => {
      event.preventDefault();
      const input = activity.querySelector('#column-answer');
      if (!input.value.trim()) return report('Write a digit first.', input.id);
      const expected = counts[column] - (subtracting() ? needed() : 0);
      if (Number(input.value) !== expected) return error(hintText(), input.id);
      digits[column] = expected;
      counts[column] = expected;
      if (column === columns()[0]) return finishRound(`${task().a} ${task().operation} ${task().b} = ${total()}.`);
      column -= 1;
      return report('That digit is in place. Move one column left.', mustTrade() ? 'column-trade' : 'column-answer');
    });
  }

  function handle(button) {
    if (button.dataset.action !== 'column-trade' || !mustTrade() || state.roundDone) return;
    const direction = subtracting() ? 1 : -1;
    counts[column] += 10 * direction;
    counts[column - 1] -= direction;
    regrouped = true;
    report(`After the trade, there are ${counts[column - 1]} ${places[column - 1].toLowerCase()} and ${counts[column]} ${label()}.`, 'column-answer');
  }

  return { reset, prompt, board, handle, afterRender, hint: () => report(hintText(), 'hint') };
}
