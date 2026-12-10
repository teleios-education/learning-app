import { fractionStop, fractionStrip, shownFractions } from './fraction-boards.js';

const label = ([taken, parts]) => `${taken}/${parts}`;
const button = (action, text) => `<button type="button" class="quiet" id="${action}" data-action="${action}">${text}</button>`;

export function createFractionWorkshop({ task, state, report, error, finishRound }) {
  let selected;
  let placed;
  let aligned;

  function prompt() {
    const { kind, name, reverse, step, alias } = task();
    if (kind === 'shade') return `Shade ${name}. Tap each part you want to colour, then tap “Check my parts”.`;
    if (kind === 'overlay') return aligned ? 'Compare the shaded ends. Tap the answer that tells what you see.'
      : 'Compare the shaded parts. Tap “Line up the strips” to start both at the same place.';
    if (kind === 'order') return `Arrange the fractions from ${reverse ? 'biggest to smallest' : 'smallest to biggest'}. Tap a strip to place it in the next spot.`;
    if (alias) return `Find ${alias} on the train line. Tap the matching stop.`;
    return `Count forward in ${step === 1 ? 'quarters' : 'halves'}. Tap the next stop to move the train.`;
  }

  function ordering() {
    const { cards } = task();
    return `<ol class="fraction-reading-order" aria-label="Your line-up">${cards.map((_, slot) =>
      `<li>${placed[slot] === undefined ? `<span aria-label="Empty spot ${slot + 1}">□</span>` : label(cards[placed[slot]])}</li>`).join('')}</ol>
      <div class="fraction-cards">${cards.map((fraction, i) => `<button type="button" class="quiet" id="order-fraction-${i}"
        data-order-fraction="${i}" ${placed.includes(i) || state.roundDone ? 'disabled' : ''}>
        <strong>${label(fraction)}</strong>${fractionStrip(fraction)}</button>`).join('')}</div>`;
  }

  function overlay() {
    const { strips } = task();
    const rows = shownFractions(strips.map(fraction => ({ fraction, label: label(fraction) })));
    return `<div class="fraction-alignment${aligned ? ' aligned' : ''}">${rows}</div>`
      + (state.roundDone ? '' : aligned
        ? `<div class="choices">${button('same-fraction', 'The shaded parts are equal')}${button('different-fraction', 'The shaded parts are different')}</div>`
        : button('align-fractions', 'Line up the strips'));
  }

  function train() {
    const { start, stops, options } = task();
    const location = placed.at(-1) ?? start;
    const min = Math.min(start, ...options);
    const max = Math.max(start, ...options);
    return `<p class="frame-target">Train at <strong>${fractionStop(location)}</strong></p>
      <ol class="fraction-rail" aria-label="Train line from ${fractionStop(min)} to ${fractionStop(max)}" style="--stations:${max - min + 1}">
      ${Array.from({ length: max - min + 1 }, (_, i) => {
        const point = min + i;
        const trainHere = point === location;
        return `<li class="${trainHere ? 'train-here' : ''}">${trainHere ? '<span aria-hidden="true">🚂</span>' : '<span aria-hidden="true">●</span>'}
          <small>${fractionStop(point)}</small></li>`;
      }).join('')}</ol>`
      + (state.roundDone ? '' : `<div class="choices">${options.map(point => `<button type="button" class="quiet"
        id="train-stop-${point}" data-train-stop="${point}" ${stops.includes(point) && placed.includes(point) ? 'disabled' : ''}>${fractionStop(point)}</button>`).join('')}</div>`);
  }

  function board() {
    const { kind, parts, grid } = task();
    const content = kind === 'order' ? ordering() : kind === 'overlay' ? overlay() : kind === 'train' ? train()
      : fractionStrip([0, parts], { grid, selected, controls: !state.roundDone })
        + (state.roundDone ? '' : button('check-fraction-parts', 'Check my parts'));
    return `<div class="fraction-workshop">${content}</div>`;
  }

  function hintText() {
    const { kind, parts, taken, reverse, step, alias } = task();
    if (kind === 'shade') return `The whole has ${parts} equal parts. Shade ${taken === 1 ? 'one part' : `${taken} parts`}.`;
    if (kind === 'overlay') return 'The strips are the same length. Check whether their shaded ends line up.';
    if (kind === 'order') return `Look for the ${reverse ? 'longest' : 'shortest'} shaded part among the strips still waiting.`;
    return alias ? 'Two quarters past a whole number land halfway to the next whole number.'
      : `Start where the train is. Move ${step === 1 ? 'one mark' : 'two quarter marks'} to the right.`;
  }

  function order(i, focus) {
    if (placed.includes(i)) return;
    const { cards, reverse } = task();
    const size = ([taken, parts]) => taken / parts;
    const remaining = cards.filter((_, j) => !placed.includes(j)).map(size);
    if (size(cards[i]) !== (reverse ? Math.max(...remaining) : Math.min(...remaining))) return error(hintText(), focus);
    placed.push(i);
    if (placed.length === cards.length) return finishRound('The strips are in order. Equal shaded lengths can sit beside each other.');
    return report('That strip is in place.', 'instruction');
  }

  function handle(control) {
    if (state.roundDone) return;
    const { fractionPart, orderFraction, trainStop, action } = control.dataset;
    if (fractionPart !== undefined) {
      const i = Number(fractionPart);
      if (selected.has(i)) selected.delete(i);
      else selected.add(i);
      return report(`${selected.size} ${selected.size === 1 ? 'part' : 'parts'} shaded.`, control.id);
    }
    if (orderFraction !== undefined) return order(Number(orderFraction), control.id);
    if (trainStop !== undefined) {
      const point = Number(trainStop);
      if (point !== task().stops[placed.length]) return error(hintText(), control.id);
      placed.push(point);
      if (placed.length === task().stops.length) return finishRound(task().alias
        ? `${task().alias} and ${fractionStop(point)} name the same stop.` : `The train reached ${fractionStop(point)}.`);
      return report(`You reached ${fractionStop(point)}. Find the next stop.`, 'instruction');
    }
    if (action === 'check-fraction-parts') {
      const { taken, parts, name } = task();
      if (selected.size !== taken) return error(hintText(), control.id);
      return finishRound(`You shaded ${taken} out of ${parts} equal parts. That is ${name}.`);
    }
    if (action === 'align-fractions') {
      aligned = true;
      return report('The whole strips now start together.', 'instruction');
    }
    if (action === 'same-fraction' || action === 'different-fraction') {
      const [[a, b], [c, d]] = task().strips;
      const equal = a * d === c * b;
      if (equal !== (action === 'same-fraction')) return error(hintText(), control.id);
      return finishRound(equal ? 'The ends match. These fractions name the same amount of the same whole.'
        : 'The shaded parts end at different places. They show different amounts.');
    }
  }

  return { reset: () => { selected = new Set(); placed = []; aligned = false; }, prompt, board, handle,
    hint: () => report(hintText(), 'hint') };
}
