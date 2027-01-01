import { lineExample, lineCards, lineGuide, walkBoard } from './number-line.js';
import { treasureChest, matchExample, animateShells } from './shell-card.js';
import { sortingExample } from './first-steps.js';
import { toyIntro, toyPark, toyPicture } from './toy-park.js';
export function createCountingActivities({ activity, state, lesson, task, choices, report, error, finishRound, render, visuals }) {
  const { toys } = visuals;
  let items = [];
  let selected = -1;
  let counted = [];
  let group = 0;
  let placedCount = 0;
  let recounting = false;
  let chestOpened = false;

  function groups() { return [...new Set(task())]; }

  function reset() {
    items = lesson().type === 'sort' ? task().map((type, i) => ({ type, placed: lesson().depot && i < 10 })) : [];
    selected = -1;
    counted = [];
    group = 0;
    placedCount = task().walk ? 0 : (task().start ?? 0);
    recounting = false;
    chestOpened = lesson().type === 'match' && (state.stage === 'check' || task().scatter);
  }

  function prompt() {
    if (lesson().type === 'sort') {
      if (lesson().depot) return lesson().speech[items.every(item => item.placed) ? 'houseCount' : selected < 0 ? 'sort' : 'selected'];
      const destination = 'basket';
      if (items.some(item => !item.placed)) return selected < 0
        ? 'Drag each toy into the basket with the same picture.'
        : `Now tap the ${destination} for the ${toys[items[selected].type].label}.`;
      if (counted.length === items.filter(item=>item.type===groups()[group]).length) {
        return 'How many toys did you count? Choose the number.';
      }
      return `Touch each ${toys[groups()[group]].label} once. How many are in this ${destination}?`;
    }
    if (lesson().type === 'number-order') {
      if (task().walk) return 'Count backwards by one.';
      if (task().path?.[0] > task().count) return 'The numbers are getting smaller. Fill the missing stone.';
      if (task().delivery) return 'Arrange the house numbers in order from smallest to biggest. Tap a number below to send the robot to that house.';
      if (!task().path) return 'Arrange the numbers in order from smallest to biggest. Tap a number below to place it on the next stone';
      return 'Tap the number that belongs on the stone with the question mark.';
    }
    if (lesson().type === 'compare') return `Which tray has ${task().question} stars? Choose “Equal” if both have the same number.`;
    if (recounting) {
      const { toy, count } = task();
      const { label, plural } = toys[toy];
      if (counted.length < count) return count === 1 ? `Tap the ${label} to count it.` : `Let’s count together. Tap each ${label} once.`;
      return `You counted ${count} ${count === 1 ? label : plural}. Which card shows ${count}?`;
    }
    if (task().clue) return task().clue;
    if (task().instruction) return task().instruction;
    return chestOpened
      ? 'Count the treasures. Choose the number that matches.'
      : 'Open the treasure chest to see what’s inside.';
  }

  function spokenPrompt() {
    if (lesson().type === 'sort' && items.some(item => !item.placed) && selected < 0) {
      return 'Pick a toy. Can you find the basket with the same picture? Drag it over and let go.';
    }
  }

  function counters(type, count, picture = toys[type].icon) {
    return `<div class="tokens" aria-label="Objects to count">${Array.from({ length: count }, (_, i) => {
      const position = counted.indexOf(i);
      return `<button class="token ${position >= 0 ? 'counted' : ''}" data-count="${i}" id="count-${i}" aria-label="${toys[type].label} ${i + 1}${position >= 0 ? ', counted' : ''}" aria-pressed="${position >= 0}" ${state.roundDone ? 'disabled' : ''}><span aria-hidden="true">${picture}</span>${position >= 0 && (state.stage === 'guided' || recounting) ? `<b aria-hidden="true">${position + 1}</b>` : ''}</button>`;
    }).join('')}</div>`;
  }

  function numberPath() {
    const adventure = lesson().type === 'number-order';
    const guide = adventure ? lineGuide(state.stage === 'guided' && !state.roundDone) : '';
    if (task().walk) return walkBoard(task(),placedCount,state.roundDone) + guide;
    const { path, options, count, delivery } = task();
    const ordering = !path;
    const numbers = ordering ? [...options].sort((a, b) => a - b) : null;
    const stones = ordering ? numbers.map((n, i) => i < placedCount ? n : null) : path;
    const lastFilled = ordering ? placedCount - 1 : stones.indexOf(null);
    const trail = stones.map((n, i) => {
      const number = n ?? (state.roundDone && !ordering ? count : null);
      const stepping = (state.roundDone || delivery) && lastFilled === i;
      const traveller = delivery ? '🤖' : '🐇';
      const target = adventure && !state.roundDone && i === (ordering ? placedCount : lastFilled);
      return `<li ${target ? 'data-basket="next-stone"' : ''} class="path-stone ${number === null ? 'missing-stone' : ''} ${stepping ? 'landed' : ''}">
        ${stepping ? `<span class="path-friend" aria-hidden="true">${traveller}</span>` : ''}
        ${number === null ? '<span aria-label="Missing number">?</span>'
          : delivery ? `<span><span aria-hidden="true">🏠</span> ${number}</span>` : number}
      </li>`;
    }).join('');
    const remaining = ordering ? options.filter(n => !numbers.slice(0, placedCount).includes(n)) : options;
    return `<div class="number-path${delivery ? ' delivery-number-path' : ''}">${delivery ? '<p class="frame-target">📦 Delivery route</p>' : ''}
      <ol class="path-stones" aria-label="${delivery ? 'Houses on the delivery route' : 'Number path'}">${trail}</ol></div>
      ${state.roundDone ? '' : adventure ? lineCards(remaining) : choices(remaining)}${guide}`;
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

  function treasureBoard(reveal) {
    if (!chestOpened) {
      return `<div class="treasure-bay"><button class="chest-button" id="open-chest" data-action="open-chest">${treasureChest()}<span class="chest-label">Open the chest</span></button></div>`;
    }
    return `<div class="treasure-bay treasure-reveal ${task().scatter ? 'scatter-dots' : ''} ${reveal ? 'just-opened' : ''}">
      ${counters(task().toy, task().count)}
      <div class="open-chest">${treasureChest()}</div>
    </div>${state.roundDone
      ? `<strong class="treasure-total">${task().count} ${task().count === 1 ? toys[task().toy].label : toys[task().toy].plural}</strong>`
      : recounting && counted.length < task().count ? '' : choices(task().options)}`;
  }

  function sortBoard() {
    if (!items.some(item => !item.placed)) {
      const type = groups()[group];
      const count = items.filter(item => item.type === type).length;
      return lesson().depot ? `<div class="depot-count"><strong>🏠 ${toys[type].label} house</strong>${state.stage==='guided' || recounting ? '<div>Start at 5. Count on below.</div>' : ''}${counters(type, count)}</div>${choices([6, 7, 8, 9])}`
        : `<div class="count-toys">${toyPark()}
          <div class="count-basket">
            <span class="basket-handle" aria-hidden="true"></span>
            ${counters(type, count, toyPicture(type))}
            <span class="basket-weave" aria-hidden="true"></span>
            <span class="basket-rim" aria-hidden="true"></span>
          </div></div>${counted.length===count ? choices([1,2,3]) : ''}`;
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
      return `<button class="token sort-toy ${i % 3 ? '' : 'small-parcel'} ${selected === i ? 'selected' : ''}" id="toy-${i}" data-toy="${i}"
        data-drag-icon="${icon}" aria-label="Pick ${label} parcel ${i + 1}" aria-pressed="${selected === i}">${icon}</button>`;
    }).join('')}</div><div class="baskets">${groups().map(type => {
      const { icon, label } = toys[type];
      const packed = items.filter(item => item.type === type && item.placed).length;
      return `<button class="basket depot-house" id="basket-${type}" data-basket="${type}" aria-label="${label} house">
        <strong aria-hidden="true">🏠 ${icon}</strong><span>${label} house</span>
        <span class="depot-parcels" aria-hidden="true">${`<span>${icon}</span>`.repeat(packed)}</span></button>`;
    }).join('')}</div><p class="sort-help">Each house starts with 5 parcels.</p></div>`;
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
    if (next<0 && lesson().depot && state.stage==='guided') counted=[0,1,2,3,4];
    report(next < 0 ? (lesson().depot ? 'All sorted! Now count each group.' : '') : `The ${label} is in its ${destination}!`, next < 0 ? 'instruction' : `toy-${next}`);
  }

  function countItem(i) {
    if (lesson().depot && (state.stage==='guided' || recounting)) {
      if (i<5) return report('That row already has 5. Tap the pictures below it.', 'instruction');
      if (counted.includes(i)) return report('You counted that one already.', 'instruction');
      counted.push(i);
      return report('5 and ' + (counted.length-5) + ' make ' + counted.length + '.', 'instruction');
    }
    if (lesson().type==='sort' && !lesson().depot) {
      if (counted.includes(i)) return report('You counted this toy already.', 'count-'+i);
      counted.push(i);
      const total = items.filter(item=>item.type===groups()[group]).length;
      const next = Array.from({length:total},(_,j)=>j).find(j=>!counted.includes(j));
      return report(next===undefined ? 'The last number tells you how many.' : '', next===undefined ? 'instruction' : 'count-'+next);
    }
    if (recounting) {
      if (counted.includes(i)) return report('You counted this one already.', 'count-'+i);
      counted.push(i);
      const next = Array.from({length:task().count},(_,j)=>j).find(j=>!counted.includes(j));
      return report('', next===undefined ? 'instruction' : 'count-'+next);
    }
    if (counted.includes(i)) return report('You already touched that one. Try another object.', `count-${i}`);
    counted.push(i);
    report(state.stage === 'guided' ? `Count along: ${counted.length}.` : '',
      'count-'+i);
  }

  function answer(n) {
    const type = lesson().type;
    if (type === 'match') {
      if (!chestOpened || state.roundDone || (recounting && counted.length < task().count)) return;
      if (n !== task().count) {
        counted = [];
        recounting = true;
        return error(n < task().count ? 'There are more than that.' : 'That number is too big.', 'count-0');
      }
      return finishRound(`Yes! You found ${n} ${n === 1 ? toys[task().toy].label : toys[task().toy].plural}.`);
    }
    if (task().path) {
      const reminder = type === 'number-order'
        ? 'Start at ' + task().path[0] + (task().count < task().path[0] ? '. Count back one step.' : '. Count forwards one step.')
        : 'Try counting along the stones, one step at a time.';
      if (n !== task().count) return error(reminder, `answer-${n}`);
      return finishRound(`Yes! ${n} belongs on that stone.`);
    }
    if (type === 'number-order') {
      if (task().walk) {
        const current = task().start - placedCount;
        if (n !== current-1) return error('Find ' + current + ' on the number line. Go back one space.', 'answer-'+n);
        placedCount++;
        if (n === task().end) return finishRound('You counted back from ' + task().start + ' to ' + n + '!');
        return report('You are on ' + n + '. Count back one more.', 'instruction');
      }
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
    const sorting = type === 'sort';
    const expected = sorting ? items.filter(item => item.type === groups()[group]).length : task().count;
    if (!lesson().depot && counted.length !== expected) {
      return report('Touch every object once before choosing a number.', 'count-0');
    }
    if (sorting && !lesson().depot && n!==expected) {
      counted = [];
      return error('Let’s count again. Tap each toy once.', 'count-0');
    }
    if (lesson().depot && n!==expected) {
      recounting=true;
      counted=[0,1,2,3,4];
      return error('Start at 5. Tap each picture below the first row to count on.', 'instruction');
    }
    if (n !== expected) return error('Try counting again. The last number you say tells how many.', `answer-${n}`);
    if (sorting && group + 1 < groups().length) {
      group += 1;
      recounting=false;
      counted = lesson().depot && state.stage==='guided' ? [0,1,2,3,4] : [];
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
    if (type === 'match') return treasureBoard(reveal);
    if (task().path || type === 'number-order') return numberPath();
    if (type === 'compare') return compareTrays();
    return counters(task().toy, task().count) + choices();
  }

  function drop(source, basket) {
    if (state.roundDone) return;
    if (lesson().type === 'number-order' && basket === 'next-stone' && source.answer !== undefined) return answer(Number(source.answer));
    selected = Number(source.toy);
    moveToy(basket);
  }

  function handle(button) {
    const { action, toy, basket, count, compare } = button.dataset;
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
  }

  function hint() {
    if (lesson().type === 'match') {
      if (recounting) return report('Say one number for each picture.', 'instruction');
      counted = [];
      return report('Tap each one. The last number you say tells you how many.', 'count-0');
    }
    if (lesson().type === 'number-order') {
      if (task().walk || task().path?.[0] > task().count) return report('Use the number line. Move back one space at a time.', 'hint');
      return report(task().path ? 'Say the numbers in order. Pause at the stone with the question mark.'
        : 'Look at the numbers below the stones. Which one would you say first when counting?', 'hint');
    }
    if (lesson().type === 'compare') return error(`The top has ${task().top} stars and the bottom has ${task().bottom}. Which has ${task().question}, or do they match?`, 'hint');
    const sorting = lesson().type === 'sort' && items.some(item => !item.placed);
    if (lesson().depot) return report(sorting ? 'Match the parcel picture to the house picture.'
      : 'Count the first row of five, then count on with the next row.', 'hint');
    return error(sorting ? 'Bears go in the bear basket. Cars go in the car basket.'
      : 'Start at one side. Touch each object once and say one number for each touch.', 'hint');
  }

  return {
    afterRender() {
      if (state.stage === 'intro' && lesson().type === 'match') animateShells(activity);
    },
    teachingArt(scene) {
      if (lesson().type === 'number-order') return lineExample(scene);
      if (lesson().type === 'match') return matchExample(scene, toys);
      const examples = lesson().teaching?.[state.round]?.examples;
      return sortingExample(scene, examples);
    },
    reset, prompt, spokenPrompt, board, answer, handle, hint, drop,
    introArt: () => {
      if (lesson().type === 'match') return treasureChest();
      if (lesson().type === 'sort' && !lesson().depot) return toyIntro();
    },
    canHint: () => lesson().type !== 'match' || chestOpened,
  };
}
