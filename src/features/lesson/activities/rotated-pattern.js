export const patterns = { up:['▲','Up triangle'], right:['▶','Right triangle'], down:['▼','Down triangle'],
  left:['◀','Left triangle'], square:['■','Square'], circle:['●','Circle'] };

export function shortestRepeat(tiles) {
  for (let size = 1; size <= tiles.length; size++) {
    if (tiles.length % size === 0 && tiles.every((tile, i) => tiles[i % size] === tile)) return size;
  }
}

export function patternStrip(tiles, active) {
  return `<ol class="turned-strip" aria-label="Pattern from left to right">${tiles.map((key,i) => {
    const blank = key === null;
    return `<li${i === active ? ' class="turned-slot" data-basket="pattern-slot" aria-current="step"' : ''}
      aria-label="Space ${i+1}, ${blank ? 'empty' : patterns[key][1]}">${blank ? '?' : patterns[key][0]}</li>`;
  }).join('')}</ol>`;
}

export function createRotatedPattern({ task, state, nearbyChoices, report, error, finishRound }) {
  let tiles;
  let additions;
  let checking;
  let size;

  function reset() {
    tiles = [...task().tiles];
    additions = [];
    checking = false;
  }

  const next = () => tiles.indexOf(null);

  function prompt() {
    if (checking) return 'Find the shortest group that repeats. How many tiles are in that group?';
    if (next() < 0) return 'Read the whole row from left to right. Tap “Check the pattern” when you’re ready.';
    if (task().kind === 'make') return 'Make a group of three tiles and repeat it. Use at least two different tiles. Tap or drag a tile to the next empty space.';
    return 'Complete or extend the pattern. Look at which way each triangle points. Tap or drag a tile to the next empty space.';
  }

  function board() {
    const row = patternStrip(tiles, state.roundDone ? -1 : next());
    if (state.roundDone) return row + `<p>Shortest repeating group</p>${patternStrip(tiles.slice(0,size))}`;
    if (checking) return row + nearbyChoices(size);
    return row + `<div class="choices turned-choices">${Object.entries(patterns).map(([key,[icon,label]]) =>
      `<button class="quiet" type="button" id="pattern-tile-${key}" data-pattern-tile="${key}" data-drag-icon="${icon}" ${next() < 0 ? 'disabled' : ''}>
        <strong aria-hidden="true">${icon}</strong> ${label}</button>`).join('')}</div>
      <div class="choices"><button class="quiet" type="button" id="pattern-undo" data-action="pattern-undo" ${additions.length ? '' : 'disabled'}>Undo last tile</button>
      <button class="primary" type="button" id="pattern-check" data-action="pattern-check" ${next() < 0 ? '' : 'disabled'}>Check the pattern</button></div>`;
  }

  function place(key) {
    const at = next();
    if (at < 0 || state.roundDone || checking) return;
    tiles[at] = key;
    additions.push(at);
    return report('', next() < 0 ? 'pattern-check' : `pattern-tile-${key}`);
  }

  function handle(control) {
    const { patternTile, action } = control.dataset;
    if (patternTile) return place(patternTile);
    if (action === 'pattern-undo') {
      tiles[additions.pop()] = null;
      return report('', 'instruction');
    }
    if (action === 'pattern-check') {
      size = shortestRepeat(tiles);
      const { kind, motif } = task();
      if (kind === 'make' ? size !== 3 : tiles.some((tile,i) => tile !== motif[i % motif.length])) {
        return error('Say the whole repeating group, including each turn. The next group must match in the same order.','pattern-undo');
      }
      checking = true;
      return report('The row repeats. Find the shortest group that repeats.', 'instruction');
    }
  }

  function answer(value) {
    if (!checking || state.roundDone) return;
    if (value !== size) return error('Start at the left. Find the shortest group you can copy to match the whole row.',`answer-${value}`);
    return finishRound(`A group of ${size} tiles repeats in the same order.`);
  }

  return { reset, prompt, board, handle, answer,
    hint: () => report('Say each shape and facing direction. Repeat the whole group exactly.','hint'),
    drop: (item,destination) => { if (item.patternTile && destination === 'pattern-slot') place(item.patternTile); } };
}
