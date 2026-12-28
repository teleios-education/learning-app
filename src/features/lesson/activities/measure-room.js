import { bearHeight, bookUnits, handSpans, lengthScene, stringRow } from './measure-scenes.js';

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
  let guess;
  const teachingArt = scene => lengthScene(scene, () => measuredObject(['🖍️','Crayon',4], 'cm', 0, true));
  const drop = (source, target) => {
    if (source.action === 'lay-room-unit' && target === 'track') handle({dataset:source});
  };
  const object = () => task().objects[recorded.length];
  const sorted = () => task().objects.map((_, i) => i).sort((a, b) => recorded[a] - recorded[b]);
  const options = labels => '<div class="fm-actions">'+labels.map((v,i)=>`<button class="quiet" id="answer-${i}" data-answer="${i}">${v}</button>`).join('')+'</div>';
  const signs = () => {
    const values = order.map(i=>recorded[i]);
    return phase === 'reverse' ? values.reverse() : values;
  };

  function reset() {
    recorded = [];
    placed = 0;
    order = [];
    guess = null;
    const t=task();
    phase = t.book ? 'predict' : t.spans ? 'guess' : t.gap || t.overlap ? 'repair' : 'measure';
  }

  function prompt() {
    if (phase === 'guess') return 'How many hand spans long is the ' + object()[1].toLowerCase() + '? Tap a number to guess.';
    if (phase === 'predict') return 'These blocks are long. Will you need more or fewer blocks if you use short ones?';
    if (phase === 'explain') return 'Why do more blocks fit along the bottom of the book?';
    if (phase === 'repair') return task().gap ? 'Fix the gap. What should you do with the empty space?' : 'Two blocks overlap. How can you fix them?';
    if (phase === 'order') return 'Arrange the measurements from smallest to biggest. Tap a name below to put it next.';
    if (phase === 'sign' || phase === 'reverse') return 'Read ' + signs().join(', ') + '. Tap the sign that fits in both boxes.';
    if (phase === 'double') return 'Which one is twice as long as the red ribbon?';

    const { ruler, unit } = task();
    if (ruler) return 'How long is the ' + object()[1].toLowerCase() + '? Tap the number of centimetres.';
    if (placed === object()[2]) return 'Count the ' + unit + '. Tap the number to save it.';
    if (task().spans) return 'Measure the ' + object()[1].toLowerCase() + '. Tap “Move my hand” or drag the hand to the edge.';
    if (task().feet) return 'Measure the mat. Tap “Move my foot” or drag the foot to the mat.';
    if (object()[3]) return 'How tall is Bear? Tap “Add a block” or drag a block beside Bear.';
    return 'Measure the ' + object()[1].toLowerCase() + '. Tap “Add a block” or drag a block onto the ribbon.';
  }

  function objectChoices(disabled = []) {
    return `<div class="choices">${task().objects.map((entry, i) =>
      `<button class="quiet" id="room-object-${i}" data-room-object="${i}" ${disabled.includes(i) ? 'disabled' : ''}>${entry[1]}</button>`).join('')}</div>`;
  }

  function board() {
    return '<div class="fm-panel m9-panel">' + content() + '</div>';
  }

  function content() {
    if (phase === 'predict') return bookUnits(task().size,false)+options(['More','Fewer']);
    if (phase === 'explain') return bookUnits(task().size,true)+(state.roundDone?'':options(['The book grew','The blocks are shorter']));
    if (phase === 'repair') {
      const {size,missing,overlap}=task();
      if (state.roundDone) return stringRow(size,size);
      return stringRow(size,size,missing,overlap)+options(overlap?['Slide them side by side','Put one on top']:['Leave it empty','Fill it with a block']);
    }
    const { objects, unit, ruler } = task();
    const result = recorded.length ? `<dl class="measurement-records">${recorded.map((amount, i) =>
      `<div><dt>${objects[i][1]}${objects[i][3] ? ' height' : ''}</dt><dd>${amount} ${unit}</dd></div>`).join('')}</dl>` : '';
    if (state.roundDone) return result + (order.length ? '<strong>' + order.map(i => recorded[i]).join(' &lt; ') + '</strong>' : '');
    if (phase === 'guess') return '<strong>' + object()[1] + '</strong>' + handSpans(object()[2],0) + nearbyChoices(object()[2]);
    if (phase === 'measure') {
      const {feet, spans} = task();
      const visual = spans || feet ? '<strong>'+object()[1]+'</strong>'+handSpans(object()[2],placed,feet)
        : object()[3] ? bearHeight(object()[2], placed) : measuredObject(object(), unit, placed, ruler);
      const icon = feet ? '🦶' : spans ? '🖐️' : '🟦';
      const add = feet ? 'Move my foot' : spans ? 'Move my hand' : 'Add a block';
      return result + '<div data-basket="track" style="width:100%">' + visual + '</div>'
        + (ruler || placed === object()[2] ? nearbyChoices(object()[2])
          : `<button class="primary" data-drag-icon="${icon}" id="lay-room-unit" data-action="lay-room-unit">${icon} ${add}</button>`);
    }
    if (phase === 'sign' || phase === 'reverse') {
      return result + `<p class="sum-equation">${signs().join(' □ ')}</p>`
        + '<div class="choices"><button class="number" id="room-less" data-room-sign="less" aria-label="Less than">&lt;</button><button class="number" id="room-equal" data-room-sign="equal" aria-label="Equal to">=</button><button class="number" id="room-more" data-room-sign="more" aria-label="Greater than">&gt;</button></div>';
    }
    const placedList = phase === 'order' && order.length
      ? `<ol class="routine-events">${order.map(i => `<li>${objects[i][1]}</li>`).join('')}</ol>` : '';
    return result + placedList + objectChoices(phase === 'order' ? order : []);
  }

  function answer(number) {
    if (phase === 'guess') {
      guess = number;
      phase = 'measure';
      return report('You guessed ' + guess + '. Let’s check!', 'instruction');
    }
    if (phase === 'predict') {
      phase='explain';
      return report('Look! '+task().size+' long blocks and '+2*task().size+' short blocks fit the same book.','instruction');
    }
    if (phase === 'explain') return number===1 ? finishRound('More blocks fit because each block is shorter.') : error('The book stayed the same. Look at one block in each row.','answer-0');
    if (phase === 'repair') {
      if(number!==Number(!!task().gap))return error(task().gap?'A block is missing. Cover the empty space.':'Each block should touch the next without covering it.','answer-'+number);
      return finishRound('Now the blocks touch. There are no gaps or overlaps.');
    }
    if (phase !== 'measure' || (!task().ruler && placed !== object()[2])) return;
    if (number !== object()[2]) return error(task().ruler ? 'Start at 0. Read the number at the end of the coloured strip.' : 'Count each ' + (task().feet ? 'foot' : task().spans ? 'hand' : 'block') + ' once.', `answer-${number}`);
    recorded.push(number);
    placed = 0;
    if (recorded.length < task().objects.length) {

      return report('You saved ' + number + ' ' + task().unit + '.', 'instruction');
    }
    const compare = task().compare;
    if (task().spans) return finishRound('You guessed ' + guess + '. The ' + task().objects[0][1].toLowerCase() + ' is ' + number + ' hand spans long.');
    if (!compare) return finishRound(`You recorded a length of ${number} ${task().unit}.`);
    phase = 'order';
    return report('All measurements are recorded.', 'instruction');
  }

  function handle(button) {
    const { action, roomObject, roomSign } = button.dataset;
    if (state.roundDone) return;
    if (action === 'lay-room-unit' && phase === 'measure' && placed < object()[2]) {
      placed += 1;
      return report('', placed === object()[2] ? 'instruction' : 'lay-room-unit');
    }
    if (roomSign) {
      const expected = phase==='sign'?'less':'more';
      if (roomSign !== expected) return error('The wide end faces the bigger number.', button.id);
      const sentence=signs().join(expected==='less'?' &lt; ':' &gt; ');
      phase=phase==='sign'?'reverse':'double';
      return report(sentence,'instruction');
    }
    if (roomObject === undefined) return;
    const index = Number(roomObject);
    if (phase === 'double') {
      if (recorded[index] !== 2 * recorded[0]) return error('Imagine two red ribbons end to end. What is ' + recorded[0] + ' plus ' + recorded[0] + '?', button.id);
      return finishRound(`${recorded[index]} is twice ${recorded[0]}.`);
    }
    if (index !== sorted()[order.length]) return error('Choose the smallest measurement still waiting.', button.id);
    order.push(index);
    if (order.length === recorded.length) phase = 'sign';
    return report(order.length === recorded.length ? 'You put them in order!' : '', 'instruction');
  }

  const hint = () => report(phase === 'guess' ? 'Imagine your open hand on the edge. A guess can be different from the answer.'
    : phase === 'repair' ? 'Make the blocks touch without covering each other.'
    : task().book ? 'Think about how many small blocks fit along one long block.'
    : phase === 'measure' ? 'Start at the edge. Count each space once.'
    : phase === 'double' ? 'Add the red ribbon’s length to itself.'
    : phase === 'sign' || phase === 'reverse' ? 'The wide end faces the bigger number.'
    : 'Use the numbers on your record to compare.', 'hint');
  return { teachingArt, drop, reset, prompt, board, answer, handle, hint };
}
