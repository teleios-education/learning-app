const panel = (body, controls = '') => '<div class="fm-panel">' + body + controls + '</div>';
const button = (key, text, attrs = '') =>
  '<button class="quiet" id="' + key + '" data-fm="' + key + '" ' + attrs + '>' + text + '</button>';
const choices = (labels, used = [], guess = false) => '<div class="fm-actions">' + labels.map((label, i) =>
  button((guess ? 'guess-' : 'answer-') + i, label, (guess ? 'data-guess' : 'data-answer') + '="' + i + '"' +
    (used.includes(i) ? ' disabled' : ''))).join('') + '</div>';

const colours = ['Red', 'Blue', 'Green'];
const blocks = (count, gap = false) => '<div class="fm-blocks">' +
  Array.from({ length: count }, (_, i) => gap && i === 1 ? '<i class="fm-gap"></i>' : '<i></i>').join('') + '</div>';

function lengths(item, sizes, { offset = false, laid = 0, gap = false, order = [], distance } = {}) {
  const river = distance ? '<b>🐉 River · ' + distance + ' blocks across</b><div class="fm-water" style="--units:' + distance + '"></div>' : '';
  return '<div class="fm-track" data-basket="track">' + river + sizes.map((n, i) => {
    const place = order.indexOf(i);
    const label = item === 'tail' ? '🐉 Dragon’s tail' : colours[i] + ' ' + item;
    const showBlocks = ['straw','strip','bridge'].includes(item);
    return '<div class="fm-line fm-' + colours[i] + '" style="--units:' + n + ';--start:' + (offset && !i ? 3 : 0) + '">' +
      '<b>' + label + (place < 0 ? '' : ' · ✓ ' + ['1st','2nd','3rd'][place]) + '</b>' +
      '<div class="fm-piece fm-' + item + '" ' + (offset && !i ? 'data-fm="align" data-drag-icon="⬅️" ' : '') + 'role="img" aria-label="' + label + ', ' + n + ' blocks long"></div>' +
      (showBlocks ? blocks(n) : laid ? blocks(laid, gap) : '') + '</div>';
  }).join('') + '</div>';
}

function lengthArt(scene) {
  switch (scene) {
    case 'offset': case 'aligned': return panel(lengths('pencil', [3,5], { offset: scene === 'offset' }));
    case 'gap': case 'touching': return panel(lengths('tail', [4], { laid: 4, gap: scene === 'gap' }));
    case 'order': return panel(lengths('strip', [2,3,5], { order: [0,1,2] }) + '<strong>2 → 3 → 5</strong>');
    case 'bridge': return panel(lengths('bridge', [3,4], { distance: 4 }));
  }
}

