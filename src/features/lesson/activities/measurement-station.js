import { balanceDiagram, gardenDiagram, rulerDiagram, scaleDiagram } from './measurement-boards.js';

const button = (action, text, disabled = false) => `<button class="quiet" type="button" id="${action}" data-action="${action}" ${disabled ? 'disabled' : ''}>${text}</button>`;
const picked = (id, label, attributes = '') =>
  `<button class="quiet" type="button" id="${id}" ${attributes}>${label}</button>`;

export function createMeasurementStation({ task, state, choices, nearbyChoices, report, error, finishRound }) {
  let index;
  let pieces;
  let offset;
  let started;
  let tiles;
  let order;
  let levels;
  let reading;

  const layUnit = () => task().sizes[index];
  const laid = () => pieces * layUnit();
  const full = () => task().vessels.every((vessel, i) => levels[i] === vessel.value);
  const items = () => task().items ?? task().vessels;
  const floorCells = () => task().rows.flatMap((row, i) => [...row].map((cell,j) => [`${i}-${j}`, cell === '1']));
  const countTiles = () => floorCells().filter(([, inside]) => inside).length;
  const rulerAnswer = () => Math.round(task().length);
  const scaleAnswer = () => task().start + Math.round((task().reading - task().start) / task().step) * task().step;

  function reset() {
    index = pieces = 0;
    started = false;
    offset = task().offset ?? 0;
    tiles = new Set();
    order = [];
    levels = (task().vessels ?? []).map(() => 0);
    reading = task().movement ? task().start : task().reading;
  }

  function orderPrompt() {
    return `Arrange the ${task().objects} in order from ${task().direction}. Tap a card to put it in the next spot.`;
  }

  function prompt() {
    const { kind, units, unit, instrument, movement, name } = task();
    if (kind === 'lay') return laid() < task().length
      ? `Measure the ${name} with the ${units[index]}. Tap “Lay one unit” to add it end to end.`
      : 'How many units fit exactly? Tap the number to record it.';
    if (kind === 'ruler') return offset
      ? 'Line up ruler zero with the start of the strip. Use the arrow buttons to slide the ruler.'
      : `Measure from zero to the end of the strip. Tap the nearest ${unit === 'm' ? 'metre' : 'centimetre'}.`;
    if (kind === 'garden') return started ? 'Compare the space covered by each shape. Tap the answer that fits.'
      : 'Compare how much space the shapes cover. Tap “Lay one over the other” to line up their edges.';
    if (kind === 'tiles') return tiles.size === countTiles() ? 'Count your tiles. How many square units cover this floor?'
      : 'Cover the floor with equal squares. Tap each floor square to lay one tile with no gaps or overlaps.';
    if (kind === 'cups') return full() ? orderPrompt() : 'Find how much each container holds. Tap its Pour button to add one full cup at a time.';
    if (kind === 'arrange') return orderPrompt();
    if (kind === 'balance') return started ? 'Which side is heavier? Tap the heavier object, or choose “Same weight”.'
      : 'Compare the objects on the balance. Tap “Place both objects”.';
    if (!started && task().zero) return 'Zero the empty scale before weighing. Tap “Zero the scale”.';
    if (movement && reading < task().reading) return `Move the ${instrument === 'jug' ? 'juice up the jug' : 'marker up the thermometer'} one step at a time.`;
    return `Read the ${instrument}. Tap the closest marked value.`;
  }

  function orderBoard() {
    const records = items();
    return `<ol class="fraction-reading-order" aria-label="Your line-up">${records.map((_, slot) => {
      const current = records[order[slot]];
      return `<li>${current ? `${current.icon ?? ''} ${current.value} ${task().unit}` : '□'}</li>`;
    }).join('')}</ol>` + (state.roundDone ? '' : `<div class="choices">${records.map((entry,i) =>
      picked(`measure-order-${i}`, `${entry.icon ?? ''} ${entry.name} · ${entry.value} ${task().unit}`,
        `data-measure-order="${i}" ${order.includes(i) ? 'disabled' : ''}`)).join('')}</div>`);
  }

  function layBoard() {
    const { units, length, sizes } = task();
    const records = units.slice(0, index).map((unit, i) => `<span>${length / sizes[i]} × ${unit}</span>`).join(' · ');
    const strip = `<div class="unit-strip" role="img" aria-label="${pieces} equal units laid for ${units[index]}">
      ${`<span style="width:${layUnit() / length * 100}%">↔</span>`.repeat(pieces)}</div>`;
    return `<p class="frame-target">${units[index]}</p>${strip}${records ? `<p>${records}</p>` : ''}` + (state.roundDone ? ''
      : laid() < length ? button('lay-measure-unit', 'Lay one unit') : nearbyChoices(length / layUnit()));
  }

  function floorBoard() {
    const cells = floorCells().map(([id, inside]) => {
      const covered = tiles.has(id);
      const classes = inside ? covered ? 'floor-filled' : '' : 'outside-floor';
      const [row,col] = id.split('-').map(Number);
      return state.roundDone ? `<span class="${classes}">${covered ? '✓' : ''}</span>`
        : `<button class="${classes}" type="button" id="floor-${id}" data-floor-cell="${id}" aria-pressed="${covered}"
          aria-label="Row ${row+1}, column ${col+1}, ${inside ? 'floor' : 'outside floor'}">${covered ? '✓' : ''}</button>`;
    }).join('');
    return `<p class="frame-target">${task().unit === 'cm²' ? 'Each tile is 1 cm by 1 cm' : 'Use the same-sized squares'}</p>
      <div class="floor-grid" role="group" aria-label="Floor plan" style="--floor-cols:${task().rows[0].length}">${cells}</div>`
      + (state.roundDone ? '' : tiles.size === countTiles() ? nearbyChoices(countTiles()) : '');
  }

  function cupsBoard() {
    const containers = task().vessels.map(({ name, icon, value, width, height }, i) => `<article>
      <strong>${icon} ${name}</strong><div class="measure-cup" style="width:${width}px;height:${height}px" role="img"
        aria-label="${name}, ${levels[i]} cups poured${levels[i] === value ? ', full' : ''}">
        <span style="height:${levels[i] / value * 100}%"></span></div>
        <span>${levels[i]} ${levels[i] === 1 ? 'cup' : 'cups'}${levels[i] === value ? ' · full' : ''}</span>
        ${full() ? '' : picked(`pour-measure-${i}`, 'Pour one cup', `data-measure-pour="${i}" aria-label="Pour one cup into ${name}" ${levels[i] === value ? 'disabled' : ''}`)}
      </article>`).join('');
    return `<div class="measure-vessels">${containers}</div>` + (full() ? orderBoard() : '');
  }

  function instrumentBoard() {
    const { instrument, zero, movement, unit, step } = task();
    if (zero && !started) return '<p>Kitchen scale · empty</p>' + button('zero-measure-scale', 'Zero the scale');
    const diagram = scaleDiagram({ ...task(), kind: instrument, reading });
    if (state.roundDone) return diagram;
    if (movement && reading < task().reading) return diagram + button('raise-measure-mark', instrument === 'jug' ? 'Pour one measure' : 'Move marker up');
    const n = scaleAnswer();
    return diagram + `<p class="frame-target">Record in ${unit}.</p>` + choices([n-step, n, n+step].filter(value => value >= task().start));
  }

  function board() {
    const { kind, shapes, names } = task();
    let content;
    switch (kind) {
      case 'lay': content = layBoard(); break;
      case 'ruler': content = rulerDiagram(task(), offset) + (state.roundDone ? '' : offset ?
        `<div class="choices">${button('shift-ruler-left', '← Move ruler left', offset <= -4)}${button('shift-ruler-right', 'Move ruler right →', offset >= 4)}</div>` : nearbyChoices(rulerAnswer())); break;
      case 'garden': content = gardenDiagram(shapes, started) + (state.roundDone ? '' : started ?
        `<div class="choices">${[...names,'Same area'].map((name,i) => picked(`garden-area-${i}`, name, `data-measure-choice="${i}"`)).join('')}</div>`
        : button('overlay-garden', 'Lay one over the other')); break;
      case 'balance': content = balanceDiagram(items(), started) + (state.roundDone ? '' : started ?
        `<div class="choices">${[...items().map(item => item.name),'Same weight'].map((name,i) => picked(`balance-weight-${i}`, name, `data-measure-choice="${i}"`)).join('')}</div>`
        : button('weigh-both', 'Place both objects')); break;
      case 'tiles': content = floorBoard(); break;
      case 'cups': content = cupsBoard(); break;
      case 'arrange': content = orderBoard(); break;
      default: content = instrumentBoard();
    }
    return `<div class="measure-station">${content}</div>`;
  }

  function hintText() {
    const { kind, instrument } = task();
    if (kind === 'lay') return 'Keep the start and end in the same places. Count each unit once.';
    if (kind === 'ruler') return 'Put zero at the first end. Read where the other end falls on the ruler.';
    if (kind === 'tiles') return 'Cover every floor square with one tile. Leave the space outside the floor empty.';
    if (kind === 'garden') return 'Look at the whole space each shape covers, including how wide it is.';
    if (kind === 'balance') return 'The heavier object makes its side go down. Equal weights keep the balance level.';
    if (kind === 'cups' && !full()) return 'Use the same full cup each time. Stop pouring when a container is full.';
    if (kind === 'arrange' || kind === 'cups') return `Look for the ${task().reverse ? 'largest' : 'smallest'} number still waiting.`;
    return `Find the two marks nearest the ${instrument === 'scale' ? 'pointer' : 'top of the coloured line'}. Choose the closer mark.`;
  }

  function answer(value) {
    const { kind, length, units, sizes, unit } = task();
    const id = `answer-${value}`;
    if (kind === 'lay') {
      if (value !== length / layUnit()) return error(hintText(), id);
      if (index + 1 === sizes.length) return finishRound(`The same ${task().name} took ${length / sizes[0]} ${units[0]} units and ${value} ${units[index]} units.`);
      index += 1;
      pieces = 0;
      return report('Recorded. Measure the same distance with a different-sized unit.', 'instruction');
    }
    const target = kind === 'ruler' ? rulerAnswer() : kind === 'tiles' ? countTiles() : scaleAnswer();
    if (value !== target) return error(hintText(), id);
    return finishRound(`You measured ${target} ${unit}.`);
  }

  function arrange(i, id) {
    if (order.includes(i)) return;
    const records = items();
    const remaining = records.filter((_, n) => !order.includes(n)).map(record => record.value);
    const target = task().reverse ? Math.max(...remaining) : Math.min(...remaining);
    if (records[i].value !== target) return error(hintText(), id);
    order.push(i);
    if (order.length === records.length) return finishRound('Your measurements are in order.');
    return report('That one is in place.', 'instruction');
  }

  function handle(control) {
    if (state.roundDone) return;
    const { action, floorCell, measurePour, measureOrder, measureChoice } = control.dataset;
    if (floorCell !== undefined) {
      if (!floorCells().some(([id, inside]) => id === floorCell && inside)) return error(hintText(), control.id);
      if (tiles.has(floorCell)) return report('That space already has a tile. Choose an empty floor square.', control.id);
      tiles.add(floorCell);
      return report(`${tiles.size} ${tiles.size === 1 ? 'tile' : 'tiles'} in place.`, tiles.size === countTiles() ? 'instruction' : control.id);
    }
    if (measurePour !== undefined) {
      const i = Number(measurePour);
      levels[i] += 1;
      return report('', levels[i] === task().vessels[i].value ? 'instruction' : control.id);
    }
    if (measureOrder !== undefined) return arrange(Number(measureOrder), control.id);
    if (measureChoice !== undefined) {
      const { kind, correct } = task();
      if (Number(measureChoice) !== correct) return error(hintText(), control.id);
      return finishRound(kind === 'balance' ? 'The lower side is heavier. A level balance shows equal weight.'
        : 'You compared how much of the grid the shapes cover.');
    }
    if (action === 'lay-measure-unit') {
      pieces += 1;
      return report('', laid() === task().length ? 'instruction' : control.id);
    }
    if (action === 'shift-ruler-left' || action === 'shift-ruler-right') {
      offset += action === 'shift-ruler-left' ? -1 : 1;
      return report(offset ? 'Keep moving zero towards the start.' : 'Zero lines up with the start.', offset ? control.id : 'instruction');
    }
    if (action === 'raise-measure-mark') {
      reading = Math.min(task().reading, reading + task().movement);
      return report('', reading < task().reading ? control.id : 'instruction');
    }
    if (['overlay-garden','weigh-both','zero-measure-scale'].includes(action)) {
      started = true;
      return report('', 'instruction');
    }
  }

  return { reset, prompt, board, answer, handle, hint: () => report(hintText(), 'hint') };
}
