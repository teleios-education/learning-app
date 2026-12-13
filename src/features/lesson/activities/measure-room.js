export function measuredObject([icon, name, size, dimension], unit, placed, ruler) {
  const marks = Array.from({ length: 8 }, (_, i) =>
    `<span class="${i < size ? 'measured-span' : ''} ${i < placed ? 'laid-unit' : ''}">${ruler ? `<small>${i + 1}</small>` : ''}</span>`).join('');
  const height = dimension === 'height';
  return `<div class="room-object">
    <strong><span aria-hidden="true">${icon}</span> ${name} ${height ? 'height' : ''}</strong>
    <div class="room-measure ${height ? 'upright' : ''} ${ruler ? 'room-ruler' : ''}" role="img"
      aria-label="${name}, ${height ? 'measured from the bottom' : 'measured from the left edge'}, spans ${size} equal units. ${placed} units laid.">
      ${ruler ? '<small class="ruler-zero">0</small>' : ''}${marks}
    </div><small>${ruler ? 'Centimetres' : height ? 'Start at the floor' : `Start at the left edge · ${unit}`}</small></div>`;
}

export function createMeasureRoom({ state, task, nearbyChoices, report, error, finishRound }) {
  let recorded;
  let placed;
  let order;
  let phase;
  const object = () => task().objects[recorded.length];
  const sorted = () => task().objects.map((_, i) => i).sort((a, b) => recorded[a] - recorded[b]);
  const button = (action, text) => `<button class="quiet" id="${action}" data-action="${action}">${text}</button>`;

  function reset() {
    recorded = [];
    placed = 0;
    order = [];
    phase = 'measure';
  }

  function prompt() {
    if (phase === 'order') return 'Arrange the objects in order from the smallest measurement to the biggest. Tap an object’s name below to add it to the list.';
    if (phase === 'sign') return 'Look at the two numbers. Tap the sign that goes in the empty box between them.';
    if (phase === 'double') return `Which object is twice as long as the ${task().objects[0][1].toLowerCase()}?`;
    if (phase === 'shortest') return 'Which route is shortest? Choose it for the toy.';
    const { ruler, unit } = task();
    if (ruler) return 'Read the ruler from zero. Record the length in centimetres.';
    return placed < object()[2] ? `Measure in ${unit}. Add one equal unit at a time with no gaps.`
      : `Record the measurement in ${unit}.`;
  }

  function objectChoices(disabled = []) {
    return `<div class="choices">${task().objects.map((entry, i) =>
      `<button class="quiet" id="room-object-${i}" data-room-object="${i}" ${disabled.includes(i) ? 'disabled' : ''}>${entry[1]}</button>`).join('')}</div>`;
  }

  function board() {
    const { objects, unit, ruler } = task();
    const result = recorded.length ? `<dl class="measurement-records">${recorded.map((amount, i) =>
      `<div><dt>${objects[i][1]}${objects[i][3] ? ' height' : ''}</dt><dd>${amount} ${unit}</dd></div>`).join('')}</dl>` : '';
    if (state.roundDone) return result;
    if (phase === 'measure') {
      return result + measuredObject(object(), unit, placed, ruler)
        + (ruler || placed === object()[2] ? nearbyChoices(object()[2]) : button('lay-room-unit', 'Lay one unit'));
    }
    if (phase === 'sign') {
      return result + `<p class="sum-equation">${recorded[0]} □ ${recorded[1]}</p>`
        + '<div class="choices"><button class="number" id="room-less" data-room-sign="less" aria-label="Less than">&lt;</button><button class="number" id="room-equal" data-room-sign="equal" aria-label="Equal to">=</button><button class="number" id="room-more" data-room-sign="more" aria-label="Greater than">&gt;</button></div>';
    }
    const placedList = phase === 'order' && order.length
      ? `<ol class="routine-events">${order.map(i => `<li>${objects[i][1]}</li>`).join('')}</ol>` : '';
    return result + placedList + objectChoices(phase === 'order' ? order : []);
  }

  function answer(number) {
    if (phase !== 'measure') return;
    if (number !== object()[2]) return error('Start at zero and count the equal spaces to the end of the object.', `answer-${number}`);
    recorded.push(number);
    placed = 0;
    if (recorded.length < task().objects.length) return report('You saved that number. Measure the next object.', 'instruction');
    const compare = task().compare;
    if (!compare) return finishRound(`You recorded a length of ${number} ${task().unit}.`);
    phase = compare.startsWith('order') ? 'order' : compare;
    return report('All measurements are recorded.', 'instruction');
  }

  function handle(button) {
    const { action, roomObject, roomSign } = button.dataset;
    if (action === 'lay-room-unit') {
      placed += 1;
      return report('', placed === object()[2] ? 'instruction' : 'lay-room-unit');
    }
    if (roomSign) {
      const expected = recorded[0] === recorded[1] ? 'equal' : recorded[0] < recorded[1] ? 'less' : 'more';
      if (roomSign !== expected) return error('The open end faces the larger measurement.', button.id);
      if (task().compare === 'order-and-double') {
        phase = 'double';
        return report('The sign matches your measurements.', 'instruction');
      }
      return finishRound('You measured, ordered and compared the objects.');
    }
    if (roomObject === undefined) return;
    const index = Number(roomObject);
    if (phase === 'double') {
      if (recorded[index] !== 2 * recorded[0]) return error('Double the first length by adding it to itself.', button.id);
      return finishRound(`${recorded[index]} is twice ${recorded[0]}.`);
    }
    if (phase === 'shortest') {
      if (index !== sorted()[0]) return error('Look for the route with the fewest steps.', button.id);
      return finishRound(`That is the shortest route, with ${recorded[index]} steps.`);
    }
    if (index !== sorted()[order.length]) return error('Choose the smallest measurement still waiting.', button.id);
    order.push(index);
    if (order.length === recorded.length) phase = 'sign';
    return report('', 'instruction');
  }

  const hint = () => report(phase === 'measure' ? 'Line up the starting edges. Use the same-sized units.'
    : 'Use the numbers on your record to compare.', 'hint');
  return { reset, prompt, board, answer, handle, hint };
}