export function createLength({ task, state, report, error, finishRound, nearbyChoices }) {
  let aligned, laid, order;
  function reset() {
    aligned = false;
    laid = 0;
    order = [];
  }
  const needsLine = () => !aligned && ['shorter','longer'].includes(task().kind);
  function prompt() {
    const { kind, item, sizes } = task();
    if (needsLine()) return 'Line up the ' + item + 's at the left edge. Tap “Line up” or drag the red one to the line.';
    if (kind === 'measure') return laid < sizes[0]
      ? 'Measure the ' + item + '. Tap “Add a block” or drag a block under the ' + item + '.'
      : 'How many blocks long is the ' + item + '?';
    if (kind === 'order') return 'Arrange the ' + item + 's from shortest to longest. Tap a colour below to choose the next one.';
    if (kind === 'river') return 'Help the dragon cross. Which bridge is exactly ' + task().distance + ' blocks long?';
    return 'Which ' + item + ' is ' + kind + '? Tap its colour.';
  }
  function board() {
    const { kind, item, sizes, distance } = task();
    const scene = lengths(item, sizes, { offset: needsLine(), laid, order, distance });
    if (state.roundDone) return panel(scene);
    if (needsLine()) return panel(scene, button('align', 'Line up'));
    if (kind === 'measure') return panel(scene, laid < sizes[0]
      ? button('lay-block', '🟨 Add a block', 'data-drag-icon="🟨"') : nearbyChoices(sizes[0]));
    return panel(scene, choices(colours.slice(0, sizes.length).map(colour =>
      '<span class="fm-key fm-' + colour + '" aria-hidden="true"></span>' + colour), order));
  }
  function move(key) {
    if (state.roundDone) return;
    if (key === 'align' && needsLine()) {
      aligned = true;
      return report('Both ends start at the line.', 'instruction');
    }
    if (key === 'lay-block' && task().kind === 'measure' && laid < task().sizes[0]) {
      laid++;
      return report('', laid === task().sizes[0] ? 'instruction' : 'lay-block');
    }
  }
  function clue() {
    if (needsLine()) return 'Make both ends touch the line on the left.';
    switch (task().kind) {
      case 'measure': return 'Start on the left. Count each yellow block once.';
      case 'order': return 'Look at the ones without a tick. Which has the fewest blocks?';
      case 'river': return 'Count the blocks. Find the bridge that ends at the far bank.';
      case 'shorter': return 'Look for the end closest to the starting line.';
      default: return 'Look for the end farthest from the starting line.';
    }
  }
  function answer(n) {
    if (state.roundDone || needsLine()) return;
    const { kind, sizes, distance, item } = task();
    if (kind === 'measure') {
      if (laid !== sizes[0]) return;
      if (n !== laid) return error(clue(), 'instruction');
      return finishRound('The ' + item + ' is ' + laid + ' blocks long.');
    }
    const sorted = sizes.map((_, i) => i).sort((a,b) => sizes[a] - sizes[b]);
    const expected = kind === 'river' ? sizes.indexOf(distance) : kind === 'longer' ? sorted.at(-1) : sorted[order.length];
    if (n !== expected) return error(clue(), 'instruction');
    if (kind === 'order') {
      order.push(n);
      const sequence = order.map(i => sizes[i]).join(' → ');
      if (order.length < sizes.length) return report(sequence, 'instruction');
      return finishRound('Shortest to longest! ' + sequence);
    }
    finishRound(kind === 'river' ? 'The dragon can cross! The bridge is ' + distance + ' blocks long.'
      : 'The ' + colours[n].toLowerCase() + ' ' + item + ' is ' + kind + '.');
  }
  return { reset, teachingArt: lengthArt, prompt, board, answer, hint: () => report(clue(), 'hint'),
    handle: button => move(button.dataset.fm), drop: (source, target) => { if (target === 'track') move(source.fm); } };
}

// The beam and both pans use the same height difference.
const boxAndTin = [['📦','Big box',1], ['🥫','Small tin',4]];
function balance(objects, weighed) {
  const lower = objects[0][2] > objects[1][2] ? 0 : 1;
  return '<div class="fm-scale">' + objects.map(([icon,name], i) => {
    const down = i === lower;
    const size = /big/i.test(name) ? 'large' : /small/i.test(name) ? 'small' : '';
    return '<div class="fm-pan" style="--lift:' + (weighed ? down ? 20 : -20 : 0) + 'px"><b>' + name +
      '</b><span class="' + size + '" aria-hidden="true">' + icon + '</span><small>' +
      (weighed ? down ? '↓ Down' : '↑ Up' : '') + '</small></div>';
  }).join('') + '<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M75 58 L100 30 L125 58 Z" fill="#7760cb"/><path d="M50 ' + (weighed ? lower ? 10 : 50 : 30) +
    ' L150 ' + (weighed ? lower ? 50 : 10 : 30) + '" stroke="#443972" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="100" cy="30" r="6" fill="#ffca59"/></svg></div>';
}

function jugs(objects, filled, active = -1) {
  return '<div class="fm-jugs">' + objects.map(([colour, name, size], i) => {
    const n = filled[i];
    const label = n === 0 ? 'Empty' : n + (n === 1 ? ' cup' : ' cups') + (n === size ? ' · Full' : '');
    return '<div class="fm-vessel fm-' + colour + (active === i ? ' filling' : '') + '" data-basket="' + i + '">' +
      '<b>' + name + '</b><div class="fm-jug">' + Array.from({length:size}, (_,j) =>
        '<i class="' + (j < n ? 'water' : '') + '"></i>').join('') + '</div><strong>' + label + '</strong></div>';
  }).join('') + '</div>';
}

