import { tenFrame } from './boards.js';

export function createStarCard({task,state,report,error,finishRound}) {
  let total;
  function add() {
    if (state.roundDone || total === 10) return;
    total++;
    report('', total === 10 ? 'check-stars' : 'add-star');
  }
  return {
    reset() { total = 0; },
    prompt: () => 'Make a star card for the number below. Tap or drag a star into the box. Then tap Check.',
    board() {
      const {count,treat} = task();
      return `<div class="writing-page star-order"><strong class="label-digit">${count}</strong>
        <div data-basket="stars">${tenFrame(total,treat,'star')}</div>
        ${state.roundDone ? '' : `<div class="frame-actions">
          <button class="quiet" data-action="add-star" id="add-star" data-drag-icon="${treat}" ${total===10?'disabled':''}>${treat} Add a star</button>
          <button class="quiet" data-action="remove-star" ${total?'':'disabled'}>Undo</button>
          <button class="primary" data-action="check-stars" id="check-stars">Check</button></div>`}
      </div>`;
    },
    drop(data,target) { if (data.action==='add-star' && target==='stars') add(); },
    handle({dataset:{action}}) {
      if (state.roundDone) return;
      if (action==='add-star') return add();
      if (action==='remove-star' && total) { total--; return report('', 'add-star'); }
      if (action!=='check-stars') return;
      if (total!==task().count) return error(total<task().count ? 'Count your stars. Add some more.' : 'Too many stars. Tap Undo to take one away.', 'instruction');
      finishRound('You made a card with ' + total + ' stars!');
    },
    hint() { report('A full top row has 5 stars. Count on as you fill the next row.', 'instruction'); },
  };
}
