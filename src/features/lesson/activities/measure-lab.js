import { massScene, parcelScale } from './measure-scenes.js';

export function measuringVessel(levels, filled, millilitres = 0) {
  const ariaLabel = millilitres ? `Measuring jug with ${filled * millilitres} millilitres`
    : `Jug with ${filled} of ${levels} scoop spaces filled`;
  return `<div class="lab-vessel" role="img" aria-label="${ariaLabel}">
    ${Array.from({ length: levels }, (_, i) => {
      const n = levels - i;
      return `<div class="${n <= filled ? 'water-level' : ''}">${millilitres ? `<span>${n * millilitres} ml</span>` : ''}</div>`;
    }).join('')}</div>`;
}

export function weighingScale([icon, name, amount], placed) {
  const tilt = Math.sign(amount - placed);
  return `<div class="lab-scale" aria-label="${tilt === 0 ? 'Level balance' : tilt > 0 ? 'The parcel side is lower' : 'The weights side is lower'}" role="group">
    <div class="lab-beam" aria-hidden="true" style="--tilt:${tilt * -8}deg"></div>
    <div class="measure-pair"><div class="measure-card ${tilt > 0 ? 'scale-lower' : ''}">
      <strong>${name}</strong><span class="home-object" aria-hidden="true">${icon}</span><span class="scale-pan"></span>
    </div><div class="measure-card ${tilt < 0 ? 'scale-lower' : ''}">
      <strong>Equal weights</strong><span class="lab-weights" aria-label="${placed} weights">${'🔵'.repeat(placed) || 'Empty'}</span><span class="scale-pan"></span>
    </div></div><strong>${tilt === 0 ? 'The pans are level' : tilt > 0 ? 'Parcel side is lower' : 'Weights side is lower'}</strong>
  </div>`;
}

