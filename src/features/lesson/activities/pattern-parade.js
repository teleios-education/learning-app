const ordinalWords = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

export function createPatternParade({ state, task, report, error, finishRound, visuals }) {
  const { shapeTiles, toys } = visuals;
  let pieces;
  let choosingOrdinal;
  const isShapes = () => task().kind === 'shapes';
  const options = () => isShapes() ? Object.keys(shapeTiles) : ['bear', 'kite', 'apple'];
  const icon = piece => isShapes() ? shapeTiles[piece] : toys[piece].icon;
  const label = piece => isShapes() ? piece : toys[piece].label;

  function reset() {
    pieces = [];
    choosingOrdinal = false;
  }

  function prompt() {
    const { size, position } = task();
    if (choosingOrdinal) return `Read your parade from left to right. Which ${isShapes() ? 'shape' : 'object'} comes ${ordinalWords[position - 1]}?`;
    return pieces.length < size ? `Choose ${size} items for the part that repeats. Use at least two different items.`
      : 'Make the same part again, in the same order.';
  }

  function banner() {
    const { size, example } = task();
    const patternBlocks = (items, offset) => Array.from({ length: size }, (_, i) => {
      const piece = items[i];
      return `<li class="parade-flag ${piece && isShapes() ? `tile-${piece}` : ''}" aria-label="${ordinalWords[i + offset]}: ${piece ? label(piece) : 'empty'}">
        ${piece ? icon(piece) : '·'}</li>`;
    }).join('');
    const strip = (items, offset, title) => `<div class="parade-part"><strong>${title}</strong>
      <ol aria-label="${title}">${patternBlocks(items, offset)}</ol></div>`;
    return `${example && !choosingOrdinal ? strip(example, 0, 'Try this repeating part') : ''}
      <div class="parade-banner">
        ${strip(pieces.slice(0, size), 0, 'First repeat')}
        ${strip(pieces.slice(size), size, 'Second repeat')}
      </div>`;
  }

  function board() {
    const { size } = task();
    if (state.roundDone) return banner();
    const full = pieces.length === size * 2;
    return `${banner()}<div class="choices" aria-label="${choosingOrdinal ? 'Choose the item at that position' : 'Add to the parade'}">
      ${options().map(piece => `<button class="number ${isShapes() ? `tile-${piece}` : ''}" id="parade-${piece}" data-parade-piece="${piece}"
        aria-label="${choosingOrdinal ? label(piece) : `Add ${label(piece)}`}" ${full && !choosingOrdinal ? 'disabled' : ''}>${icon(piece)}</button>`).join('')}
      </div>${choosingOrdinal ? '' : `<div class="frame-actions">
        <button class="quiet" id="undo-parade" data-action="undo-parade" ${pieces.length ? '' : 'disabled'}>Undo last item</button>
        <button class="primary" id="check-parade" data-action="check-parade" ${full ? '' : 'disabled'}>Check the pattern</button>
      </div>`}`;
  }

  function handle(button) {
    if (state.roundDone) return;
    const { action, paradePiece } = button.dataset;
    const { size, position } = task();
    if (paradePiece) {
      if (choosingOrdinal) {
        if (paradePiece !== pieces[position - 1]) return error('Point to each item from the left as you say its place in the parade.', button.id);
        return finishRound(`The ${ordinalWords[position - 1]} item is the ${label(paradePiece)}. Your pattern repeats!`);
      }
      pieces.push(paradePiece);
      return report('', pieces.length === size * 2 ? 'check-parade' : button.id);
    }
    if (action === 'undo-parade') {
      pieces.pop();
      return report('', pieces.length ? 'undo-parade' : `parade-${options()[0]}`);
    }
    if (action === 'check-parade') {
      const first = pieces.slice(0, size);
      if (new Set(first).size < 2) return error('Use two different items in the first part, then repeat that part.', 'undo-parade');
      if (first.some((piece, i) => piece !== pieces[size + i])) {
        return error('Compare the two parts item by item. The second part should copy the first.', 'undo-parade');
      }
      choosingOrdinal = true;
      return report('Both parts match! Now find the item in the position named above.', 'instruction');
    }
  }

  function hint() {
    const { position } = task();
    if (choosingOrdinal) return report(`Start at the left. Say ${ordinalWords.slice(0, position).join(', ')} as you point.`, 'hint');
    return report('Say the names of the first part as you point. Use those names in the same order again.', 'hint');
  }

  return { reset, prompt, board, handle, hint };
}