function capacityArt(scene) {
  if (scene === 'box' || scene === 'balance') return panel(balance(boxAndTin, scene === 'balance'));
  const amounts = { empty:[0,0], part:[1,1], half:[2,2], full:[2,4] };
  return panel(jugs([['Yellow','Yellow jug',2],['Blue','Blue jug',4]], amounts[scene]) + '<b>🥛 1 cup at a time</b>');
}

export function createWeightCapacity({ task, state, report, error, finishRound }) {
  let guess, tested, filled;
  function reset() {
    guess = null;
    tested = false;
    filled = [0,0];
  }
  const liquid = () => task().kind.startsWith('holds');
  const nextJug = () => task().objects.findIndex((o, i) => filled[i] < o[2]);
  function prompt() {
    const { kind, objects } = task();
    const question = liquid() ? 'Which jug ' + kind + '?' : 'Which object is ' + kind + '?';
    if (guess === null) {
      if (kind === 'lighter') return 'Pack the lighter item for your trip. Which do you think it is?';
      if (kind === 'holds more') return 'We need water for a picnic. Which jug do you think holds more?';
      return question + ' Make a guess.';
    }
    if (tested) return question + (liquid() ? ' Compare the cups.' : ' Look at the balance.');
    if (!liquid()) return 'Check your guess. Tap “Weigh them”.';
    return 'Fill the ' + objects[nextJug()][1].toLowerCase() + '. Tap “Pour 1 cup” or drag the cup to the jug.';
  }
  function board() {
    const labels = task().objects.map(o => o[1]);
    const picture = liquid() ? jugs(task().objects, filled, guess === null ? -1 : nextJug()) : balance(task().objects, tested);
    if (state.roundDone) return panel(picture);
    if (guess === null) return panel(picture, choices(labels, [], true));
    const action = liquid() ? button('pour', '🥛 Pour 1 cup', 'data-drag-icon="🥛"') : button('weigh', 'Weigh them');
    return panel(picture + '<small>Your guess · ' + labels[guess] + '</small>', tested ? choices(labels) : action);
  }
  function pour(target) {
    if (guess === null || tested || !liquid() || state.roundDone) return;
    if (target !== nextJug()) return report('Pour into the jug with the dotted line.', 'instruction');
    filled[target]++;
    tested = nextJug() === -1;
    return report('', tested ? 'instruction' : 'pour');
  }
  function handle({dataset}) {
    if (state.roundDone || tested) return;
    if (guess === null) {
      if (dataset.guess === undefined) return;
      guess = Number(dataset.guess);
      return report('', liquid() ? 'pour' : 'weigh');
    }
    if (dataset.fm === 'pour') return pour(nextJug());
    if (dataset.fm === 'weigh' && !liquid()) {
      tested = true;
      return report('', 'instruction');
    }
  }
  function clue() {
    if (guess === null) return 'Pick one. We will check it together.';
    if (!tested) return prompt();
    if (liquid()) return task().kind === 'holds more' ? 'Which jug took more cups to fill?' : 'Which jug took fewer cups to fill?';
    return task().kind === 'heavier' ? 'Look for the side that went down.' : 'Look for the side that went up.';
  }
  function answer(n) {
    if (!tested || state.roundDone) return;
    const { objects, kind } = task();
    const bigger = kind === 'heavier' || kind === 'holds more';
    const expected = (objects[0][2] > objects[1][2]) === bigger ? 0 : 1;
    if (n !== expected) return error(clue(), 'instruction');
    const name = objects[n][1].toLowerCase();
    finishRound(liquid() ? 'The ' + name + ' ' + kind + '. It holds ' + filled[n] + ' cups.'
      : (bigger ? 'The ' + name + ' went down. It is heavier!' : '🎒 You packed the lighter item! Its side went up.'));
  }
  return { reset, teachingArt: capacityArt, prompt, board, answer, handle, hint: () => report(clue(), 'hint'),
    drop: (source, target) => { if (source.fm === 'pour') pour(Number(target)); } };
}
