function frame(start, added, eggs, active) {
  const name = eggs ? 'egg' : 'gem';
  const piece = eggs ? '🥚' : '💎';
  const total = start + added.size;
  const cells = Array.from({ length: 10 }, (_, i) => {
    if (i < start || added.has(i)) return `<span class="${i < start ? 'given' : 'new'}">${piece}</span>`;
    return active ? `<button id="gap-${i}" data-gap="${i}" data-basket="gap-${i}" aria-label="Put one ${name} in space ${i+1}">+</button>` : '<span></span>';
  });
  return `<div class="treasure-grid" role="group" aria-label="Box with ${total} ${name}s">${cells.join('')}</div>`;
}

export function createTreasure({ lesson, state, task, choices, report, error, finishRound }) {
  const added = new Set();
  let filling;
  function teachingArt(n) {
    const extra = Array.from({ length: Math.max(0, n-6) }, (_, i) => i+6);
    const label = { 0: '5 and 5 make 10', 6: '6 gems · 4 empty spaces', 9: '9 gems · 1 empty space', 10: '🔓 6 and 4 make 10' };
    return frame(Math.min(6,n), new Set(extra), false, false) + `<strong class="gate-label">${label[n]}</strong>`;
  }
  function prompt() {
    const { speech } = lesson();
    return task().eggs ? (filling ? speech.eggs : speech.carton) : (filling ? speech.fill : speech.predict);
  }
  function board() {
    const { start, eggs, options } = task();
    const piece = eggs ? '🥚' : '💎';
    const title = eggs ? 'Egg box' : state.roundDone ? '🔓 Gate open!' : '🔒 Treasure gate';
    return `<strong class="gate-label">${title}</strong>` + frame(start, added, eggs, filling && !state.roundDone) +
      (state.roundDone ? `<strong class="gate-label">${start} and ${10-start} make 10</strong>`
        : filling ? `<button class="quiet" id="gem" data-action="gem" data-drag-icon="${piece}">${piece} Add one</button>`
        : choices(options));
  }
  function answer(n) {
    if (filling || state.roundDone) return;
    if (n !== 10-task().start) return error(n === task().start
      ? 'You counted what is in the box. Count only the empty spaces.'
      : 'Point to each empty space. Count it once.', 'answer-' + n);
    filling = true;
    report('Yes! You need ' + n + ' more.', 'gem');
  }
  function put(i) {
    if (!filling || state.roundDone || !Number.isInteger(i) || i < task().start || i >= 10 || added.has(i)) return;
    added.add(i);
    const count = task().start + added.size;
    if (count === 10) return finishRound(task().eggs ? 'Ten eggs fill the box!' : 'Ten gems opened the gate!');
    report(count + ' so far. Keep going!', 'gem');
  }
  function handle({ dataset }) {
    if (dataset.action === 'gem') {
      let i = task().start;
      while (added.has(i)) i++;
      put(i);
    } else if (dataset.gap !== undefined) put(Number(dataset.gap));
  }
  function drop(source, target) {
    if (source.action === 'gem' && target.startsWith('gap-')) put(Number(target.slice(4)));
  }
  function hint() {
    report(filling ? 'Tap a plus sign to fill one space.' : 'Count the white spaces. Each needs one more.', 'hint');
  }
  return { teachingArt, prompt, board, answer, handle, drop, hint, reset() { filling = false; added.clear(); } };
}
