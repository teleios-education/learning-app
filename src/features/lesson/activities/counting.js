import { picnicBoard, teachingArt } from './picnic.js';
import { toyIntro, toyPark, toyPicture } from './toy-park.js';
import { patternBridge, tenFrame } from './boards.js';
export function createCountingActivities({ state, lesson, task, choices, report, error, finishRound, render, visuals }) {
  const { toys, shapeTiles } = visuals;
  let items = [];
  let selected = -1;
  let counted = [];
  let group = 0;
  let placedCount = 0;
  let towerCount = 0;
  let chestOpened = false;

  function groups() { return [...new Set(task())]; }

  function reset() {
    items = lesson().type === 'sort' ? task().map(type => ({ type, placed: false })) : [];
    selected = -1;
    counted = [];
    group = 0;
    placedCount = task().start ?? 0;
    towerCount = 0;
    chestOpened = lesson().type === 'match' && state.stage === 'check';
  }

  function prompt() {
    if (lesson().type === 'sort') {
      const destination = lesson().depot ? 'house' : 'basket';
      if (items.some(item => !item.placed)) return selected < 0
        ? lesson().depot ? 'Drag each parcel to the house with the same picture.' : 'Drag each toy into the basket with the same picture.'
        : `Now tap the ${destination} for the ${toys[items[selected].type].label}.`;
      return `Touch each ${toys[groups()[group]].label} once. How many are in this ${destination}?`;
    }
    if (lesson().type === 'count') {
      if (task().pack) return `Pack ${task().count} snacks for Teddy. Tap or drag each snack into the basket. Stop at ${task().count}.`;
      if (counted.length === task().count) return 'How many snacks did you pack? Choose the number.';
      return `Count the snacks. Tap or drag each ${toys[task().toy].label} into the basket. Say one number each time.`;
    }
    if (lesson().type === 'zero') return placedCount > task().count
      ? 'Drag each egg from the nest into the basket.' : 'How many eggs are in the nest now?';
    if (lesson().type === 'frame') return `Put ${task().count} ${lesson().piecePlural} in the frame. Tap an empty space to add one.`;
    if (lesson().type === 'teen-bus') return `Put ${task().count} passengers on the bus. Ten are already on board. Tap an empty seat to add one.`;
    if (lesson().type === 'number-path' || lesson().type === 'number-order') {
      if (task().delivery) return 'Arrange the house numbers in order from smallest to biggest. Tap a number below to send the robot to that house.';
      if (!task().path) return 'Arrange the numbers in order from smallest to biggest. Tap a number below to place it on the next stone';
      return lesson().type === 'number-path' ? 'Which number goes on the stone with the question mark?'
        : 'Tap the number that belongs on the stone with the question mark.';
    }
    if (lesson().type === 'compare') return `Which tray has ${task().question} stars? Choose “Equal” if both have the same number.`;
    if (task().clue) return task().clue;
    if (lesson().type === 'count-by') {
      if (task().classify !== undefined) return 'Does every shoe have a partner? Is the number odd or even?';
      return placedCount < task().groups
        ? `${task().from ? `Start at ${task().from}. ` : ''}Tap each group and count in ${task().step}s.`
        : 'How many are there altogether?';
    }
    if (lesson().type === 'place-value') {
      return task().pencilOrder
        ? `The shop needs ${task().count} pencils. Add packs of ten and loose pencils, then check the order.`
        : `Build ${task().count}. Add towers of ten and houses worth one.`;
    }
    if (lesson().type === 'patterns') return 'Which shape belongs in the pattern?';
    return chestOpened
      ? 'Count the treasures. Choose the number that matches.'
      : 'Open the treasure chest to see what’s inside.';
  }

  function spokenPrompt() {
    if (lesson().type === 'count' && (task().pack || counted.length < task().count)) return task().pack ? `Pack exactly ${task().count} snacks for Teddy.`
      : `Tap each ${toys[task().toy].label} to move it to Teddy’s basket. How many did you pack?`;
    if (lesson().type === 'sort' && items.some(item => !item.placed) && selected < 0) {
      return 'Pick a toy. Can you find the basket with the same picture? Drag it over and let go.';
    }
  }

  function counters(type, count, picture = toys[type].icon) {
    return `<div class="tokens" aria-label="Objects to count">${Array.from({ length: count }, (_, i) => {
      const position = counted.indexOf(i);
      return `<button class="token ${position >= 0 ? 'counted' : ''}" data-count="${i}" id="count-${i}" aria-label="${toys[type].label} ${i + 1}${position >= 0 ? ', counted' : ''}" aria-pressed="${position >= 0}" ${state.roundDone ? 'disabled' : ''}><span aria-hidden="true">${picture}</span>${position >= 0 && state.stage === 'guided' ? `<b aria-hidden="true">${position + 1}</b>` : ''}</button>`;
    }).join('')}</div>`;
  }

  function emptyNest() {
    const moving = placedCount > task().count;
    const eggs = Array.from({ length: placedCount }, (_, i) => moving
      ? `<button class="egg" id="egg-${i}" data-action="remove-egg" data-drag-icon="🥚" aria-label="Move egg ${i + 1} to the basket">🥚</button>`
      : '<span aria-hidden="true">🥚</span>').join('');
    const moved = task().start - placedCount;
    const transfer = task().start > task().count;
    const nest = `<div class="nest" role="group" aria-label="Nest with ${placedCount} eggs">${eggs || '<span class="nest-empty">Empty nest</span>'}</div>`;
    if (!transfer) return nest + choices([0, 1, 2, 3]);
    return `<div class="egg-transfer">
      <div class="egg-place">${nest}<strong>Nest</strong></div>
      <div class="egg-place egg-basket" data-basket="egg-storage" role="group" aria-label="Egg basket with ${moved} eggs">
        <span class="basket-art" aria-hidden="true"><span class="basket-handle"></span><span class="basket-opening"></span>
          <span class="packed">${'<span>🥚</span>'.repeat(moved)}</span><span class="basket-weave"></span><span class="basket-rim"></span>
        </span><strong>Egg basket</strong>
      </div>
    </div>${moving ? '<p class="sort-help">Or tap an egg to move it into the basket.</p>' : choices([0, 1, 2, 3])}`;
  }

  function parcelBoard() {
    const { piece, pieceName, piecePlural } = lesson();
    const isTreasure = task().count === 10;
    const destination = isTreasure
      ? (state.roundDone ? '🔓 Treasure gate unlocked!' : '🔒 Treasure gate')
      : (state.roundDone ? '📬 Parcels delivered!' : '🏡 Parcel delivery');
    return `<p class="frame-destination">${destination}</p><p class="frame-target">Make <strong>${task().count}</strong></p>
      ${tenFrame(placedCount, piece, pieceName, !state.roundDone)}
      ${state.stage === 'guided' ? `<p class="frame-tally">${placedCount} ${placedCount === 1 ? pieceName : piecePlural} in the frame</p>` : ''}
      ${state.roundDone ? '' : `<div class="frame-actions">
        <button class="quiet" id="undo-piece" data-action="undo-piece" ${placedCount <= task().start ? 'disabled' : ''}>Undo</button>
        <button class="quiet" id="check-frame" data-action="check-frame">Check my frame</button>
      </div>`}`;
  }

  function teenBus() {
    const total = 10 + placedCount;
    const seats = Array.from({ length: 10 }, (_, i) => {
      if (!state.roundDone && i === placedCount) {
        return '<button class="frame-cell next-slot" id="board-passenger" data-action="board-passenger" aria-label="Board one more passenger">+</button>';
      }
      return `<span class="frame-cell ${i < placedCount ? 'filled' : ''}" aria-hidden="true">${i < placedCount ? '🧒' : ''}</span>`;
    }).join('');
    return `<div class="teen-bus">
      <p class="bus-title"><span aria-hidden="true">🚌</span> Boarding for <strong>${task().count}</strong></p>
      <div class="bus-seating">
        <div class="seat-group">${tenFrame(10, '🧒', 'passenger')}<strong>One full ten</strong></div>
        <div class="seat-group"><div class="ten-frame" role="group" aria-label="Seats for extra passengers">${seats}</div><strong>Extra ones</strong></div>
      </div>
      ${state.stage === 'guided' || state.roundDone ? `<p class="bus-tally">10 + ${placedCount} = <strong>${total}</strong></p>` : ''}
    </div>
    ${state.roundDone ? '' : `<div class="frame-actions">
      <button class="quiet" id="undo-passenger" data-action="undo-passenger" ${placedCount === 0 ? 'disabled' : ''}>Undo</button>
      <button class="quiet" id="check-bus" data-action="check-bus">Check the bus</button>
    </div>`}`;
  }

  function numberPath() {
    const { path, options, count, delivery } = task();
    const ordering = !path;
    const numbers = ordering ? [...options].sort((a, b) => a - b) : null;
    const stones = ordering ? numbers.map((n, i) => i < placedCount ? n : null) : path;
    const lastFilled = ordering ? placedCount - 1 : stones.indexOf(null);
    const trail = stones.map((n, i) => {
      const number = n ?? (state.roundDone && !ordering ? count : null);
      const stepping = (state.roundDone || delivery) && lastFilled === i;
      const traveller = delivery ? '🤖' : { 'number-path': '🐸', 'number-neighbour': '🏡', patterns: '✨' }[lesson().type] ?? '🐇';
      return `<li class="path-stone ${number === null ? 'missing-stone' : ''} ${stepping ? 'landed' : ''}">
        ${stepping ? `<span class="path-friend" aria-hidden="true">${traveller}</span>` : ''}
        ${number === null ? '<span aria-label="Missing number">?</span>'
          : delivery ? `<span><span aria-hidden="true">🏠</span> ${number}</span>` : number}
      </li>`;
    }).join('');
    const remaining = ordering ? options.filter(n => !numbers.slice(0, placedCount).includes(n)) : options;
    return `<div class="number-path${delivery ? ' delivery-number-path' : ''}">${delivery ? '<p class="frame-target">📦 Delivery route</p>' : ''}
      <ol class="path-stones" aria-label="${delivery ? 'Houses on the delivery route' : 'Number path'}">${trail}</ol></div>
      ${state.roundDone ? '' : choices(remaining)}`;
  }

  function countByGroups() {
    const { step, groups, from = 0, classify } = task();
    if (classify !== undefined) return shoePairs(classify);
    const groupName = { 2: 'pair of shoes', 5: 'hand of five', 10: 'fuel pack of ten' }[step];
    const pieces = step === 10
      ? `<span class="fuel-dots" aria-hidden="true">${'<i></i>'.repeat(10)}</span>`
      : `<span class="group-icon" aria-hidden="true">${step === 2 ? '👟👟' : '🖐️'}</span>`;
    const cards = Array.from({ length: groups }, (_, i) => {
      const countedGroup = i < placedCount;
      const next = i === placedCount;
      const tally = from + (i + 1) * step;
      const label = countedGroup ? (state.stage === 'guided' || state.roundDone ? tally : '✓') : '·';
      return `<button class="group-card ${countedGroup ? 'group-counted' : ''}" id="group-${i}" data-action="count-group"
        aria-label="${groupName} ${i + 1}${countedGroup ? ', counted' : ''}" ${next ? '' : 'disabled'}>
        ${pieces}<span class="group-tally">${label}</span></button>`;
    }).join('');
    const total = from + step * groups;
    const alternatives = total === 100 ? [80, 90, total] : [total - step, total, total + step];
    const offset = (state.round + (state.alternate ? 1 : 0)) % alternatives.length;
    return (from ? `<p class="frame-target">Already counted <strong>${from}</strong></p>` : '')
      + `<div class="count-groups" role="group" aria-label="Groups to count">${cards}</div>`
      + (placedCount === groups && !state.roundDone ? choices([...alternatives.slice(offset), ...alternatives.slice(0, offset)]) : '');
  }

  function shoePairs(count) {
    const paired = Math.floor(count / 2);
    const leftOver = count % 2;
    return `<p class="frame-target"><strong>${count}</strong> shoes</p>
      <div class="count-groups" role="group" aria-label="Shoe groups">
        ${'<span class="group-card" role="img" aria-label="A pair of shoes">👟👟</span>'.repeat(paired)}
        ${leftOver ? '<span class="group-card" role="img" aria-label="One shoe left over">👟</span>' : ''}
      </div>${state.roundDone ? '' : '<div class="choices"><button class="quiet" id="pair-odd" data-parity="odd">Odd</button><button class="quiet" id="pair-even" data-parity="even">Even</button></div>'}`;
  }

  function cityBoard() {
    const { pencilOrder, count } = task();
    const total = towerCount * 10 + placedCount;
    const bundle = pencilOrder ? 'pack' : 'tower';
    const single = pencilOrder ? 'loose pencil' : 'house';
    const orderLabel = pencilOrder ? 'Pencil order:' : 'Build';
    return `<p class="frame-target">${orderLabel} <strong>${count}</strong>${pencilOrder ? ' pencils' : ''}</p>
      <div class="number-city">
        <div class="city-zone"><strong>${pencilOrder ? 'Packs of ten pencils' : 'Towers of ten'}</strong>
          <div class="city-buildings" role="img" aria-label="${towerCount} ${pencilOrder ? 'packs of ten pencils' : 'towers of ten'}">${`<span class="${pencilOrder ? 'pencil-pack' : 'tower'}" aria-hidden="true"></span>`.repeat(towerCount)}</div>
          ${state.roundDone ? '' : `<button class="quiet" id="add-tower" data-action="add-tower" ${towerCount >= 10 ? 'disabled' : ''}>Add a ${bundle}</button>
          <button class="quiet" id="undo-tower" data-action="undo-tower" ${towerCount === 0 ? 'disabled' : ''}>Remove a ${bundle}</button>`}</div>
        <div class="city-zone"><strong>${pencilOrder ? 'Loose pencils' : 'Houses of one'}</strong>
          <div class="city-buildings" role="img" aria-label="${placedCount} ${pencilOrder ? 'loose pencils' : 'houses'}">${`<span aria-hidden="true">${pencilOrder ? '✏️' : '🏠'}</span>`.repeat(placedCount)}</div>
          ${state.roundDone ? '' : `<button class="quiet" id="add-house" data-action="add-house" ${placedCount >= 9 ? 'disabled' : ''}>Add a ${single}</button>
          <button class="quiet" id="undo-house" data-action="undo-house" ${placedCount === 0 ? 'disabled' : ''}>Remove a ${single}</button>`}</div>
      </div>
      ${state.stage === 'guided' || state.roundDone ? `<div>${towerCount} tens and ${placedCount} ones make <strong>${total}</strong></div>` : ''}
      ${state.roundDone ? '' : `<div class="frame-actions"><button class="quiet" id="check-city" data-action="check-city">${pencilOrder ? 'Check the order' : 'Check my city'}</button></div>`}`;
  }

  function compareTrays() {
    const { top, bottom } = task();
    const tray = (name, count) => `<div class="star-tray ${name.toLowerCase()}-tray">
      <strong>${name} tray</strong>${state.stage === 'guided' || state.roundDone ? ` <span>· ${count} stars</span>` : ''}
      <div class="tray-grid" role="img" aria-label="${count} stars">
        ${Array.from({ length: 20 }, (_, i) => `<span class="${i < count ? 'star-filled' : ''}" aria-hidden="true">${i < count ? '⭐' : ''}</span>`).join('')}
      </div></div>`;
    return tray('Top', top) + tray('Bottom', bottom)
      + (state.roundDone ? '' : `<div class="frame-actions" aria-label="Choose a tray or equal">
        <button class="quiet" id="compare-top" data-compare="top">Top tray</button>
        <button class="quiet" id="compare-bottom" data-compare="bottom">Bottom tray</button>
        <button class="quiet" id="compare-equal" data-compare="equal">Equal</button>
      </div>`);
  }

  function treasureChest() {
    return '<span class="chest-art" aria-hidden="true"><span class="chest-lid"></span><span class="chest-inside"></span><span class="chest-body"></span><span class="chest-lock"></span></span>';
  }

  function matchExample(type) {
    const n = type === 'star' ? 2 : 3;
    const pictures = Array.from({ length: n }, (_, i) =>
      `<span style="--item:${i}">${toys[type].icon}<b>${i + 1}</b></span>`).join('');
    return `<div class="treasure-bay" aria-hidden="true">
      <div class="example-treasure">${pictures}</div>
      <div class="open-chest">${treasureChest()}</div>
    </div><div class="match-cards" aria-hidden="true">${[1, 2, 3, 4, 5].map(value =>
      `<span class="${value === n ? 'matched' : ''}">${value}</span>`).join('')}</div>`;
  }

  function treasureBoard(reveal) {
    if (!chestOpened) {
      return `<div class="treasure-bay"><button class="chest-button" id="open-chest" data-action="open-chest">${treasureChest()}<span class="chest-label">Open the chest</span></button></div>`;
    }
    return `<div class="treasure-bay treasure-reveal ${reveal ? 'just-opened' : ''}">
      ${counters(task().toy, task().count)}
      <div class="open-chest">${treasureChest()}</div>
    </div>${state.roundDone
      ? `<strong class="treasure-total">${task().count} ${task().count === 1 ? toys[task().toy].label : toys[task().toy].plural}</strong>`
      : choices()}`;
  }

  function sortBoard() {
    if (!items.some(item => !item.placed)) {
      const type = groups()[group];
      const count = items.filter(item => item.type === type).length;
      return lesson().depot ? `<div class="depot-count">${counters(type, count)}</div>${choices([6, 7, 8, 9])}`
        : `<div class="count-toys">${toyPark()}
          <div class="count-basket">
            <span class="basket-handle" aria-hidden="true"></span>
            ${counters(type, count, toyPicture(type))}
            <span class="basket-weave" aria-hidden="true"></span>
            <span class="basket-rim" aria-hidden="true"></span>
          </div></div>${choices()}`;
    }
    if (lesson().depot) return depotBoard();
    return `<div class="sort-board toy-sort">${toyPark()}<div class="tokens toy-tray" aria-label="Toys to sort">${items.map((item, i) => item.placed ? '' :
      `<button class="token sort-toy ${selected === i ? 'selected' : ''}" id="toy-${i}" data-toy="${i}" data-drag-icon="${toys[item.type].icon}" aria-label="Pick ${toys[item.type].label} ${i + 1}" aria-pressed="${selected === i}">${toyPicture(item.type)}</button>`
    ).join('')}</div><div class="baskets">${groups().map(type => {
      const packed = items.filter(item => item.type === type && item.placed);
      return `<button id="basket-${type}" class="basket" data-basket="${type}" aria-label="${toys[type].plural} basket, ${packed.length} inside">
        <span class="basket-art" aria-hidden="true"><span class="basket-handle"></span><span class="basket-opening"></span><span class="packed">${packed.map(() => `<span>${toyPicture(type)}</span>`).join('')}</span><span class="basket-weave"></span><span class="basket-rim"></span><span class="basket-tag">${toyPicture(type)}</span></span>
        <span class="basket-title">${toys[type].plural}</span></button>`;
    }).join('')}</div>${selected < 0 ? '<p class="sort-help">You can also tap a toy, then tap its basket.</p>' : ''}</div>`;
  }

  function depotBoard() {
    return `<div class="sort-board depot"><div class="tokens toy-tray" aria-label="Parcels to sort">${items.map((item, i) => {
      if (item.placed) return '';
      const { icon, label } = toys[item.type];
      return `<button class="token sort-toy ${selected === i ? 'selected' : ''}" id="toy-${i}" data-toy="${i}"
        data-drag-icon="${icon}" aria-label="Pick ${label} parcel ${i + 1}" aria-pressed="${selected === i}">${icon}</button>`;
    }).join('')}</div><div class="baskets">${groups().map(type => {
      const { icon, label } = toys[type];
      const packed = items.filter(item => item.type === type && item.placed).length;
      return `<button class="basket depot-house" id="basket-${type}" data-basket="${type}" aria-label="${label} house">
        <strong aria-hidden="true">🏠 ${icon}</strong><span>${label} house</span>
        <span class="depot-parcels" aria-hidden="true">${`<span>${icon}</span>`.repeat(packed)}</span></button>`;
    }).join('')}</div><p class="sort-help">Or tap a parcel, then tap its house.</p></div>`;
  }

  function moveToy(type) {
    const item = lesson().depot ? 'parcel' : 'toy';
    if (selected < 0) return report(`Drag a ${item} here, or tap a ${item} first.`, `basket-${type}`);
    if (items[selected].type !== type) {
      const match = toys[items[selected].type].label;
      return error(lesson().depot ? 'Look for the house with the same picture.'
        : `Find the basket with a ${match} on it. Tap that basket.`, `basket-${type}`);
    }
    const label = toys[type].label;
    items[selected].placed = true;
    selected = -1;
    const next = items.findIndex(item => !item.placed);
    const destination = lesson().depot ? 'house' : 'basket';
    report(next < 0 ? 'All sorted! Now count each group.' : `The ${label} is in its ${destination}!`, next < 0 ? 'instruction' : `toy-${next}`);
  }

  function moveEgg() {
    if (lesson().type !== 'zero' || placedCount <= task().count) return;
    placedCount -= 1;
    const moved = task().start - placedCount;
    const basketTotal = moved === 1 ? '1 egg in the basket.' : `${moved} eggs in the basket.`;
    report(placedCount === 0 ? `${basketTotal} The nest is empty!` : basketTotal,
      placedCount === 0 ? 'instruction' : 'egg-0');
  }

  function countItem(i) {
    if (counted.includes(i)) return report('You already touched that one. Try another object.', `count-${i}`);
    counted.push(i);
    const next = lesson().type === 'count' && !state.roundDone
      ? Array.from({ length: task().pack ?? task().count }, (_, index) => index).find(index => !counted.includes(index)) : i;
    report(state.stage === 'guided' ? `Count along: ${counted.length}.` : '',
      next === undefined ? task().pack ? 'check-picnic' : 'instruction' : `count-${next}`);
  }

  function answer(n) {
    const type = lesson().type;
    if (type === 'match') {
      if (!chestOpened) return;
      if (n !== task().count) {
        counted = [];
        return error('Let’s count again. Tap each treasure once. Choose the last number you say.', `answer-${n}`);
      }
      return finishRound(`Yes! You found ${n} ${n === 1 ? toys[task().toy].label : toys[task().toy].plural}.`);
    }
    if (task().path) {
      const reminder = type === 'patterns' ? 'Look at the gap between each pair of numbers. How big is each jump?'
        : 'Try counting along the stones, one step at a time.';
      if (n !== task().count) return error(reminder, `answer-${n}`);
      return finishRound(`Yes! ${n} belongs on that stone.`);
    }
    if (type === 'count-by') {
      const { groups, step, from = 0 } = task();
      if (placedCount !== groups) return;
      if (n !== from + groups * step) return error(`Try again. Start at ${from} and count in ${step}s, once for each group.`, `answer-${n}`);
      return finishRound(`Yes! Start at ${from}, then count ${groups} groups of ${step} to reach ${n}.`);
    }
    if (type === 'number-order' || type === 'number-path') {
      const numbers = [...task().options].sort((a, b) => a - b);
      if (n !== numbers[placedCount]) return error(task().delivery
        ? 'Look at the house numbers below. Tap the smallest one.'
        : 'Look at the number buttons below the stones. Tap the smallest one.', `answer-${n}`);
      placedCount += 1;
      if (placedCount === numbers.length) {
        return finishRound(task().delivery ? 'All parcels delivered! You visited the houses from smallest to biggest.' : 'All the stones are in order!');
      }
      const message = task().delivery ? `Parcel delivered to house ${n}. Tap the smallest house number still showing below.`
        : `${n} is on the path. Tap the smallest number still showing below.`;
      return report(message, `answer-${task().options.find(option => !numbers.slice(0, placedCount).includes(option))}`);
    }
    if (type === 'zero') {
      if (n !== placedCount) return error('Look inside the nest. Count only the eggs that are still there.', `answer-${n}`);
      return finishRound(n === 0 ? 'Zero eggs. The nest is empty!' : `Yes! The nest has ${n} ${n === 1 ? 'egg' : 'eggs'}.`);
    }
    const sorting = type === 'sort';
    const expected = sorting ? items.filter(item => item.type === groups()[group]).length : task().count;
    if (counted.length !== expected) {
      return report('Touch every object once before choosing a number.', 'count-0');
    }
    if (n !== expected) return error('Try counting again. The last number you say tells how many.', `answer-${n}`);
    if (sorting && group + 1 < groups().length) {
      group += 1;
      counted = [];
      return report('You counted that group! Now count the next one.', 'instruction');
    }
    finishRound('You got it!');
  }

  function compareAnswer(choice) {
    if (state.roundDone) return;
    const { top, bottom, question } = task();
    const expected = top === bottom ? 'equal'
      : (question === 'more' ? top > bottom : top < bottom) ? 'top' : 'bottom';
    if (choice !== expected) return error('Match the stars in the same spots, then look for extras.', `compare-${choice}`);
    return finishRound(expected === 'equal' ? 'Both trays have the same number. They are equal!'
      : `Yes! ${expected === 'top' ? 'The top' : 'The bottom'} tray has ${question} stars.`);
  }

  function board(reveal) {
    const type = lesson().type;
    if (type === 'sort') return sortBoard();
    if (type === 'count') return picnicBoard(task(), counted, state.roundDone, choices, toys[task().toy].label);
    if (type === 'match') return treasureBoard(reveal);
    if (type === 'zero') return emptyNest();
    if (type === 'frame') return parcelBoard();
    if (type === 'teen-bus') return teenBus();
    if (task().path || type === 'number-order' || type === 'number-path') return numberPath();
    if (type === 'count-by') return countByGroups();
    if (type === 'place-value') return cityBoard();
    if (type === 'patterns') return patternBridge(task(), state.roundDone, shapeTiles);
    if (type === 'compare') return compareTrays();
    return counters(task().toy, task().count) + choices();
  }

  function unpackSnack(i) {
    counted = counted.filter(index => index !== i);
    return report('', `count-${i}`);
  }

  function drop(source, basket) {
    if (state.roundDone) return;
    if (lesson().type === 'count') {
      if (source.count !== undefined && basket === 'picnic') return countItem(Number(source.count));
      if (source.unpack !== undefined && basket === 'blanket') return unpackSnack(Number(source.unpack));
      return;
    }
    if (source.action === 'remove-egg') {
      if (basket === 'egg-storage') moveEgg();
      return;
    }
    selected = Number(source.toy);
    moveToy(basket);
  }

  function handle(button) {
    const { action, toy, basket, count, compare, unpack, parity } = button.dataset;
    if (parity !== undefined) {
      const total = task().classify;
      const leftOver = total % 2;
      if (parity !== (leftOver ? 'odd' : 'even')) return error('Look for a shoe without a partner. One shoe left over means odd.', button.id);
      return finishRound(`${total} is ${parity}. ${leftOver ? 'One shoe is left over.' : 'Every shoe has a partner.'}`);
    }
    if (unpack !== undefined) return unpackSnack(Number(unpack));
    if (action === 'undo-snack' && counted.length) return unpackSnack(counted.at(-1));
    if (action === 'check-picnic') {
      if (counted.length !== task().count) return error(counted.length < task().count
        ? 'Teddy needs more snacks. Say one number for each snack you pack.'
        : 'There are too many. Tap a snack in the basket to put it back.', 'check-picnic');
      return finishRound(`You packed exactly ${counted.length} snacks!`);
    }
    if (toy !== undefined) {
      selected = Number(toy);
      return report('', `toy-${toy}`);
    }
    if (basket !== undefined) return moveToy(basket);
    if (count !== undefined) return countItem(Number(count));
    if (compare !== undefined) return compareAnswer(compare);
    if (action === 'open-chest' && !chestOpened) {
      chestOpened = true;
      return render('instruction', true);
    }
    if (action === 'remove-egg') return moveEgg();
    if (action === 'count-group') {
      placedCount += 1;
      return report(state.stage === 'guided' ? `${(task().from ?? 0) + placedCount * task().step} so far.` : '',
        placedCount === task().groups ? 'instruction' : `group-${placedCount}`);
    }
    if (action === 'add-tower' || action === 'undo-tower') {
      towerCount += action === 'add-tower' ? 1 : -1;
      return report('', towerCount >= 10 ? 'check-city' : 'add-tower');
    }
    if (action === 'add-house' || action === 'undo-house') {
      placedCount += action === 'add-house' ? 1 : -1;
      return report('', placedCount >= 9 ? 'check-city' : 'add-house');
    }
    if (action === 'check-city') {
      const total = towerCount * 10 + placedCount;
      if (task().pencilOrder) {
        if (total !== task().count) return error(`You packed ${total} pencils. Count ten for each pack and one for each loose pencil.`, 'check-city');
        return finishRound(`Order filled! ${towerCount} packs of ten and ${placedCount} loose pencils make ${total}.`);
      }
      if (total !== task().count) return error(`Your city shows ${total}. Count each tower as ten and each house as one.`, 'check-city');
      return finishRound(total === 100 ? 'Ten towers of ten make one hundred!' : `Yes! ${towerCount} tens and ${placedCount} ones make ${total}.`);
    }
    if (action === 'board-passenger') {
      placedCount += 1;
      return report('', placedCount < 10 ? 'board-passenger' : 'check-bus');
    }
    if (action === 'undo-passenger') {
      placedCount -= 1;
      return report('', 'board-passenger');
    }
    if (action === 'check-bus') {
      const total = 10 + placedCount;
      if (total < task().count) return error('The bus needs more passengers. Count on from ten.', 'board-passenger');
      if (total > task().count) return error('Too many passengers. Tap Undo and count again.', 'undo-passenger');
      return finishRound(`Ten and ${placedCount} more make ${total}!`);
    }
    if (action === 'add-piece' && placedCount < 10) {
      placedCount += 1;
      return report('', placedCount < 10 ? 'add-piece' : 'check-frame');
    }
    if (action === 'undo-piece' && placedCount > task().start) {
      placedCount -= 1;
      return report('', 'add-piece');
    }
    if (action === 'check-frame') {
      if (placedCount < task().count) return error('The frame needs more. Count what’s there and add one at a time.', 'add-piece');
      if (placedCount > task().count) return error('There are too many. Tap Undo and count again.', 'undo-piece');
      return finishRound(placedCount === 10 ? 'Ten! Every space is filled.' : `Yes! You made ${placedCount}.`);
    }
  }

  function hint() {
    if (lesson().type === 'match') {
      counted = [];
      return report('Tap each treasure once. Say a number for each tap. The last number tells you how many.', 'count-0');
    }
    if (lesson().type === 'count') return report(task().pack
      ? `Count the snacks in the basket. Stop at ${task().count}. Tap a snack in the basket to put it back.`
      : 'Count each snack once. The last number you say tells you how many.', 'hint');
    if (lesson().type === 'number-neighbour') return error('One more is one step right. One less is one step left.', 'hint');
    if (lesson().type === 'number-hops') return error('Look at the first two stones. Are the numbers going up or down?', 'hint');
    if (lesson().type === 'count-by') {
      const { classify, from = 0, step } = task();
      return report(classify !== undefined ? 'Say “even” if every shoe has a partner. Say “odd” if one shoe is left over.'
        : `Start at ${from}. Say one number per group. The first jump lands on ${from + step}.`, 'hint');
    }
    if (lesson().type === 'place-value') return error(task().pencilOrder
      ? 'Count in tens for the packs. Then count on one for each loose pencil.'
      : 'Add a tower for every group of ten. Use houses for the ones left over.', 'hint');
    if (lesson().type === 'patterns') return error(task().path ? 'Compare two neighbouring numbers to find the size of one jump.'
      : 'Say the shapes from left to right. Listen for the part that repeats.', 'hint');
    if (lesson().type === 'teen-bus') return error('The first group already has ten. Say eleven when the next passenger gets on.', 'hint');
    if (lesson().type === 'number-path' || lesson().type === 'number-order') {
      return report(task().path ? 'Say the numbers in order. Pause at the stone with the question mark.'
        : 'Look at the numbers below the stones. Which one would you say first when counting?', 'hint');
    }
    if (lesson().type === 'compare') return error(`The top has ${task().top} stars and the bottom has ${task().bottom}. Which has ${task().question}, or do they match?`, 'hint');
    if (lesson().type === 'zero') return error('An empty nest has no eggs. We show that with zero.', 'hint');
    if (lesson().type === 'frame') return error('The top row has five spaces. Count on as you fill the second row.', 'hint');
    const sorting = lesson().type === 'sort' && items.some(item => !item.placed);
    if (lesson().depot) return error(sorting ? 'Match the parcel picture to the house picture.'
      : 'Count the first row of five, then count on with the next row.', 'hint');
    return error(sorting ? 'Bears go in the bear basket. Cars go in the car basket.'
      : 'Start at one side. Touch each object once and say one number for each touch.', 'hint');
  }

  return {
    teachingArt: scene => lesson().type === 'match' ? matchExample(scene) : teachingArt(scene),
    reset, prompt, spokenPrompt, board, answer, handle, hint, drop,
    introArt: () => {
      if (lesson().type === 'match') return treasureChest();
      if (lesson().type === 'sort' && !lesson().depot) return toyIntro();
    },
    canHint: () => lesson().type !== 'match' || chestOpened,
  };
}
