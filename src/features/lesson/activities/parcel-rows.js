const filled = n => Array.from({ length: 5 }, (_, i) => i < n);
const sum = row => row.filter(Boolean).length;

function grid(rows, mode, seats = false) {
  return `<div class="parcel-grid">${rows.map((row, r) =>
    `<div class="parcel-row" aria-label="${r ? 'Bottom' : 'Top'} row" role="group" data-basket="row-${r}">${row.map((full, i) => {
      const icon = full ? seats ? '🧒' : '📦' : '';
      const add = !full && (mode === 'pack' || (mode === 'first' && r === 0));
      const shift = full && mode === 'shift';
      if (!full && mode === 'shift') return `<span data-basket="slot-${r}-${i}"></span>`;
      if (!add && !shift) return `<span class="${full ? 'loaded' : ''}">${icon}</span>`;
      return `<button id="slot-${r}-${i}" data-slot="${i}" data-row="${r}" ${shift ? 'data-drag-icon="📦"' : 'data-basket="slot-' + r + '-' + i + '"'}
        aria-label="${shift ? 'Move parcel' : 'Add parcel'} at space ${i + 1} in the ${r ? 'bottom' : 'top'} row">${icon || '+'}</button>`;
    }).join('')}</div>`).join('')}</div>`;
}

function parts(rows) {
  const [a, b] = rows.map(sum);
  return `<div class="parcel-parts"><b>${a}</b> and <b>${b}</b> make <strong>${a + b}</strong></div>`;
}

export function createParcelRows({ task, lesson, state, report, error, finishRound, choices }) {
  let rows, mode;
  const history = [];
  function teachingArt([top, bottom, kind]) {
    const rows = [filled(top), filled(bottom)];
    return `<section class="parcel-shop example">${grid(rows, '', kind === 'seats')}${parts(rows)}</section>`;
  }
  function reset() {
    const t = task();
    rows = [filled(t.top), filled(t.bottom)];
    history.length = 0;
    mode = t.shift ? 'shift' : t.top === 0 ? 'first' : 'pack';
  }
  function prompt() { return lesson().lines[mode]; }
  function board() {
    const done = state.roundDone;
    const packing = mode === 'first' || mode === 'pack';
    const target = mode === 'first' ? 5 : task().count;
    const title = done ? '📬 Delivered!' : mode === 'total' ? '📦 Count both rows' :
      mode === 'first' ? 'First row · 5' : '🏡 ' + target + ' parcels';
    const tools = `<div class="parcel-actions">
      ${packing ? '<button id="add-piece" data-action="add-piece" data-drag-icon="📦" class="quiet">📦 Add</button>' : ''}
      <button class="quiet" id="undo-piece" data-action="undo-piece" ${history.length ? '' : 'disabled'}>Undo</button>
      ${mode === 'first' ? '' : '<button class="primary" id="check-frame" data-action="check-frame">Check</button>'}
    </div>`;
    return `<section class="parcel-shop">
      <strong class="parcel-order">${title}</strong>
      ${grid(rows, done ? '' : mode)}
      ${done ? parts(rows) : mode === 'total' ? choices([6,7,8,9]) :
        (state.stage === 'guided' && packing ? parts(rows) : '') + tools}
    </section>`;
  }
  function update(r, i, destination) {
    if (state.roundDone || mode === 'total' || rows[r]?.[i] === undefined) return;
    const shift = mode === 'shift';
    if (shift !== rows[r][i] || (mode === 'first' && r !== 0)) return;
    const other = 1 - r;
    const target = destination ?? rows[other].indexOf(false);
    if (shift && rows[other][target] !== false) return report('That row is full. Move a parcel from the full row.', 'instruction');
    history.push(rows.map(row => [...row]));
    rows[r][i] = !shift;
    if (shift) rows[other][target] = true;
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
    if (total !== task().count) return error(total < task().count
      ? 'You need more parcels. Count both rows and add one at a time.'
      : 'You packed too many. Tap Undo and count again.', 'check-frame');
    finishRound('You packed ' + total + ' parcels for the house!');
  }
  function answer(n) {
    if (mode !== 'total' || state.roundDone) return;
    if (n !== task().count) return error('Count each parcel once. Did any leave the box?', 'answer-' + n);
    finishRound('The rows changed. There are still ' + n + ' parcels!');
  }
  function hint() {
    report(mode === 'shift' ? 'Move one parcel down. Keep all the parcels in the box.'
      : mode === 'total' ? 'Count the top row. Keep counting along the bottom row.'
        : 'Each row holds five. Fill the top row first, then count on from five.', 'hint');
  }
  return { teachingArt, reset, prompt, board, drop, handle, answer, hint };
}