export function createMeasureLab({ state, task, choices, nearbyChoices, report, error, finishRound }) {
  let phase;
  let placed;
  let recorded;
  let prediction;
  const isMass = () => task().kind === 'mass';
  const objects = () => task().objects ?? [];
  const entry = () => objects()[recorded.length];
  const unitSize = () => task().unitSize ?? 1;
  const unit = () => isMass() ? 'blocks' : task().kind === 'jug' ? 'ml' : 'scoops';

  function reset() {
    const { kind, start } = task();
    phase = kind === 'mass' ? 'predict' : kind === 'fraction' ? 'fraction' : 'measure';
    recorded = [];
    placed = start ?? 0;
    prediction = null;
  }

  function prompt() {
    const { kind, compare, full, start } = task();
    if (phase === 'predict') return 'Ada needs to weigh two parcels. Which do you think is heavier? Tap a parcel to guess.';
    if (phase === 'compare') return `Use your records. Which ${isMass() ? 'parcel is' : 'container'} ${compare}?`;
    if (phase === 'fraction') return 'Look at the fill line. How full is the jug?';
    if (kind === 'remaining') return `Start with ${start} scoops in a jug that holds ${full}. Fill it and record how many more scoops it took.`;
    if (isMass()) {
      if (placed === entry()[2]) return 'The pans are level! Count the blocks. Tap the number to save it.';
      if (placed > entry()[2]) return 'The blocks are lower. Tap “Take off a block”.';
      return 'Make the pans level. Tap “Add a block” or drag a block onto the balance.';
    }
    return `Fill the container with equal scoops. Record the amount in ${kind === 'jug' ? 'millilitres' : 'scoops'}.`;
  }

  function objectButtons() {
    return `<div class="choices">${objects().map(([icon, label], i) =>
      `<button class="quiet" id="lab-object-${i}" data-lab-object="${i}"><span aria-hidden="true">${icon} </span>${label}</button>`).join('')}</div>`;
  }

  function board() {
    return isMass() ? '<div class="fm-panel m9-panel">' + content() + '</div>' : content();
  }

  function content() {
    const { kind, full, start } = task();
    const record = recorded.length ? `<dl class="measurement-records">${recorded.map((amount, i) =>
      `<div><dt>${objects()[i][1]}</dt><dd>${amount} ${unit()}</dd></div>`).join('')}</dl>` : '';
    if (phase === 'predict') return parcelScale(['','Parcel',0],0) + objectButtons();
    if (phase === 'fraction') {
      const labels = ['Empty', 'Quarter full', 'Half full', 'Full'];
      return measuringVessel(full, start) + (state.roundDone ? '' : `<div class="choices">${labels.map((label, i) =>
        `<button class="quiet" id="answer-${i}" data-answer="${i}">${label}</button>`).join('')}</div>`);
    }
    if (phase === 'compare' || state.roundDone && kind !== 'remaining') {
      return record + (state.roundDone ? '' : objectButtons());
    }
    const amount = full ?? entry()[2];
    if (isMass()) {
      return record + parcelScale(entry(),placed) + `<div class="frame-actions">
        <button class="quiet" id="lab-remove" data-action="lab-remove" ${placed ? '' : 'disabled'}>Take off a block</button>
        <button class="primary" id="lab-add" data-drag-icon="🟦" data-action="lab-add" ${placed >= amount+2 ? 'disabled' : ''}>🟦 Add a block</button>
      </div>` + (placed === amount ? nearbyChoices(amount) : '');
    }
    const visual = (full === undefined ? `<strong>${entry()[1]}</strong>` : '') + measuringVessel(amount, placed, kind === 'jug' ? unitSize() : 0);
    if (state.roundDone) return visual;
    const limit = amount;
    const loose = 'scoop';
    const expected = (amount - (start ?? 0)) * unitSize();
    const numberChoices = unitSize() === 1 ? nearbyChoices(expected)
      : choices([expected - unitSize(), expected, expected + unitSize()]);
    return record + visual + `<div class="frame-actions">
      <button class="quiet" id="lab-add" data-action="lab-add" ${placed >= limit ? 'disabled' : ''}>Add one ${loose}</button>
      <button class="quiet" id="lab-remove" data-action="lab-remove" ${placed <= (start ?? 0) ? 'disabled' : ''}>Remove one ${loose}</button>
    </div>` + (placed === amount ? `<p class="frame-target">Record in ${unit()}.</p>${numberChoices}` : '');
  }

  function answer(number) {
    const { kind, full, start } = task();
    if (phase === 'fraction') {
      const expected = start === 0 ? 0 : start === full ? 3 : start === full / 2 ? 2 : 1;
      if (number !== expected) return error('Compare the filled spaces with all the equal spaces in the jug.', `answer-${number}`);
      return finishRound(`${start} of ${full} equal spaces are filled. The jug is ${['empty', 'quarter full', 'half full', 'full'][expected]}.`);
    }
    const amount = full ?? entry()[2];
    if (isMass() && placed !== amount) return;
    const expected = (amount - (start ?? 0)) * unitSize();
    if (number !== expected) return error(kind === 'jug' ? 'Read the millilitre mark at the water line.' : isMass() ? 'Count each blue block once. Then tap the number you counted.' : 'Count the equal units you added.', `answer-${number}`);
    if (kind === 'remaining') return finishRound(`You added ${number} more scoops to fill the jug.`);
    recorded.push(number);
    placed = 0;
    if (recorded.length === objects().length) phase = 'compare';
    return report(`Recorded ${number} ${unit()}.`, 'instruction');
  }

  function handle(button) {
    if (state.roundDone) return;
    const { action, labObject } = button.dataset;
    if (isMass() && action === 'lab-add' && (phase !== 'measure' || placed >= entry()[2]+2)) return;
    if (action === 'lab-add' || action === 'lab-remove') {
      placed += action === 'lab-add' ? 1 : -1;
      const total = task().full ?? entry()[2];
      return report('', placed === total ? 'instruction' : button.id);
    }
    if (labObject === undefined) return;
    const index = Number(labObject);
    if (phase === 'predict') {
      prediction = index;
      phase = 'measure';
      return report('Let’s weigh both parcels and check.', 'instruction');
    }
    const greater = task().compare === 'heavier' || task().compare === 'holds most';
    const expected = greater ? Math.max(...recorded) : Math.min(...recorded);
    if (recorded[index] !== expected) return error(isMass() ? (greater ? 'The heavier parcel needs more blocks.' : 'The lighter parcel needs fewer blocks.') : 'Compare the numbers you recorded. Check which is greater and which is smaller.', button.id);
    const name = objects()[index][1];
    if (isMass()) {
      const heavy = objects()[recorded.indexOf(Math.max(...recorded))][1];
      const verdict = prediction === recorded.indexOf(Math.max(...recorded)) ? 'Your guess matched.' : `The balance showed that the ${heavy.toLowerCase()} was heavier.`;
      return finishRound(`${name} needed ${expected} blocks. ${verdict}`);
    }
    return finishRound(`${name} holds ${expected} ${unit()} and ${task().compare}.`);
  }

  function hint() {
    return report(isMass() ? 'The heavier side goes down. A heavier parcel needs more blocks to make the pans level.'
      : 'Use the same scoop size. Count each scoop once, or read the marked millilitre line.', 'hint');
  }

  function drop(source, target) {
    if (target === 'scale' && source.action === 'lab-add') handle({dataset:source, id:'lab-add'});
  }
  return { teachingArt: massScene, drop, reset, prompt, board, answer, handle, hint };
}
