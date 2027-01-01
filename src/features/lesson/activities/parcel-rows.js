import { delivery, animateParcel, playCount } from './parcel-models.js';

const filled = n => Array.from({ length: 5 }, (_, i) => i < n);
const sum = row => row.filter(Boolean).length;

function grid(rows, mode, highlight = -1) {
  return `<div class="parcel-grid">${rows.map((row, r) =>
    `<div class="parcel-row" aria-label="${r ? 'Bottom' : 'Top'} row" role="group" data-basket="row-${r}">${row.map((full, i) => {
      const icon = full ? '<i class="parcel-icon">📦</i>' : '';
      const cue = highlight === r*5+i ? ' data-spot="true"' : '';
      const add = !full && (mode === 'pack' || (mode === 'first' && r === 0));
      const shift = full && mode === 'shift' && r===0;
      if (!full && mode === 'shift') return `<span data-basket="slot-${r}-${i}"></span>`;
      if (!add && !shift) return `<span${cue} class="${full ? 'loaded' : ''}">${icon}</span>`;
      return `<button${cue} id="slot-${r}-${i}" data-slot="${i}" data-row="${r}" ${shift ? 'data-drag-icon="📦"' : 'data-basket="slot-' + r + '-' + i + '"'}
        aria-label="${shift ? 'Move parcel' : 'Add parcel'} at space ${i + 1} in the ${r ? 'bottom' : 'top'} row">${icon || '+'}</button>`;
    }).join('')}</div>`).join('')}</div>`;
}

function parts(rows) {
  const [a, b] = rows.map(sum);
  return `<div class="parcel-parts"><b>${a}</b> and <b>${b}</b> make <strong>${a + b}</strong></div>`;
}

function comparison(before,after) {
  return `<div class="parcel-compare">${[before,after].map((layout,i)=>
    `<div><strong>${i?'After':'Before'}</strong>${grid(layout,'')}${parts(layout)}</div>`).join('')}</div>`;
}

