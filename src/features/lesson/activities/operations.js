import { sumFrame, sumPockets, sumGroup } from './boards.js';
export function createOperations({ state, lesson, task, nearbyChoices, report, error, finishRound }) {
  let placedCount = 0;
  let storySignChosen = false;

  function operationType() {
    if (lesson().type !== 'within-20') return lesson().type;
    return task()[2] === '+' ? 'add-treasure' : 'subtract-trail';
  }

  function reset() {
    placedCount = 0;
    storySignChosen = false;
  }

  function addends() {
    const type = operationType();
    if (type === 'add-story') return [task().left, task().right];
    if (type === 'add-bond') {
      const [target, known] = task();
      return [known, target - known];
    }
    if (type === 'add-rocket') return [...task()].sort((a, b) => b - a);
    return task();
  }

  function additionPrompt() {
    const type = operationType();
    const [first, extra] = addends();
    if (type === 'add-story') return task().story;
    if (type === 'add-bond') return placedCount < extra
      ? `Make ${first + extra}. Tap to add berries until the tray is full.`
      : 'How many berries did you add?';
    if (placedCount === extra) return type === 'add-rocket'
      ? 'Where did the rocket land?' : 'How many are there altogether?';
    if (type === 'add-parade') return 'Bring the two animal groups together.';
    if (type === 'add-rocket') return `Start at ${first}. Make ${extra} forward jumps, one at a time.`;
    if (type === 'add-treasure') return `Start with ${first}. Add the ${extra} extra gems. Fill the first frame before the second.`;
    return `Start with ${first}. Put ${extra} more ${extra === 1 ? 'apple' : 'apples'} on the plate.`;
  }

  function rocketTrack(first, extra) {
    const landed = first + placedCount;
    return `<div class="number-path rocket-path"><ol class="path-stones" aria-label="Rocket number line">
      ${Array.from({ length: Math.min(10, first + extra + 1) - first + 1 }, (_, i) => {
        const number = first + i;
        return `<li class="path-stone ${number === landed ? 'landed' : ''}">
          ${number === landed ? '<span class="path-friend" aria-hidden="true">🚀</span>' : ''}${number}</li>`;
      }).join('')}
    </ol></div>`;
  }

  function additionBoard() {
    const type = operationType();
    const [first, extra] = addends();
    const total = first + extra;
    const ready = type === 'add-story' ? storySignChosen : placedCount === extra;
    const [left, right] = type === 'add-rocket' ? task() : [first, extra];
    let board;
    let stepLabel;
    if (type === 'add-parade') {
      board = ready
        ? `<div class="sum-group"><strong>Animal parade</strong><div class="sum-objects" aria-label="${first} chicks and ${extra} frogs">
            ${'<span>🐥</span>'.repeat(first)}${'<span>🐸</span>'.repeat(extra)}</div></div>`
        : `<div class="sum-pair">${sumGroup('🐥', first, 'Chicks')}${sumGroup('🐸', extra, 'Frogs')}</div>`;
      stepLabel = 'Join the parade';
    } else if (type === 'add-snack' || type === 'add-treasure') {
      const snack = type === 'add-snack';
      const icon = snack ? '🍎' : '💎';
      board = `${sumGroup(icon, extra - placedCount, snack ? 'Apples to add' : 'Extra gems')}
        <div class="sum-frames ${snack ? 'snack-plate' : ''}">${snack ? '<strong>Snack plate</strong>' : ''}${sumPockets(first, extra, placedCount, icon)}</div>`;
      stepLabel = snack ? 'Put one apple on' : 'Move one gem';
    } else if (type === 'add-bond') {
      board = `<p class="frame-target"><span aria-hidden="true">👾</span> Make <strong>${total}</strong></p>
        <div class="sum-frames">${sumFrame(total, first, placedCount, '🫐')}</div>`;
      stepLabel = 'Add one berry';
    } else if (type === 'add-rocket') {
      board = rocketTrack(first, extra);
      stepLabel = 'Jump forward one';
    } else {
      board = state.stage === 'guided' || ready ? `<div class="sum-frames">${sumPockets(first, extra, extra, task().icon || '🧸')}</div>` : '';
      if (!ready) return board + `<p class="sum-equation">${left} ? ${right} = ?</p>
        <div class="choices" aria-label="Choose a sign">
          <button class="number" id="story-plus" data-action="story-plus" aria-label="Plus">+</button>
          <button class="number" id="story-minus" data-action="story-minus" aria-label="Minus">−</button>
        </div>`;
    }
    const sentence = type === 'add-bond'
      ? `${first} + ${state.roundDone ? extra : '?'} = ${total}`
      : `${left} + ${right} = ${state.roundDone ? total : '?'}`;
    const canMoveTen = lesson().type === 'within-20' && extra - placedCount >= 10;
    return board + `<p class="sum-equation">${sentence}</p>`
      + (state.roundDone ? '' : ready ? nearbyChoices(type === 'add-bond' ? extra : total)
        : `<div class="frame-actions"><button class="quiet" id="step-addition" data-action="step-addition">${stepLabel}</button>
          ${canMoveTen ? '<button class="quiet" id="add-ten" data-action="add-ten">Move a full ten</button>' : ''}</div>`);
  }

  function subtractionRound() {
    const type = operationType();
    if (type === 'subtract-story') {
      const { left, right, operation } = task();
      return { left, right, operation, expected: operation === '+' ? left + right : left - right };
    }
    if (type === 'subtract-mystery') {
      const model = task();
      return { ...model, expected: model[model.missing] };
    }
    const [first, second] = task();
    const compare = type === 'subtract-compare';
    const left = compare ? Math.max(first, second) : first;
    const right = compare ? Math.min(first, second) : second;
    return { left, right, operation: '−', expected: left - right };
  }

  function subtractionReady(model) {
    const type = operationType();
    if (type === 'subtract-story') return storySignChosen;
    if (type === 'subtract-mystery') return placedCount >= mysteryParts(model).known;
    return placedCount >= model.right;
  }

  function mysteryParts(model) {
    const addition = model.operation === '+';
    return { whole: addition ? model.total : model.left, known: addition ? model.total - model.expected : model.total };
  }

  function subtractionPrompt() {
    const type = operationType();
    const model = subtractionRound();
    const { left, right } = model;
    const ready = subtractionReady(model);
    if (type === 'subtract-story') return task().story;
    if (type === 'subtract-mystery') {
      if (state.roundDone) return 'You opened the mystery box!';
      if (ready) return 'Count the counters that are still in the box. What number was hiding?';
      const { whole, known } = mysteryParts(model);
      return `Start with ${whole} counters. Set aside ${known} to find the hidden part.`;
    }
    if (type === 'subtract-compare') {
      const [ada, tomi] = task();
      if (!ready) return 'Match one star from each row. Keep going until no more pairs can be made.';
      if (ada === tomi) return 'The rows match. How many stars are left without a partner?';
      return ada > tomi ? 'How many more stars does Ada have?' : 'How many more stars does Tomi have?';
    }
    if (type === 'subtract-rocket') return ready ? 'Where did the rocket land?'
      : `Start at ${left}. Jump back ${right} ${right === 1 ? 'space' : 'spaces'}.`;
    if (type === 'subtract-pond') return ready ? 'How many ducks are still in the pond?'
      : `There are ${left} ducks in the pond. Move ${right} to the reeds.`;
    return ready ? 'How many rocks are left on the trail?'
      : `Start with ${left} rocks. Move ${right} aside, one at a time.`;
  }

  function subtractionEquation(model) {
    const left = !state.roundDone && model.missing === 'left' ? '□' : model.left;
    const right = !state.roundDone && model.missing === 'right' ? '□' : model.right;
    const result = model.total ?? (state.roundDone ? model.expected : '?');
    const operation = operationType() === 'subtract-story' && !storySignChosen ? '?' : model.operation;
    return `${left} ${operation} ${right} = ${result}`;
  }

  function takeAwayFrames(start, removed, icon) {
    const remaining = start - removed;
    return `<div class="sum-frames">${sumFrame(10, Math.min(remaining, 10), 0, icon)}
      ${start > 10 ? sumFrame(10, Math.max(remaining - 10, 0), 0, icon) : ''}</div>`;
  }

  function duckPond(start, goal) {
    const ducks = Array.from({ length: start - placedCount }, (_, i) => placedCount < goal
      ? `<button class="pond-duck" id="duck-${i}" data-action="step-subtraction" data-drag-icon="🦆" aria-label="Move duck ${i + 1} to the reeds">🦆</button>`
      : '<span aria-hidden="true">🦆</span>').join('');
    return `<div class="pond-zones"><div class="sum-group pond-water" role="group" aria-label="Pond with ${start - placedCount} ducks">
        <strong>Pond</strong><div class="sum-objects">${ducks || '<small>No ducks left</small>'}</div>
      </div><div class="sum-group duck-reeds" role="group" aria-label="Reeds with ${placedCount} ducks" data-basket="duck-reeds">
        <strong>Reeds</strong><div class="sum-objects" aria-hidden="true">${'<span>🦆</span>'.repeat(placedCount) || '<small>No ducks yet</small>'}</div>
      </div></div>`;
  }

  function backwardRocket(start) {
    const landed = start - placedCount;
    const first = Math.max(0, start - 5);
    return `<div class="number-path rocket-path"><ol class="path-stones" aria-label="Rocket number line, starting at ${start}">
      ${Array.from({ length: start - first + 1 }, (_, i) => {
        const number = first + i;
        return `<li class="path-stone ${number === landed ? 'landed' : ''} ${number === start ? 'rocket-start' : ''}"${number === landed ? ' aria-current="location"' : ''}>
          ${number === landed ? '<span class="path-friend" aria-hidden="true">🚀</span>' : ''}${number}</li>`;
      }).join('')}
    </ol></div>`;
  }

  function pairedRows(first, second, pairs, icon = '⭐') {
    const row = (name, count) => `<div class="pair-row" role="group" aria-label="${name}, ${count} items">
      <strong>${name}</strong><div class="pair-cells" aria-hidden="true">
        ${Array.from({ length: Math.max(first, second) }, (_, i) => {
          if (i >= count) return '<span></span>';
          const state = i < pairs ? 'paired' : i >= Math.min(first, second) ? 'unpaired' : '';
          return `<span class="${state}">${icon}</span>`;
        }).join('')}
      </div></div>`;
    return `<div class="star-pairs">${row('Ada', first)}${row('Tomi', second)}</div>`;
  }

  function subtractionBoard() {
    const type = operationType();
    const model = subtractionRound();
    const { left, right, expected } = model;
    const ready = subtractionReady(model);
    let board = '';
    let stepLabel;
    if (type === 'subtract-pond') {
      board = duckPond(left, right) + (ready ? '' : '<p class="sort-help">Tap a duck or drag it to the reeds.</p>');
    } else if (type === 'subtract-rocket') {
      board = backwardRocket(left);
      stepLabel = '← Jump back one';
    } else if (type === 'subtract-compare') {
      board = pairedRows(...task(), placedCount);
      stepLabel = 'Match one pair';
    } else if (type === 'subtract-trail') {
      board = takeAwayFrames(left, placedCount, '🪨') + sumGroup('🪨', placedCount, 'Rocks moved aside');
      stepLabel = 'Move one rock aside';
    } else if (type === 'subtract-mystery') {
      const { whole, known } = mysteryParts(model);
      board = `<div class="sum-group mystery-box"><strong>${state.roundDone ? 'Box opened!' : 'Mystery box'}</strong>
        ${takeAwayFrames(whole, placedCount, '🔵')}</div>` + sumGroup('🔵', placedCount, 'Counters set aside');
      stepLabel = `Set aside one counter (${placedCount} of ${known})`;
    } else if (ready) {
      const { icon, comparison, operation } = task();
      board = comparison ? pairedRows(left, right, right, icon)
        : operation === '+' ? `<div class="sum-frames">${sumPockets(left, right, right, icon)}</div>`
          : takeAwayFrames(left, right, icon) + sumGroup(icon, right, 'Taken away');
    }
    const equation = `<p class="sum-equation">${subtractionEquation(model)}</p>`;
    if (state.roundDone) return board + equation;
    if (ready) return board + equation + nearbyChoices(expected);
    if (type === 'subtract-story') return equation + `<div class="choices" aria-label="Choose a sign">
      <button class="number" id="detective-plus" data-action="detective-plus" aria-label="Plus">+</button>
      <button class="number" id="detective-minus" data-action="detective-minus" aria-label="Minus">−</button>
    </div>`;
    const canMoveTen = lesson().type === 'within-20' && right - placedCount >= 10;
    return board + equation + (stepLabel
      ? `<div class="frame-actions"><button class="quiet" id="subtraction-step" data-action="step-subtraction">${stepLabel}</button>
        ${canMoveTen ? '<button class="quiet" id="subtract-ten" data-action="subtract-ten">Move a full ten aside</button>' : ''}</div>`
      : '');
  }

  function subtractionHint() {
    const type = operationType();
    if (type === 'subtract-pond') return 'Count only the ducks that are still in the pond.';
    if (type === 'subtract-rocket') return 'Start on the marked number. Move one space left for every jump.';
    if (type === 'subtract-compare') return 'Match one star from each row. Count the stars without a partner.';
    if (type === 'subtract-mystery') return 'Set aside the part you know, then count what is still in the box.';
    if (type === 'subtract-trail') return 'Count the rocks still in the ten-frames.';
    return storySignChosen ? 'Use the pictures to count the total, the amount left, or the extra items.'
      : 'What happened in the story? Put together means add. Take away or find how many more means subtract.';
  }

  function stepSubtraction(amount = 1) {
    if (state.roundDone) return;
    const model = subtractionRound();
    if (subtractionReady(model)) return;
    placedCount = Math.min(model.right, placedCount + amount);
    const ready = subtractionReady(model);
    const type = operationType();
    const tally = type === 'subtract-pond' ? `${placedCount} of ${model.right} moved to the reeds.`
      : type === 'subtract-rocket' ? `${placedCount} of ${model.right} jumps.`
        : type === 'subtract-compare' ? `${placedCount} ${placedCount === 1 ? 'pair' : 'pairs'} made.`
          : type === 'subtract-trail' ? `${placedCount} of ${model.right} rocks moved aside.` : '';
    return report(tally, ready ? 'instruction' : type === 'subtract-pond' ? 'duck-0' : 'subtraction-step');
  }

  function answer(n) {
    const type = operationType();
    if (type.startsWith('add-')) {
      const [first, extra] = addends();
      if (type === 'add-story' ? !storySignChosen : placedCount !== extra) return;
      const expected = type === 'add-bond' ? extra : first + extra;
      if (n !== expected) return error(type === 'add-bond' ? 'Count only the berries you added.' : 'Count what you started with. Then count what you added.', `answer-${n}`);
      const [left, right] = type === 'add-rocket' ? task() : [first, extra];
      return finishRound(`Yes! ${left} plus ${right} equals ${first + extra}.`);
    }
    if (type.startsWith('subtract-')) {
      const model = subtractionRound();
      if (!subtractionReady(model)) return;
      if (n !== model.expected) return error(subtractionHint(), `answer-${n}`);
      const sign = model.operation === '+' ? 'plus' : 'minus';
      return finishRound(`Yes! ${model.left} ${sign} ${model.right} equals ${model.total ?? model.expected}.`);
    }
  }

  function handle(button) {
    const { action } = button.dataset;
    if (action === 'story-minus') return error('More toys joined. Which sign tells us to add?', 'story-plus');
    if (action === 'story-plus') {
      storySignChosen = true;
      return report('Plus means put the groups together. How many are there in all?', 'instruction');
    }
    if (action === 'step-subtraction' || action === 'subtract-ten') return stepSubtraction(action === 'subtract-ten' ? 10 : 1);
    if (action === 'detective-plus' || action === 'detective-minus') {
      const sign = action === 'detective-plus' ? '+' : '−';
      if (sign !== task().operation) return error(subtractionHint(), action);
      storySignChosen = true;
      return report('You found the sign! Now choose the answer.', 'instruction');
    }
    if (action === 'step-addition' || action === 'add-ten') {
      const [first, extra] = addends();
      const step = action === 'add-ten' ? 10 : 1;
      placedCount = operationType() === 'add-parade' ? extra : Math.min(extra, placedCount + step);
      const tally = state.stage === 'guided' && operationType() !== 'add-bond' ? `${first + placedCount} so far.` : '';
      return report(tally, placedCount === extra ? 'instruction' : 'step-addition');
    }
  }

  function hint() {
    if (operationType().startsWith('subtract-')) return error(subtractionHint(), 'hint');
    const type = operationType();
    const [first] = addends();
    if (type === 'add-bond') return error('Count the empty spaces first. They show how many berries are missing.', 'hint');
    if (type === 'add-story' && !storySignChosen) return error('Use plus when groups join or more toys arrive.', 'hint');
    return error(`Start at ${first}. Count on one time for each extra item or jump.`, 'hint');
  }

  function drop(source, basket) {
    if (source.action === 'step-subtraction' && basket === 'duck-reeds') stepSubtraction();
  }

  return {
    reset, answer, handle, hint, drop,
    prompt: () => operationType().startsWith('add-') ? additionPrompt() : subtractionPrompt(),
    board: () => operationType().startsWith('add-') ? additionBoard() : subtractionBoard(),
  };
}
