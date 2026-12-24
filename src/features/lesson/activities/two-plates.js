const icons = { apple: '🍎', mango: '🥭', bear: '🧸', block: '🟦' };

function pieces(kind, count, side, movable) {
  const icon = kind === 'block' ? '<i class="bond-cube"></i>' : icons[kind];
  return Array.from({ length: count }, (_, i) => movable
    ? `<button data-piece="${side}" data-drag-icon="${icons[kind]}"
        aria-label="Move ${kind} ${i + 1} from the ${side ? 'orange' : 'blue'} plate">${icon}</button>`
    : `<span aria-hidden="true">${icon}</span>`).join('');
}

export function bondPicture(t, left, { movable = false, covered = false, reveal = false } = {}) {
  const { total, kind } = t;
  const right = total - left;
  const bus = kind === 'seat';
  const cubes = Array.from({ length: total }, (_, i) =>
    `<i class="bond-cube ${i < left ? 'blue' : 'orange'}"></i>`).join('');
  const top = `<div class="bond-total">${bus ? '🚌 Seats' : 'Whole'} <b>${total}</b></div>
    ${covered ? '' : `<div class="bond-bar" aria-hidden="true">${cubes}</div>`}`;
  const areas = [left, right].map((count, side) => {
    const hidden = side === 1 && covered;
    const colour = side ? 'orange' : 'blue';
    const name = bus ? (side ? 'Empty' : 'Taken') : 'Part';
    const content = bus ? (side ? '💺' : '🧒').repeat(count) : pieces(kind, count, side, movable);
    return `<div class="bond-group ${colour}" ${movable ? 'data-basket="' + side + '"' : ''}>
      <div class="bond-plate ${hidden ? 'covered' : ''} ${side && reveal ? 'peek' : ''}">
        ${hidden ? '<strong>?</strong>' : content}
      </div>
      <span>${name} <b>${hidden ? '?' : count}</b></span>
    </div>`;
  }).join('');
  return `<div class="bond-board ${bus ? 'bond-bus' : ''}">${top}
    <div class="bond-fork" aria-hidden="true"></div>
    <div class="bond-parts">${areas}</div></div>`;
}

export function summary(left, total) {
  return `<span class="bond-sum"><b>${left}</b> and <b>${total - left}</b> make ${total}</span>`;
}

export function createTwoPlates({ lesson, task, state, report, error, finishRound, choices }) {
  let left, covered;
  const found = new Set();

  function teachingArt(scene) {
    return bondPicture(scene, scene.left, { reveal: scene.key === 'hide' }) + summary(scene.left, scene.total);
  }

  function reset() {
    left = task().left;
    covered = task().mode === 'hidden';
    found.clear();
    if (task().mode === 'explore') found.add(left);
  }

  function prompt() {
    const t = task();
    const key = t.mode !== 'split' ? t.line : covered ? 'predict' : found.size ? 'again' : t.line;
    return lesson().speech['bond-' + key];
  }

  function board() {
    const t = task();
    const ready = !state.roundDone;
    const picture = bondPicture(t, left, { movable: ready && !covered, covered: ready && covered });
    const results = [...found].map(n => summary(n, t.total)).join('');
    const progress = found.size ? `<div class="bond-list"><strong>${found.size} of ${t.mode === 'explore' ? t.total + 1 : 2} ways</strong>${results}</div>` : '';
    if (!ready) return picture + (progress || summary(left, t.total));
    if (covered) return picture + choices(Array.from({ length: t.total + 1 }, (_, i) => i)) + progress;
    if (t.mode === 'explore') return picture + progress;
    return picture + `<button class="primary" data-action="save-parts" id="save-parts">${t.mode === 'empty' ? 'Check' : 'Save'}</button>` + progress;
  }

  function drop({ piece }, target) {
    if (state.roundDone || covered || !['0', '1'].includes(piece) || String(1 - Number(piece)) !== target) return;
    const t = task();
    const next = left + (piece === '0' ? -1 : 1);
    if (next < 0 || next > t.total) return;
    left = next;
    if (t.mode === 'explore') {
      found.add(left);
      if (found.size === t.total + 1) return finishRound('All six ways! There are still five mangoes.');
    }
    report('', 'instruction');
  }

  function handle({ dataset }) {
    if (state.roundDone || covered) return;
    if (dataset.piece !== undefined) return drop(dataset, dataset.piece === '0' ? '1' : '0');
    if (dataset.action !== 'save-parts') return;
    if (task().mode === 'empty') {
      if (left !== 0) return report('Move the blue blocks to the orange plate.', 'save-parts');
      return finishRound('Zero and two make two!');
    }
    if (found.has(left)) return report('You found that way already. Move one to the other plate.', 'save-parts');
    covered = true;
    report('', 'instruction');
  }

  function answer(n) {
    if (!covered || state.roundDone) return;
    const t = task();
    if (n !== t.total - left) {
      const help = n + left > t.total ? 'That makes too many.' : 'That makes too few.';
      return error(help + ' Count on from ' + left + ' to ' + t.total + '. How many more do you need?', 'answer-' + n);
    }
    covered = false;
    if (t.mode === 'split') {
      found.add(left);
      if (found.size < 2) return report('Yes! ' + left + ' and ' + n + ' make four.', 'instruction');
      return finishRound('You made four in two different ways!');
    }
    return finishRound(t.kind === 'seat' ? 'Yes! Three seats are taken and two are empty.' :
      left + ' and ' + n + ' make ' + t.total + '!');
  }

  function hint() {
    const t = task();
    if (covered) return report('Start at ' + left + '. Count up to ' + t.total + '. Raise one finger for each number you say.', 'hint');
    if (t.mode === 'explore') {
      const goal = Array.from({ length: t.total + 1 }, (_, i) => i).find(n => !found.has(n));
      return report('Try putting ' + goal + ' on the blue plate.', 'hint');
    }
    return report(t.mode === 'empty' ? 'Leave the blue plate empty.' : 'Move one to the other plate. Then tap Save.', 'hint');
  }
  return { teachingArt, reset, prompt, board, handle, drop, answer, hint };
}