export function createParcelRows({ activity, task, lesson, state, report, error, finishRound, choices }) {
  let rows, mode, target, motion, highlight;
  const history = [];
  function teachingArt(scene) {
    const move = scene==='move';
    const layout = move ? [filled(4),filled(3)] : [filled(5),filled(scene-5)];
    const numbers = scene===5 ? [1,2,3,4,5] : [6,7,8,9].slice(0,scene-5);
    return `<section class="parcel-shop example" data-parcel-demo="${scene}">
      ${grid(layout,'')}
      ${move ? '' : `<div class="parcel-count">${scene===5?'':'Start at 5 → '}${numbers.map(n=>'<b>'+n+'</b>').join('')}</div>`}
      <div class="parcel-result">${move?'We only moved one. We still have 7!':scene===5?'5 parcels fill one row.':''}
        ${scene===5?'':parts(layout)}</div></section>`;
  }
  function afterRender() {
    const demo = activity.querySelector('[data-parcel-demo]');
    if (demo) return playCount(demo);
    if (motion && activity.querySelector('.parcel-shop')) {
      animateParcel(activity,...motion);
      motion = null;
    }
  }
  function reset() {
    const t = task();
    rows = [filled(t.top), filled(t.bottom)];
    history.length = 0;
    target = t.count;
    highlight = -1;
    motion = null;
    mode = t.shift ? 'shift' : t.top === 0 ? 'first' : 'pack';
  }
  function prompt() {
    if (mode==='first') return lesson().lines.first;
    if (mode==='total') return 'Did you add a parcel or take one away? How many are there now?';
    if (mode==='shift' && history.length) return 'You moved one parcel. Tap Check.';
    if (mode==='pack' && state.stage==='guided' && sum(rows[0])+sum(rows[1])===target) return 'Count both rows. Then tap Check.';
    if (task().buildTo) return `Make ${target}. Tap + or drag a parcel from the Add button. Then tap Check.`;
    return task().instruction;
  }
  function board() {
    const done = state.roundDone;
    const packing = mode === 'first' || mode === 'pack';
    if (done && task().shift) return comparison(history[0],rows);
    const title = mode==='total' ? '<strong>Count both rows</strong>' : mode==='first' ? '<strong>Fill the top row</strong>'
      : packing ? delivery(target,done) : `<strong>${target} parcels</strong>`;
    const tools = `<div class="parcel-actions">
      ${packing ? '<button id="add-piece" data-action="add-piece" data-drag-icon="📦" class="quiet">📦 Add</button>' : ''}
      <button class="quiet" id="undo-piece" data-action="undo-piece" ${history.length ? '' : 'disabled'}>Undo</button>
      ${mode === 'first' ? '' : '<button class="primary" id="check-frame" data-action="check-frame">Check</button>'}
    </div>`;
    const frozen = done || (mode==='shift' && history.length);
    return `<section class="parcel-shop">
      ${title}${grid(rows,frozen?'':mode,highlight)}
      ${done ? parts(rows) : mode === 'total' ? choices([6,7,8,9]) :
        (state.stage === 'guided' && packing ? parts(rows) : '') + tools}
    </section>`;
  }
  function update(r, i, destination) {
    if (state.roundDone || mode === 'total' || rows[r]?.[i] === undefined) return;
    const shift = mode === 'shift';
    if (shift && (r!==0 || history.length)) return;
    if (shift !== rows[r][i] || (mode === 'first' && r !== 0)) return;
    const other = 1 - r;
    const target = destination ?? rows[other].indexOf(false);
    if (shift && rows[other][target] !== false) return report('That row is full. Move a parcel from the full row.', 'instruction');
    history.push(rows.map(row => [...row]));
    rows[r][i] = !shift;
    highlight = -1;
    if (shift) {
      rows[other][target] = true;
      motion = [i,5+target];
    }
    if (mode === 'first' && sum(rows[0]) === 5) {
      mode = 'pack';
      history.length = 0;
      return report('Five on top. Count on from five.', 'instruction');
    }
    report('', 'instruction');
  }
  function add(r, i) {
    if (mode !== 'first' && mode !== 'pack') return;
    if (r === undefined) r = rows[0].includes(false) ? 0 : 1;
    const slot = i ?? rows[r].indexOf(false);
    if (slot < 0) return report('That row is full. Try another row or tap Undo.', 'instruction');
    update(r, slot);
  }
  function drop(source, basket) {
    const [kind, row, slot] = basket.split('-');
    if (!['slot', 'row'].includes(kind)) return;
    const r = Number(row);
    if (r !== 0 && r !== 1) return;
    if (source.action === 'add-piece') return add(r, slot === undefined ? undefined : Number(slot));
    if (mode === 'shift' && Number(source.row) !== r) update(Number(source.row), Number(source.slot), slot === undefined ? undefined : Number(slot));
  }
  function handle({ dataset: d }) {
    if (state.roundDone || mode === 'total') return;
    if (d.slot !== undefined) return update(Number(d.row), Number(d.slot));
    if (d.action === 'add-piece') return add();
    if (d.action === 'undo-piece' && history.length) {
      highlight = -1;
      rows = history.pop();
      return report('', 'instruction');
    }
    if (d.action !== 'check-frame' || mode === 'first') return;
    const total = sum(rows[0]) + sum(rows[1]);
    if (mode === 'shift') {
      if (sum(rows[0]) === task().top) return error('Move a parcel from the top row to the bottom row.', 'instruction');
      mode = 'total';
      return report('', 'instruction');
    }
    if (total !== target) {
      const missing = target-total;
      const previous = history.at(-1)?.flat();
      highlight = missing>0 ? rows.flat().indexOf(false) : rows.flat().findIndex((full,i)=>full && !previous[i]);
      const fix = missing>0 ? `Add ${missing} more.` : 'Tap Undo to take one away.';
      return error(`You packed ${total} parcels. The house needs ${target}. ${fix}`, 'check-frame');
    }
    if (task().buildTo && target < task().buildTo) {
      target++;
      history.length = 0;
      return report(`You made ${total}! Keep those parcels and add one more.`, 'instruction');
    }
    finishRound('You packed ' + total + ' parcels for the house!');
  }
  function answer(n) {
    if (mode !== 'total' || state.roundDone) return;
    if (n !== task().count) return error(`Count ${sum(rows[0])} on top. Count on as you point to each parcel below.`, 'answer-' + n);
    finishRound('The rows changed. There are still ' + n + ' parcels!');
  }
  function hint() {
    if (mode==='shift' && history.length) return report('Tap Check to count the parcels.', 'hint');
    report(mode === 'shift' ? 'Move one parcel down. Keep all the parcels in the box.'
      : mode === 'total' ? 'Count the top row. Keep counting along the bottom row.'
        : 'Each row holds five. Fill the top row first, then count on from five.', 'hint');
  }
  return { teachingArt, afterRender, reset, prompt, board, drop, handle, answer, hint };
}
