import { equalArray, sumGroup } from './boards.js';
import { createSharingActivities } from './sharing.js';

export function createEqualArrays(context) {
  const { state, task, choices, nearbyChoices, report, error, finishRound } = context;
  const sharing = createSharingActivities(context);
  const isSharing = () => task().kind === 'collection';
  const isPacking = () => task().kind === 'pack';
  const rowCount = () => isPacking() ? task().count / task().size : task().rows;
  let built;
  let explaining;

  function reset() {
    if (isSharing()) return sharing.reset();
    built = 0;
    explaining = false;
  }

  function prompt() {
    if (isSharing()) return sharing.prompt();
    const { size, count } = task();
    if (explaining) return 'Which number sentence adds up all the rows?';
    if (built < rowCount()) return isPacking()
      ? `Pack ${count} snacks in bags of ${size}. Choose how many snacks go in the next bag.`
      : `Build ${rowCount()} rows with ${size} muffins in each. How many go in the next row?`;
    return isPacking() ? 'How many bags did you fill? Each row of snacks is one bag.' : 'How many muffins are on the tray altogether?';
  }

  function board() {
    if (isSharing()) return sharing.board();
    const { size, count } = task();
    const packing = isPacking();
    const needed = rowCount();
    const rows = Array.from({ length: packing ? built : needed }, (_, i) => i < built ? size : 0);
    const visual = equalArray(rows, packing ? '🍓' : '🧁', packing ? 'Party bags arranged in equal rows' : 'Bakery tray');
    const source = packing ? sumGroup('🍓', count - built * size, 'Snacks still to pack') : '';
    if (state.roundDone) return source + visual;
    if (explaining) {
      const terms = Array(needed).fill(size);
      const total = needed * size;
      const options = [terms.join(' + ') + ` = ${total}`,
        terms.slice(1).join(' + ') + ` = ${total - size}`];
      const order = state.round % 2 ? [1, 0] : [0, 1];
      return visual + `<div class="equation-answers">${order.map(i =>
        `<button class="quiet" id="array-reason-${i}" data-array-reason="${i}">${options[i]}</button>`).join('')}</div>`;
    }
    return source + visual + (built < needed ? choices([2, 3, 4, 5]) : nearbyChoices(packing ? needed : needed * size));
  }

  function answer(number) {
    if (isSharing()) return sharing.answer(number);
    if (explaining || state.roundDone) return;
    const { size } = task();
    const needed = rowCount();
    if (built < needed) {
      if (number !== size) return error(`Each ${isPacking() ? 'bag' : 'row'} needs exactly ${size}.`, `answer-${number}`);
      built += 1;
      return report(`${built} ${isPacking() ? (built === 1 ? 'bag' : 'bags') : (built === 1 ? 'row' : 'rows')} ready!`, built < needed ? `answer-${number}` : 'instruction');
    }
    if (isPacking()) {
      if (number !== needed) return error('Count the bags, one time for each row.', `answer-${number}`);
      return finishRound(`You filled ${needed} bags with ${size} snacks in each.`);
    }
    if (number !== needed * size) return error('Count the muffins one row at a time. Every row has the same number.', `answer-${number}`);
    explaining = true;
    return report(`You baked ${number} muffins. Now show how you counted them.`, 'instruction');
  }

  function handle(button) {
    if (isSharing()) return sharing.handle(button);
    const reason = button.dataset.arrayReason;
    if (!explaining || reason === undefined || state.roundDone) return;
    if (reason !== '0') return error('Count the muffins in each row. Look for one number for each row.', button.id);
    return finishRound(`${rowCount()} rows of ${task().size} make ${rowCount() * task().size}.`);
  }

  function hint() {
    if (isSharing()) return sharing.hint();
    return report(isPacking() ? 'The number in each bag stays the same. Count the bags when all the snacks are packed.'
      : 'Look along each row. Count the same number for every row, then put the rows together.', 'hint');
  }

  return { reset, prompt, board, answer, handle, hint };
}
