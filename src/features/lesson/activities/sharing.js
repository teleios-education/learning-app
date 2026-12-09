import { equalArray, sumGroup } from './boards.js';
export function createSharingActivities({ state, lesson, task, choices, nearbyChoices, report, error, finishRound }) {
  let placedCount = 0;
  let portions = [];
  const isQuarter = () => lesson().type === 'fraction-quarter';
  const fractionName = () => isQuarter() ? 'quarter' : 'half';
  const partCount = () => isQuarter() ? 4 : 2;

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
    const fraction = lesson().type.startsWith('fraction-');
    const total = double ? count * guests : count;
    const perGuest = total / guests;
    return {
      double, fraction, total, perGuest,
      icon: double ? '🦴' : fraction ? '🍊' : '🍓',
      food: double ? 'biscuits' : fraction ? 'oranges' : 'strawberries',
      expected: double ? total : perGuest,
      guests: double ? [{ icon: '🐶', name: 'Puppy' }, { icon: '🐱', name: 'Kitten' }] : picnicGuests.slice(0, guests),
    };
  }

  function sharingReady(model) {
    return portions.every(portion => portion === model.perGuest);
  }

  function sharingPrompt() {
    const model = sharingModel();
    const { total, food, perGuest, guests, double, fraction } = model;
    if (sharingReady(model)) return double ? 'How many biscuits do the pets have altogether?'
      : fraction ? `One plate has one ${fractionName()} of the oranges. How many oranges are on that plate?` : 'How many strawberries did each guest get?';
    if (placedCount === total) return 'Tap “Take one back” under a plate that has too much. Then give that piece to a plate that has less.';
    if (double) return `Give each pet ${perGuest} ${perGuest === 1 ? 'biscuit' : 'biscuits'}.`;
    return `Share ${total} ${food} among ${guests.length} ${fraction ? 'plates' : 'guests'}. Tap “Give one” on each plate in turn.`;
  }

  function sharingBoard() {
    const model = sharingModel();
    const { total, icon, guests, double, food, perGuest } = model;
    const ready = sharingReady(model);
    if (ready && lesson().type === 'share-party') {
      return equalArray(portions, icon, 'Each guest’s share in one row')
        + (state.roundDone ? '' : nearbyChoices(model.expected));
    }
    const plates = guests.map(({ name, icon: guest }, i) => {
      const label = model.fraction ? `Plate ${i + 1}` : name;
      const canGive = placedCount < total && (!double || portions[i] < perGuest);
      return `<div class="sharing-plate" role="group" aria-label="${label} has ${portions[i]} ${food}">
        <strong><span aria-hidden="true">${model.fraction ? '🍽️' : guest}</span> ${label}</strong>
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
    const quarter = isQuarter();
    const correct = { partition: quarter ? 'quarters' : 'halves', shaded: 1 };
    const options = quarter
      ? [{ partition: 'uneven-quarters', shaded: 1 }, { partition: 'quarters', shaded: 2 }]
      : [{ partition: 'uneven-halves', shaded: 1 }, { partition: 'quarters', shaded: 1 }];
    options.splice(task().correct, 0, correct);
    return options;
  }

  function fractionFoldCount() {
    return task().fold ? isQuarter() ? 2 : 1 : 0;
  }

  function fractionPrompt() {
    const { shape, kind } = task();
    if (kind === 'strip') return `The whole ribbon starts at zero. Put the flag one ${fractionName()} of the way along it.`;
    if (kind === 'rebuild') return `Put ${partCount()} equal ${isQuarter() ? 'quarters' : 'halves'} together to make the whole.`;
    if (kind === 'notation') return placedCount ? 'What does the bottom number count?' : 'What does the top number count?';
    if (placedCount < fractionFoldCount()) {
      if (shape === 'pizza') return 'Cut the pizza into two equal pieces.';
      return placedCount === 0 ? `Fold the ${shape === 'apple' ? 'paper apple' : shape} in half.`
        : `Fold it in half again. Then open the ${shape} to see the pieces.`;
    }
    return `Which ${shape === 'apple' ? 'apple ' : ''}picture shows exactly one ${fractionName()} in orange?`;
  }

  function ribbonBoard() {
    const { length } = task();
    const end = length / partCount();
    const cells = Array.from({ length }, (_, i) =>
      `<span class="${state.roundDone && i < end ? 'ribbon-picked' : ''}"><small>${i + 1}${state.roundDone && i + 1 === end ? ' 🚩' : ''}</small></span>`);
    return `<div class="fraction-ribbon" role="img" aria-label="Ribbon ${length} blocks long, numbered from zero to ${length}">
      <span class="ribbon-start">0</span>${cells.join('')}</div>`
      + (state.roundDone ? '' : choices([end - 1, end, end + 1]));
  }

  function rebuildBoard() {
    const partition = isQuarter() ? 'quarters' : 'halves';
    return `<div class="fraction-example">${fractionPicture(task().shape, partition, placedCount)}
      <strong>${placedCount} of ${partCount()} pieces in place</strong></div>`
      + (state.roundDone ? '' : `<div class="frame-actions"><button class="quiet" id="rebuild-fraction" data-action="rebuild-fraction">Put one ${fractionName()} in place</button></div>`);
  }

  function notationBoard() {
    const { parts } = task();
    const name = parts === 2 ? 'half' : 'quarter';
    const options = ['The number of parts we chose', 'All the equal parts in the whole'];
    const selected = state.roundDone ? -1 : placedCount ? 1 : 0;
    return `<div class="fraction-example">
      ${fractionPicture('paper', parts === 2 ? 'halves' : 'quarters', 1)}
      <span class="stacked-fraction" aria-label="One ${name}. Top number one, bottom number ${parts}.">
        <strong class="${selected === 0 ? 'active-fraction-number' : ''}">1</strong>
        <strong class="${selected === 1 ? 'active-fraction-number' : ''}">${parts}</strong>
      </span><strong>One ${name}</strong></div>`
      + (state.roundDone ? '' : `<div class="equation-answers">${options.map((option, i) =>
        `<button class="quiet" id="answer-${i}" data-answer="${i}">${option}</button>`).join('')}</div>`);
  }

  function fractionBoard() {
    const { shape, correct, fold, kind } = task();
    if (kind === 'strip') return ribbonBoard();
    if (kind === 'rebuild') return rebuildBoard();
    if (kind === 'notation') return notationBoard();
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
    if (task().kind === 'strip') return `Split the total length into ${partCount()} equal lengths, then count the blocks in one piece.`;
    if (task().kind === 'rebuild') return 'Keep putting the equal pieces back together until none are left out.';
    if (task().kind === 'notation') return 'The top counts the shaded part. The bottom counts all the equal parts.';
    const pieces = isQuarter() ? 'four' : 'two';
    return `Look for ${pieces} pieces of the same size, with exactly one piece in orange.`;
  }

  function answerGroupsAndFractions(n) {
    if (isSharingRound()) {
      const model = sharingModel();
      if (!sharingReady(model)) return;
      if (n !== model.expected) return error(groupsAndFractionsHint(), `answer-${n}`);
      const feedback = model.double ? `Double ${model.perGuest} is ${n}.`
        : model.fraction ? `One ${fractionName()} of ${model.total} is ${n}.` : `Each guest gets ${n}. That’s a fair share!`;
      return finishRound(feedback);
    }
    if (task().kind === 'strip') {
      if (n !== task().length / partCount()) return error(groupsAndFractionsHint(), `answer-${n}`);
      return finishRound(`The flag is ${n} blocks from the start. That is one ${fractionName()} of the ribbon.`);
    }
    if (task().kind === 'notation') {
      if (n !== placedCount) return error(groupsAndFractionsHint(), `answer-${n}`);
      if (placedCount) return finishRound(`The bottom number tells you how many equal parts there are in all. It is called the denominator. Here there are ${task().parts} equal parts.`);
      placedCount = 1;
      return report('The top number shows how many parts we chose. It is called the numerator. Here we chose one part.', 'instruction');
    }
    if (placedCount < fractionFoldCount()) return;
    if (n !== task().correct) return error(groupsAndFractionsHint(), `answer-${n}`);
    return finishRound(isQuarter() ? 'One of four equal pieces is one quarter.'
      : 'One of two equal pieces is one half.');
  }

  function handle(button) {
    const { action } = button.dataset;
    if (action === 'give-food' || action === 'take-food') {
      return movePortion(Number(button.dataset.portion), action === 'give-food');
    }
    if (action === 'rebuild-fraction' && placedCount < partCount()) {
      placedCount += 1;
      if (placedCount === partCount()) return finishRound('All the equal pieces fit together to make one whole!');
      return report(`${placedCount} in place.`, 'rebuild-fraction');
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
