import { placeBlocks, placeDigits } from './place-blocks.js';
import { equalArray, sumPockets } from './boards.js';
import { shownFractions } from './fraction-boards.js';
import { shownMoney } from './money-models.js';
import { timeOnClock } from './time-boards.js';
import { shapeLessonPicture } from './geometry-boards.js';
import { robotReviewPicture } from './route-boards.js';
import { dataPicture } from './data-boards.js';

const escape = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const normalize = value => String(value).trim().toLowerCase().replace(/\s/g, '').replace(/-/g, '−');

export function createMathPractice({ activity, state, task, report, error, finishRound }) {
  let step;
  let moved;
  const current = () => task().steps?.[step] ?? task();
  const ready = () => moved === (current().move ?? 0);

  function prompt() {
    return ready() ? current().prompt : 'Fill one tray before starting the next. Tap “Move one to the trays” until there are no counters waiting.';
  }

  function illustration(card) {
    if (card.routeFigure) return robotReviewPicture(card.routeFigure);
    if (card.dataFigure) return dataPicture(card.dataFigure);
    if (card.timePicture) return timeOnClock(card.timePicture.hour, card.timePicture.minute);
    if (card.shapeFigure) return shapeLessonPicture(card.shapeFigure);
    if (card.moneyCards) return shownMoney(card.moneyCards);
    if (card.fractionStrips) return shownFractions(card.fractionStrips);
    if (card.rows) return equalArray(card.rows, '🥐', 'Rows of rolls');
    if (card.factTable && state.stage === 'guided') {
      const factor = card.factTable;
      return `<details class="number-writing-guide"><summary>See the ${factor} times table</summary>
        <div class="support-facts">${Array.from({ length: 12 }, (_, i) =>
          `<span>${i+1} × ${factor} = ${(i+1)*factor}</span>`).join('')}</div></details>`;
    }
    if (card.frame) return `<div class="sum-frames">${sumPockets(...card.frame, moved || (card.move ? 0 : card.frame[1]), '🍓')}</div>`;
    if (card.blocks !== undefined) return placeBlocks(placeDigits(card.blocks), { columns: card.blocks >= 100 ? [0, 1, 2] : [1, 2] });
    if (card.ribbons) {
      const max = Math.max(...card.ribbons);
      return `<div class="practice-ribbons">${card.ribbons.map(length =>
        `<label><strong>${length} cm</strong><meter value="${length}" max="${max}">${length} cm</meter></label>`).join('')}</div>`;
    }
    if (card.groups) return `<div class="stock-pair">${card.groups.map(count =>
      `<section><strong>${count}</strong>${placeBlocks(placeDigits(count), { columns: [1, 2] })}</section>`).join('')}</div>`;
    if (card.bar) return `<div class="practice-bars" aria-label="Bar model">${card.bar.map(label => `<span>${escape(label)}</span>`).join('')}</div>`;
    return '';
  }

  function board() {
    const card = current();
    const question = card.display ? `<p class="sum-equation">${escape(card.display)}</p>` : '';
    const model = illustration(card);
    if (state.roundDone) return question + model;
    if (!ready()) return question + model + `<p>Waiting to move: ${card.move - moved}</p>
      <button class="quiet" type="button" id="move-practice-piece" data-action="move-practice-piece">Move one to the trays</button>`;
    return question + model + (card.options
      ? `<div class="choices practice-choices">${card.options.map((option, i) => `<button class="quiet"
          id="practice-option-${i}" data-practice-option="${i}">${escape(option)}</button>`).join('')}</div>`
      : `<form class="number-entry" id="practice-entry"><label for="practice-answer">Your answer</label>
         <input id="practice-answer" inputmode="${typeof card.answer === 'number' ? 'numeric' : 'text'}" maxlength="40" autocomplete="off">
         <button class="primary" type="submit">Check my answer</button></form>`);
  }

  function submit(value, focus) {
    const card = current();
    const goal = [card.answer, ...(card.also ?? [])].map(normalize);
    if (!String(value).trim()) return report('Write your answer first.', focus);
    if (!goal.includes(normalize(value))) return error(card.hint, focus);
    if (step + 1 === (task().steps?.length ?? 1)) return finishRound(card.success ?? 'That fits. Well done!');
    step += 1;
    moved = 0;
    return report(card.success ?? 'That fits. Now try the next part.', 'instruction');
  }

  function afterRender() {
    activity.querySelector('#practice-entry')?.addEventListener('submit', event => {
      event.preventDefault();
      submit(activity.querySelector('#practice-answer').value, 'practice-answer');
    });
  }

  function handle(button) {
    if (state.roundDone) return;
    if (button.dataset.action === 'move-practice-piece') {
      moved += 1;
      return report('', ready() ? 'instruction' : button.id);
    }
    if (button.dataset.practiceOption !== undefined) return submit(current().options[Number(button.dataset.practiceOption)], button.id);
  }

  return { reset: () => { step = moved = 0; }, prompt, board, handle, afterRender, hint: () => report(current().hint, 'hint') };
}
