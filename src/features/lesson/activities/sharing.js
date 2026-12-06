import { sumGroup } from './boards.js';
export function createSharingActivities({ state, lesson, task, nearbyChoices, report, error, finishRound }) {
  let placedCount = 0;
  let portions = [];

  function reset() {
    placedCount = 0;
    portions = Array(task().guests ?? 0).fill(0);
  }

  function isSharingRound() {
    return lesson().type.startsWith('share-') || task().kind === 'collection';
  }

  const picnicGuests = [
    { icon: '🐻', name: 'Bear' }, { icon: '🐰', name: 'Rabbit' },
    { icon: '🦊', name: 'Fox' }, { icon: '🐵', name: 'Monkey' },
  ];

  function sharingModel() {
    const { count, guests } = task();
    const double = lesson().type === 'share-double';
    const half = task().kind === 'collection';
    const total = double ? count * guests : count;
    const perGuest = total / guests;
    return {
      double, half, total, perGuest,
      icon: double ? '🦴' : half ? '🍊' : '🍓',
      food: double ? 'biscuits' : half ? 'oranges' : 'strawberries',
      expected: double ? total : perGuest,
      guests: double ? [{ icon: '🐶', name: 'Puppy' }, { icon: '🐱', name: 'Kitten' }] : picnicGuests.slice(0, guests),
    };
  }

  function sharingReady(model) {
    return portions.every(portion => portion === model.perGuest);
  }

  function sharingPrompt() {
    const model = sharingModel();
    const { total, food, perGuest, guests, double, half } = model;
    if (sharingReady(model)) return double ? 'How many biscuits do the pets have altogether?'
      : half ? 'One plate has half the oranges. How many oranges are on that plate?' : 'How many strawberries did each guest get?';
    if (placedCount === total) return 'Some plates have more than others. Take one back and share again.';
    if (double) return `Give each pet ${perGuest} ${perGuest === 1 ? 'biscuit' : 'biscuits'}.`;
    return `Share ${total} ${food} equally between ${guests.length} ${half ? 'plates' : 'guests'}.`;
  }

  function sharingBoard() {
    const model = sharingModel();
    const { total, icon, guests, double, food, perGuest } = model;
    const ready = sharingReady(model);
    const plates = guests.map(({ name, icon: guest }, i) => {
      const label = model.half ? `Plate ${i + 1}` : name;
      const canGive = placedCount < total && (!double || portions[i] < perGuest);
      return `<div class="sharing-plate" role="group" aria-label="${label} has ${portions[i]} ${food}">
        <strong><span aria-hidden="true">${model.half ? '🍽️' : guest}</span> ${label}</strong>
        <div class="sharing-food" aria-hidden="true">${`<span>${icon}</span>`.repeat(portions[i]) || '<small>Empty</small>'}</div>
        ${ready ? '' : `<div class="plate-controls">
          <button class="quiet" id="give-${i}" data-portion="${i}" data-action="give-food" aria-label="Give one to ${label}" ${canGive ? '' : 'disabled'}>Give one</button>
          ${!double && portions[i] ? `<button class="quiet" id="take-${i}" data-portion="${i}" data-action="take-food" aria-label="Take one back from ${label}">Take one back</button>` : ''}
        </div>`}
      </div>`;
    }).join('');
    const math = double ? `<p class="sum-equation">${perGuest} + ${perGuest} = ${state.roundDone ? total : '?'}</p>` : '';
    return sumGroup(icon, total - placedCount, 'Food to share') + `<div class="sharing-plates">${plates}</div>`
      + (ready ? math + (state.roundDone ? '' : nearbyChoices(model.expected)) : '');
  }

  function movePortion(plate, giving) {
    const model = sharingModel();
    if (state.roundDone || sharingReady(model) || !Number.isInteger(plate) || plate < 0 || plate >= portions.length) return;
    if (giving && (placedCount === model.total || (model.double && portions[plate] === model.perGuest))) return;
    if (!giving && portions[plate] === 0) return;
    const delta = giving ? 1 : -1;
    portions[plate] += delta;
    placedCount += delta;
    const ready = sharingReady(model);
    const message = ready ? 'Every plate has the same amount!'
      : `${model.total - placedCount} left to share.`;
    const focus = ready || placedCount === model.total ? 'instruction'
      : giving && model.double && portions[plate] === model.perGuest ? `give-${1 - plate}` : `give-${plate}`;
    return report(message, focus);
  }

  const fractionPartitions = {
    whole: { pieces: 1, label: 'one whole' },
    halves: { pieces: 2, label: 'two equal pieces' },
    'uneven-halves': { pieces: 2, label: 'two pieces of different sizes' },
    quarters: { pieces: 4, label: 'four equal pieces' },
    'uneven-quarters': { pieces: 4, label: 'four pieces of different sizes' },
  };

  function fractionPicture(shape, partition, shaded) {
    const { pieces } = fractionPartitions[partition];
    return `<span aria-hidden="true" class="fraction-shape fraction-${shape} fraction-${partition}">
      ${Array.from({ length: pieces }, (_, i) => `<span class="${i < shaded ? 'shaded-piece' : ''}"></span>`).join('')}
    </span>`;
  }

  function fractionOptions() {
    const quarter = lesson().type === 'fraction-quarter';
    const correct = { partition: quarter ? 'quarters' : 'halves', shaded: 1 };
    const options = quarter
      ? [{ partition: 'uneven-quarters', shaded: 1 }, { partition: 'quarters', shaded: 2 }]
      : [{ partition: 'uneven-halves', shaded: 1 }, { partition: 'quarters', shaded: 1 }];
    options.splice(task().correct, 0, correct);
    return options;
  }

  function fractionFoldCount() {
    return task().fold ? lesson().type === 'fraction-quarter' ? 2 : 1 : 0;
  }

  function fractionPrompt() {
    const { shape } = task();
    const quarter = lesson().type === 'fraction-quarter';
    if (placedCount < fractionFoldCount()) {
      if (shape === 'pizza') return 'Cut the pizza into two equal pieces.';
      return placedCount === 0 ? 'Fold the map in half.' : 'Fold it in half again. Then open the map to see the pieces.';
    }
    return `Which picture shows exactly one ${quarter ? 'quarter' : 'half'} in orange?`;
  }

  function fractionBoard() {
    const { shape, correct, fold } = task();
    const folds = fractionFoldCount();
    const partition = ['whole', 'halves', 'quarters'][placedCount];
    const example = fold ? `<div class="fraction-example">
      ${fractionPicture(shape, partition, 0)}<strong>${fractionPartitions[partition].label}</strong>
    </div>` : '';
    if (placedCount < folds) {
      const step = shape === 'pizza' ? 'Cut in half' : placedCount ? 'Fold again and open' : 'Fold in half';
      return example + `<div class="frame-actions"><button class="quiet" id="fold-fraction" data-action="fold-fraction">${step}</button></div>`;
    }
    return example + `<div class="fraction-choices" aria-label="Choose a picture">
      ${fractionOptions().map(({ partition, shaded }, i) => {
        const description = `Picture ${i + 1}: ${fractionPartitions[partition].label}, ${shaded === 1 ? 'one orange piece' : 'two orange pieces'}`;
        return `<button class="fraction-choice ${state.roundDone && i === correct ? 'fraction-correct' : ''}" id="answer-${i}" data-answer="${i}"
          aria-label="${description}" ${state.roundDone ? 'disabled' : ''}>${fractionPicture(shape, partition, shaded)}</button>`;
      }).join('')}
    </div>`;
  }

  function groupsAndFractionsHint() {
    if (isSharingRound()) {
      const model = sharingModel();
      return model.double ? 'Put the same number on both plates. Count all the biscuits to find the double.'
        : 'Give one to each, then go around again. Check that the plates have the same number.';
    }
    const pieces = lesson().type === 'fraction-quarter' ? 'four' : 'two';
    return `Look for ${pieces} pieces of the same size, with exactly one piece in orange.`;
  }

  function answerGroupsAndFractions(n) {
    if (isSharingRound()) {
      const model = sharingModel();
      if (!sharingReady(model)) return;
      if (n !== model.expected) return error(groupsAndFractionsHint(), `answer-${n}`);
      const feedback = model.double ? `Double ${model.perGuest} is ${n}.`
        : model.half ? `Half of ${model.total} is ${n}.` : `Each guest gets ${n}. That’s a fair share!`;
      return finishRound(feedback);
    }
    if (placedCount < fractionFoldCount()) return;
    if (n !== task().correct) return error(groupsAndFractionsHint(), `answer-${n}`);
    return finishRound(lesson().type === 'fraction-quarter' ? 'One of four equal pieces is one quarter.'
      : 'One of two equal pieces is one half.');
  }

  function handle(button) {
    const { action } = button.dataset;
    if (action === 'give-food' || action === 'take-food') {
      return movePortion(Number(button.dataset.portion), action === 'give-food');
    }
    if (action === 'fold-fraction' && placedCount < fractionFoldCount()) {
      placedCount += 1;
      return report('', placedCount < fractionFoldCount() ? 'fold-fraction' : 'instruction');
    }
  }

  return {
    reset, answer: answerGroupsAndFractions, handle,
    hint: () => error(groupsAndFractionsHint(), 'hint'),
    prompt: () => isSharingRound() ? sharingPrompt() : fractionPrompt(),
    board: () => isSharingRound() ? sharingBoard() : fractionBoard(),
  };
}
