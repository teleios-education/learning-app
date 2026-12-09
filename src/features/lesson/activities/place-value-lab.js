import { placeBlocks, placeDigits, places } from './place-blocks.js';

const worth = [100, 10, 1];
const sum = counts => counts.reduce((total, count, i) => total + count * worth[i], 0);
const parts = counts => `${counts[1] * 10} + ${counts[2]}`;
const control = (action, label, { disabled = false, primary = false, drag = '' } = {}) =>
  `<button type="button" class="${primary ? 'primary' : 'quiet'}" id="${action}" data-action="${action}"
    ${drag && !disabled ? `data-drag-icon="${drag}"` : ''} ${disabled ? 'disabled' : ''}>${label}</button>`;

export function createPlaceValueLab({ state, task, choices, nearbyChoices, report, error, finishRound }) {
  let counts;
  let moved;
  let phase;
  let removed;

  function reset() {
    const { kind, target } = task();
    counts = kind === 'build' ? [0, 0, 0] : placeDigits(target);
    moved = [0, 0, 0];
    phase = 'start';
    removed = 0;
  }

  function prompt() {
    const { kind, target, take } = task();
    if (kind === 'stock') return sum(counts)
      ? 'Count the seeds. Tap each piece to move it to the counted tray. A strip is ten and a square is one hundred.'
      : 'How many seeds are in the counted tray? Tap the number that matches.';
    if (kind === 'exchange') {
      if (phase === 'start') return `Make ${target + 1} seeds. Tap “Add one seed” to add one to ${target}.`;
      if (phase === 'ones') return 'Make a new bundle of ten. Tap “Bundle ten ones”.';
      return 'Make a new hundred. Tap “Pack ten tens”.';
    }
    if (kind === 'build') {
      if (phase === 'tens') return `What is the tens digit worth in ${target}? Tap its value.`;
      if (phase === 'ones') return `What is the ones digit worth in ${target}? Tap its value.`;
      return `Build ${target} seeds. Tap an Add button or drag it to the matching column, then check your build.`;
    }
    if (phase === 'start') return `Split ${target} a different way. Tap “Trade one ten” to turn a ten into ten loose seeds.`;
    if (phase === 'take') return `Take away ${take} seeds. Tap “Take one” until you have taken ${take}.`;
    return 'How many seeds are left? Tap the matching number.';
  }

  function stockBoard() {
    const total = sum(moved);
    return `<div class="place-lab stock-board">
      <section><h2>Seeds to count</h2>${placeBlocks(counts, { buttons: true, done: state.roundDone })}</section>
      <section><h2>Counted seeds</h2>${placeBlocks(moved)}
      ${state.stage === 'guided' || state.roundDone ? `<p class="frame-target">Counted <strong>${total}</strong></p>` : ''}</section>
      ${!state.roundDone && !sum(counts) ? choices(task().options) : ''}
    </div>`;
  }

  function exchangeBoard() {
    const actions = phase === 'start' ? control('add-one-seed', 'Add one seed')
      : phase === 'ones' ? control('bundle-ones', 'Bundle ten ones')
        : control('pack-hundred', 'Pack ten tens');
    return `<div class="place-lab">${placeBlocks(counts)}
      <p class="frame-target">${counts[0]} hundreds, ${counts[1]} tens and ${counts[2]} ones make <strong>${sum(counts)}</strong>.</p>
      ${state.roundDone ? '' : actions}</div>`;
  }

  function buildBoard() {
    const { target } = task();
    const columns = target >= 100 ? [0, 1, 2] : [1, 2];
    const building = !state.roundDone && phase === 'start';
    let actions = '';
    if (building) {
      actions = `<div class="place-build-controls">${columns.map(i => `<div>
        ${control(`place-add-${i}`, `Add ${worth[i]}`, { disabled: counts[i] >= (i === 0 ? 2 : 9), drag: `${worth[i]}` })}
        ${control(`place-remove-${i}`, `Remove ${worth[i]}`, { disabled: !counts[i] })}</div>`).join('')}</div>
        ${control('check-place-build', 'Check my build', { primary: true })}`;
    } else if (!state.roundDone) {
      const digitValue = phase === 'tens' ? counts[1] * 10 : counts[2];
      actions = choices([...new Set(phase === 'tens' ? [counts[1], digitValue, digitValue === 90 ? 80 : digitValue + 10]
        : [counts[1] * 10, 10 + digitValue, digitValue])]);
    }
    return `<div class="place-lab">${placeBlocks(counts, { columns, drop: building })}
      ${state.stage === 'guided' || phase !== 'start' || state.roundDone ? `<p class="frame-target">Built <strong>${sum(counts)}</strong></p>` : ''}
      ${actions}</div>`;
  }

  function partitionBoard() {
    const { target, take } = task();
    const starting = parts(placeDigits(target));
    const action = phase === 'start' ? control('trade-ten', 'Trade one ten')
      : phase === 'take' ? control('take-one-seed', 'Take one') : nearbyChoices(target - take);
    return `<div class="place-lab"><p class="frame-target"><strong>${target}</strong> = ${starting}
      ${phase === 'start' ? '' : ` = ${parts([0, counts[1], counts[2] + removed])}`}</p>
      ${placeBlocks(counts, { columns: [1, 2] })}
      ${removed ? `<p class="frame-target">Taken away <strong>${removed} of ${take}</strong></p>` : ''}
      ${state.roundDone ? '' : action}</div>`;
  }

  function board() {
    if (task().kind === 'stock') return stockBoard();
    if (task().kind === 'exchange') return exchangeBoard();
    if (task().kind === 'build') return buildBoard();
    return partitionBoard();
  }

  function answer(value) {
    const { kind, target, take } = task();
    const focus = `answer-${value}`;
    if (kind === 'build') {
      const i = phase === 'tens' ? 1 : 2;
      if (value !== counts[i] * worth[i]) {
        return error(i === 1 ? 'Each bundle is worth ten. Count the tens, then tap their value.'
          : 'Count only the loose seeds in the ones column.', focus);
      }
      if (phase === 'tens') {
        phase = 'ones';
        return report(`Yes. ${counts[1]} tens are worth ${value}.`, 'instruction');
      }
      return finishRound(value === 0 ? 'Zero holds the ones place. There are no loose seeds.'
        : `Yes. The ones digit is worth ${value} because there are ${value} loose seeds.`);
    }
    if (kind === 'stock') {
      return value === target ? finishRound(`You counted ${value} seeds!`)
        : error('Count each square as one hundred, each strip as ten and each loose seed as one.', focus);
    }
    return value === target - take ? finishRound(`${target} − ${take} = ${value}. The trade gave you enough loose seeds to take away.`)
      : error('Count the tens and the loose seeds still on the mat.', focus);
  }

  function handle(button) {
    if (state.roundDone) return;
    const { action, placeCount } = button.dataset;
    if (placeCount !== undefined) {
      const i = Number(placeCount);
      counts[i] -= 1;
      moved[i] += 1;
      const next = counts[i] ? i : counts.findIndex(Boolean);
      return report(`Moved ${worth[i]} seed${i === 2 ? '' : 's'} to the counted tray.`,
        next < 0 ? 'instruction' : `count-block-${next}-0`);
    }
    if (action === 'add-one-seed') {
      counts[2] += 1;
      phase = 'ones';
      return report('There are ten loose seeds.', 'bundle-ones');
    }
    if (action === 'bundle-ones') {
      counts[1] += 1;
      counts[2] = 0;
      phase = 'tens';
      return report('There are ten bundles of ten.', 'pack-hundred');
    }
    if (action === 'pack-hundred') {
      counts[0] += 1;
      counts[1] = 0;
      return finishRound(`Ten tens made one new hundred. Now you have ${sum(counts)} seeds.`);
    }
    if (action?.startsWith('place-add-') || action?.startsWith('place-remove-')) {
      const i = Number(action.at(-1));
      counts[i] += action.startsWith('place-add-') ? 1 : -1;
      return report('', action);
    }
    if (action === 'check-place-build') {
      if (sum(counts) !== task().target) return error(`You built ${sum(counts)}. Check the digits in ${task().target} and adjust your build.`, action);
      if (!task().digits) return finishRound(`Your seed shop has exactly ${sum(counts)} seeds.`);
      phase = 'tens';
      return report('Your build matches. Look at the tens column.', 'instruction');
    }
    if (action === 'trade-ten') {
      counts[1] -= 1;
      counts[2] += 10;
      phase = 'take';
      return report(`The total is still ${sum(counts)}. You have ten more loose seeds.`, 'take-one-seed');
    }
    if (action === 'take-one-seed') {
      counts[2] -= 1;
      removed += 1;
      if (removed === task().take) phase = 'left';
      return report('', phase === 'left' ? 'instruction' : action);
    }
  }

  function hint() {
    const { kind, target } = task();
    const text = kind === 'stock' ? 'Start with the hundreds. Count on in tens, then in ones.'
      : kind === 'exchange' ? 'Ten loose seeds make one bundle. Ten bundles make one hundred.'
        : kind === 'partition' ? 'Trading one ten for ten loose seeds keeps the total the same.'
          : `Use the tens digit in ${target} to decide how many tens to add. The last digit tells you how many loose seeds.`;
    report(text, 'hint');
  }

  function drop(source, destination) {
    const i = Number(source.action?.at(-1));
    if (task().kind !== 'build' || phase !== 'start' || state.roundDone || !Number.isInteger(i)) return;
    if (destination !== `place-${i}`) return error(`Drop this piece in the ${places[i].toLowerCase()} column.`, source.action);
    if (counts[i] < (i === 0 ? 2 : 9)) handle({ dataset: source });
  }

  return { reset, prompt, board, answer, handle, hint, drop };
}
