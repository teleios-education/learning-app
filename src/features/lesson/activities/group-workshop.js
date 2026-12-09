import { analogueClock, equalArray } from './boards.js';

const button = (action, label, data = '') =>
  `<button class="quiet" type="button" id="${action}" data-action="${action}" ${data}>${label}</button>`;

export function createGroupWorkshop({ state, task, choices, nearbyChoices, report, error, finishRound }) {
  let groups;
  let reversed;
  let clock;
  let placed;
  const quotient = () => task().total / task().size;
  const remaining = () => task().total - placed.reduce((sum, amount) => sum + amount, 0);

  function reset() {
    groups = task().start ?? 0;
    reversed = false;
    clock = 0;
    placed = Array.from({ length: task().size ?? 0 }, () => 0);
  }

  function prompt() {
    const { kind, total, size, rows, item, group, unit, step } = task();
    if (kind === 'build') {
      if (groups === rows) return `Count all the ${item}. Tap the total.`;
      return `Make ${rows} equal ${group} with ${size} ${item} in each. Tap “Add one group” to fill the next spot.`;
    }
    if (kind === 'rotate') return reversed ? 'Count the rows after the turn. Tap how many rows you see.'
      : 'Turn the tray a quarter turn. Tap “Turn the tray” to see the same rolls in a different order.';
    if (kind === 'pair') return total - groups * 2 >= 2 ? `Pair the ${total} ${item}. Tap “Make one pair” to match two together.`
      : 'Decide if the number is odd or even. Tap the answer that tells what happened.';
    if (kind === 'clock') return clock < size ? `Count forward to the ${size === 12 ? '12' : size} on the clock. Tap “Move five minutes” to go to the next mark.`
      : 'How many minutes have passed? Tap the total.';
    if (kind === 'pack') return groups < quotient() ? `Pack ${total} ${item} in ${group} of ${size}. Tap “Pack one group” to fill the next one.`
      : `How many ${group} did you fill? Tap the number of groups.`;
    if (remaining()) return kind === 'pour' ? `Share ${total} ${unit} equally between ${size} cups. Tap a cup or drag the jug onto it to pour ${step} ${unit}.`
      : `Share ${total} ${item} equally between ${size} plates. Tap a plate or drag one of the ${item} onto it.`;
    return kind === 'pour' ? `How many ${unit} are in each cup? Tap the amount in one cup.`
      : `How many ${item} are on each plate? Tap the number in one share.`;
  }

  function groupBoard() {
    const { kind, rows, size, item, icon, group, total } = task();
    if (kind === 'rotate') {
      const picture = equalArray(Array(reversed ? size : rows).fill(reversed ? rows : size), icon, 'Tray of rolls');
      return picture + (state.roundDone ? '' : reversed ? nearbyChoices(size) : button('rotate-tray', 'Turn the tray'));
    }
    const building = kind === 'build';
    const slots = building ? rows : quotient();
    const picture = equalArray(Array.from({ length: building ? rows : groups }, (_, i) => i < groups ? size : 0), icon, building ? 'Equal groups' : 'Packed groups');
    const counter = building ? `${groups} of ${rows} ${group} ready` : `${total - groups * size} ${item} left to pack`;
    const controls = groups < slots ? button(building ? 'add-group' : 'pack-group', building ? 'Add one group' : 'Pack one group')
      : nearbyChoices(building ? rows * size : slots);
    return picture + `<p class="frame-target">${counter}</p>` + (state.roundDone ? '' : controls);
  }

  function pairBoard() {
    const { total, icon, item } = task();
    const left = total - groups * 2;
    const picture = equalArray(Array(groups).fill(2), icon, 'Matched pairs');
    return `<p class="frame-target">${left} ${left === 1 ? item.slice(0, -1) : item} waiting for a partner</p>`
      + (left ? `<div class="unpaired-pieces" aria-hidden="true">${`<span>${icon}</span>`.repeat(left)}</div>` : '') + picture
      + (state.roundDone ? '' : left >= 2 ? button('pair-items', 'Make one pair')
        : `<div class="choices">${button('choose-even', 'Even. Every sock has a partner.')}${button('choose-odd', 'Odd. One sock has no partner.')}</div>`);
  }

  function shareBoard() {
    const { kind, step, unit, icon, item } = task();
    const liquid = kind === 'pour';
    const serving = liquid ? 'cup' : 'plate';
    const pieces = placed.map((amount, i) => {
      const visual = liquid ? `<meter max="${task().total}" value="${amount}">${amount} ${unit}</meter>`
        : `<span class="share-pieces" aria-hidden="true">${icon.repeat(amount)}</span>`;
      return `<button class="quiet share-drop" type="button" id="share-place-${i}" data-place="${i}" data-basket="share-${i}"
        aria-label="${serving} ${i+1}, ${amount} ${liquid ? unit : item}" ${state.roundDone || !remaining() ? 'disabled' : ''}>
        <strong>${serving} ${i+1}</strong>${visual}<small>${amount}${liquid ? ' ' + unit : ''}</small></button>`;
    }).join('');
    const source = `<p class="frame-target">${remaining()} ${liquid ? unit : item} left to share</p>`;
    const controls = remaining() ? button('share-piece', liquid ? 'Drag the jug' : 'Drag one piece', `data-drag-icon="${icon}"`)
      + button('deal-round', liquid ? `Pour ${step} ${unit} into each cup` : 'Put one on each plate') : nearbyChoices(quotient());
    return source + `<div class="share-workshop">${pieces}</div>` + (state.roundDone ? '' : `<div class="choices">${controls}</div>`);
  }

  function clockBoard() {
    const selected = clock % 12 || 12;
    const clockFace = analogueClock(null, null)
      .replace(/aria-label="[^"]+"/, `aria-label="Clock. The ${selected} is highlighted."`)
      .replace(`clock-n${selected}"`, `clock-n${selected} highlighted-clock-mark"`);
    return clockFace + (state.stage === 'guided' || state.roundDone ? `<p class="frame-target">${clock * 5} minutes</p>` : '')
      + (state.roundDone ? '' : clock < task().size ? button('clock-step', 'Move five minutes') : nearbyChoices(task().size * 5));
  }

  function board() {
    const { kind } = task();
    const content = kind === 'pair' ? pairBoard() : kind === 'clock' ? clockBoard()
      : ['share', 'pour'].includes(kind) ? shareBoard() : groupBoard();
    return `<div class="group-workshop">${content}</div>`;
  }

  function answer(value) {
    const { kind, rows, size, item, group, unit } = task();
    const target = kind === 'build' ? rows * size : kind === 'rotate' ? size : kind === 'clock' ? size * 5 : quotient();
    if (value !== target) return error(hintText(), `answer-${value}`);
    if (kind === 'pack') return finishRound(`You made ${target} ${group} of ${size} ${item}.`);
    if (kind === 'share' || kind === 'pour') return finishRound(`Each share has ${target} ${unit ?? item}.`);
    if (kind === 'rotate') return finishRound(`Now there are ${size} rows of ${rows}. There are still ${rows * size} rolls.`);
    if (kind === 'clock') return finishRound(`${size} jumps of five minutes make ${target} minutes.`);
    return finishRound(`${rows} groups of ${size} make ${target} ${item}.`);
  }

  function give(i) {
    if (!remaining() || !Number.isInteger(i) || i < 0 || i >= placed.length) return;
    if (placed[i] >= quotient()) return report('Try a share with less so each one gets the same amount.', `share-place-${i}`);
    placed[i] += task().step ?? 1;
    return report('', remaining() ? `share-place-${i}` : 'instruction');
  }

  function handle(control) {
    if (state.roundDone) return;
    const { action, place } = control.dataset;
    if (place !== undefined) return give(Number(place));
    if (action === 'share-piece') return report('Tap a share to add to it, or drag the piece onto it.', 'share-place-0');
    if (action === 'deal-round') {
      placed = placed.map(amount => Math.min(quotient(), amount + (task().step ?? 1)));
      return report('Each share that needed more got another measure.', remaining() ? control.id : 'instruction');
    }
    if (action === 'choose-even' || action === 'choose-odd') {
      const odd = task().total % 2 !== 0;
      if (odd !== (action === 'choose-odd')) return error('Look for a sock that still needs a partner.', control.id);
      return finishRound(odd ? 'One sock is left over, so the number is odd.' : 'Every sock has a partner, so the number is even.');
    }
    if (action === 'rotate-tray') {
      reversed = true;
      return report('The same rolls are still on the tray.', 'instruction');
    }
    if (action === 'clock-step') {
      clock += 1;
      return report(`Moved to the ${clock === 12 ? '12' : clock}.`, clock === task().size ? 'instruction' : control.id);
    }
    if (['add-group', 'pack-group', 'pair-items'].includes(action)) {
      groups += 1;
      const done = action === 'pair-items' ? task().total - groups * 2 < 2
        : groups === (task().rows ?? quotient());
      return report('', done ? 'instruction' : control.id);
    }
  }

  function hintText() {
    if (task().kind === 'rotate') return 'A row goes across. Count the rows from top to bottom.';
    if (task().kind === 'clock') return 'Count in fives from 12 to the highlighted mark.';
    if (task().kind === 'pair') return 'Even means every item has a partner. Odd means one is left over.';
    if (task().kind === 'pack') return 'Each group holds the same amount. Count the groups you packed.';
    if (['share', 'pour'].includes(task().kind)) return 'Keep the shares equal. Check how much is on one plate or in one cup.';
    return 'Count the groups and the amount in each separately. Add the same amount once for every group.';
  }

  return {
    reset, prompt, board, answer, handle, hint: () => report(hintText(), 'hint'),
    drop(source, destination) {
      if (!state.roundDone && source.action === 'share-piece' && destination.startsWith('share-')) give(Number(destination.slice(6)));
    },
  };
}
