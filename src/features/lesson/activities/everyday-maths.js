import { analogueClock, patternBridge } from './boards.js';
import { readBrowserValue, writeBrowserValue } from '../../../integrations/browser-storage.js';
export function createEverydayMaths({ state, lesson, task, nearbyChoices, report, error, finishRound, visuals }) {
  let placedCount = 0;
  let counted = [];
  let robotTile = 0;
  let prediction = null;
  let marketCoins = [];
  const marketCurrencyKey = 'number-explorers:market-currency';
  let marketCurrency = readBrowserValue(marketCurrencyKey) === 'gb' ? 'gb' : 'ng';

  function reset() {
    placedCount = 0;
    counted = [];
    robotTile = task().origin ?? 0;
    prediction = null;
    marketCoins = [];
  }

  function homeChoices(labels, unavailable = []) {
    return `<div class="choices home-choices">${labels.map((label, i) =>
      `<button class="quiet" id="answer-${i}" data-answer="${i}" ${state.roundDone || unavailable.includes(i) ? 'disabled' : ''}>${label}</button>`
    ).join('')}</div>`;
  }

  function homeStep(label, action) {
    return `<div class="frame-actions"><button class="quiet" id="${action}" data-action="${action}">${label}</button></div>`;
  }

  const bridgeNames = ['Green bridge', 'Blue bridge', 'Gold bridge'];

  function lengthBoard() {
    const { kind, sizes, distance } = task();
    const measure = kind === 'measure';
    const lines = sizes.map((size, i) => `<div class="bridge-line bridge-${i}">
      <strong>${bridgeNames[i]}${counted.includes(i) ? ` · ${counted.indexOf(i) + 1}` : ''}</strong>
      <div class="bridge-track" role="img" aria-label="${bridgeNames[i]}: ${size} block lengths${measure ? `, ${placedCount} blocks placed` : ''}">
        ${Array.from({ length: 7 }, (_, j) => `<span class="${j < size ? 'bridge-plank' : ''} ${measure && j < placedCount ? 'bridge-block' : ''}"></span>`).join('')}
      </div></div>`).join('');
    const river = kind === 'river' ? `<div class="bridge-line">
      <strong>River · ${distance} blocks across</strong><div class="bridge-track" aria-hidden="true">
        ${'<span class="river-water">≈</span>'.repeat(distance)}</div></div>` : '';
    return `<div class="bridge-lines">${river}${lines}</div>` + (measure
      ? placedCount < sizes[0] ? homeStep('Lay one block', 'lay-block') : state.roundDone ? '' : nearbyChoices(sizes[0])
      : homeChoices(bridgeNames.slice(0, sizes.length), counted));
  }

  function capacityBoard() {
    const { kind, objects } = task();
    const liquid = kind.startsWith('holds');
    const firstHeavier = objects[0][2] > objects[1][2];
    const cards = objects.map(([icon, name, size], i) => {
      const heavier = i === (firstHeavier ? 0 : 1);
      const tilt = placedCount && !liquid ? heavier ? 'scale-lower' : 'scale-higher' : '';
      return `<div class="measure-card ${tilt}">
        <strong>${name}</strong><span class="home-object" aria-hidden="true">${icon}</span>
        ${liquid && placedCount ? `<span class="scoops" aria-hidden="true">${'💧'.repeat(size)}</span><strong>${size} scoops</strong>` : ''}
        ${!liquid ? `<span class="scale-pan"></span>${placedCount ? `<small>${heavier ? 'Side went down' : 'Side went up'}</small>` : ''}` : ''}
      </div>`;
    }).join('');
    const guess = prediction === null ? '' : `<p class="frame-target">Your guess: <strong>${objects[prediction][1]}</strong></p>`;
    const controls = placedCount ? homeChoices(objects.map(([, name]) => name))
      : prediction !== null ? homeStep(liquid ? 'Fill with equal scoops' : 'Try the balance', 'test-measure')
        : `<div class="choices" aria-label="Make a prediction">${objects.map(([, name], i) =>
          `<button class="quiet" id="guess-${i}" data-guess="${i}">${name}</button>`).join('')}</div>`;
    return `<div class="measure-pair" aria-label="${liquid ? 'Containers' : 'Balance scale'}">${cards}</div>` + guess + controls;
  }

  function timeBoard() {
    const { kind, events, event, hour, half, options } = task();
    if (kind === 'clock') return analogueClock(hour + (half ? 0.5 : 0), half ? 6 : 12) + homeChoices(options);
    if (kind === 'part') return `<p class="home-scene"><span aria-hidden="true">${event[0]}</span></p>` + homeChoices(options);
    const timeline = counted.length
      ? `<ol class="routine-events">${counted.map(i => `<li><span aria-hidden="true">${events[i][0]}</span> ${events[i][1]}</li>`).join('')}</ol>`
      : '';
    return timeline + homeChoices(events.map(([icon, label]) => `<span aria-hidden="true">${icon}</span> ${label}`), counted);
  }

  const currencies = {
    ng: { label: 'Nigerian naira', sign: '₦', name: () => 'naira' },
    gb: { label: 'British pounds', sign: '£', name: n => n === 1 ? 'pound' : 'pounds' },
  };

  function moneyName(value) {
    return `${value} ${currencies[marketCurrency].name(value)}`;
  }

  function moneyValue(value) {
    return currencies[marketCurrency].sign + value;
  }

  function moneyTotal() {
    return marketCoins.reduce((sum, value) => sum + value, 0);
  }

  function playCoin(value) {
    return `<span class="play-coin coin-${value}" aria-hidden="true">${moneyValue(value)}</span>`;
  }

  function moneyBoard() {
    const { kind, value, product } = task();
    const currencyPicker = `<div class="choices market-currencies" aria-label="Play coin currency">
      ${Object.entries(currencies).map(([code, currency]) => `<button class="quiet" id="market-${code}" data-action="market-currency"
        data-code="${code}" aria-pressed="${code === marketCurrency}" ${state.roundDone ? 'disabled' : ''}>${currency.label}</button>`).join('')}
    </div>`;
    if (kind === 'coin') {
      const priceTag = product ? `<div class="market-product"><span aria-hidden="true">${product[0]}</span><strong>${product[1]} · ${moneyValue(value)}</strong></div>` : '';
      return currencyPicker + priceTag + `<div class="choices">${[1, 2].map(coin => `<button class="coin-button" data-answer="${coin}" id="answer-${coin}" aria-label="${moneyName(coin)} coin" ${state.roundDone ? 'disabled' : ''}>${playCoin(coin)}</button>`).join('')}</div>`;
    }
    const tally = moneyTotal();
    const cart = `<div class="market-tray"><strong>On the counter: ${moneyValue(tally)}</strong>
      <div class="choices">${marketCoins.map((coin, i) => state.roundDone ? playCoin(coin)
      : `<button class="coin-button" data-action="remove-coin" data-coin="${i}" aria-label="Remove ${moneyName(coin)} coin">${playCoin(coin)}</button>`).join('')}</div>
    </div>`;
    const offer = `<div class="market-product"><span aria-hidden="true">${product[0]}</span><strong>${product[1]} · ${moneyValue(value)}</strong></div>`;
    const wallet = `<div class="choices" aria-label="Add a play coin">${[1, 2].map(coin =>
      `<button class="coin-button" id="add-coin-${coin}" data-action="add-coin" data-coin="${coin}" aria-label="Add ${moneyName(coin)} coin" ${tally >= value ? 'disabled' : ''}>${playCoin(coin)}</button>`).join('')}</div>`;
    return currencyPicker + offer + cart + (state.roundDone ? '' : wallet
      + `<div class="frame-actions"><button class="primary" data-action="pay-coins" id="pay-coins" ${tally === 0 ? 'disabled' : ''}>Pay</button></div>`);
  }

  const safariObjects = {
    'Floor tile': '🟩', Dice: '🎲',
    'Cereal box': '📦', Football: '⚽', 'Food tin': '🥫', Orange: '🍊', Battery: '🔋',
    'Sticky note': '🟨', 'Shoe box': '📦', 'Clock outline': '🕒',
  };

  function shapeSafari() {
    const { object, shape, options, kind, objects } = task();
    if (kind === 'find-example') {
      return homeChoices(objects.map(([icon, name]) => `<span aria-hidden="true">${icon} </span>${name}`));
    }
    const icon = safariObjects[object];
    return `<div class="safari-object"><span class="safari-sample safari-${shape}" aria-hidden="true">${icon ?? ''}</span><strong>${object}</strong></div>`
      + homeChoices(options.map(option => option[0].toUpperCase() + option.slice(1)));
  }

  const robotDirections = {
    up: { arrow: '↑', delta: -3 }, down: { arrow: '↓', delta: 3 },
    left: { arrow: '←', delta: -1 }, right: { arrow: '→', delta: 1 },
  };

  function robotBoard() {
    const model = task();
    if (model.kind === 'pattern') return patternBridge(model, state.roundDone, visuals.shapeTiles);
    const goal = model.goal ?? model.toy;
    const robot = robotTile;
    const map = `<div class="robot-map" role="img" aria-label="Three by three map. Robot at row ${Math.floor(robot / 3) + 1}, column ${robot % 3 + 1}. Toy at row ${Math.floor(goal / 3) + 1}, column ${goal % 3 + 1}.">
      ${Array.from({ length: 9 }, (_, i) => `<span class="${i === goal ? 'robot-goal' : ''}" aria-hidden="true">
        ${i === robot ? (model.behind ? '🤖↑' : '🤖') : i === goal ? '🧸' : ''}</span>`).join('')}
    </div>`;
    if (model.kind === 'position') return map + homeChoices(model.options);
    return map + (state.roundDone ? '' : `<div class="choices robot-controls" aria-label="Move the robot">
      ${Object.entries(robotDirections).map(([direction, { arrow }]) => `<button class="quiet" id="robot-${direction}" data-action="move-robot"
        data-direction="${direction}"><span aria-hidden="true">${arrow}</span> ${direction}</button>`).join('')}
    </div>`);
  }

  function homePrompt() {
    const model = task();
    switch (lesson().type) {
      case 'home-length':
        if (model.kind === 'measure') return placedCount < model.sizes[0]
          ? 'Start at the left edge. Lay equal blocks end to end.' : 'How many blocks long is the bridge?';
        if (model.kind === 'order') return 'Arrange the bridges in order from shortest to longest. Tap a bridge’s name below to give it the next place.';
        if (model.kind === 'river') return 'Which bridge is exactly long enough to reach across the river?';
        return `Which bridge is ${model.kind}?`;
      case 'home-capacity':
        if (model.kind.startsWith('holds')) return `Which container ${model.kind}? ${placedCount ? 'Use the scoop counts to decide.' : 'Make a guess, then fill them to check.'}`;
        return `Which object is ${model.kind}? ${placedCount ? 'Look at which side went down.' : 'Make a guess, then test the balance.'}`;
      case 'home-time':
        if (model.kind === 'sequence') return counted.length ? 'What happens after the last card? Tap the event that comes next.'
          : 'Arrange the events in order from first to last. Tap an event below to add it to the list.';
        return model.kind === 'clock' ? 'What time does the clock show?' : `${model.event[1]} What part of the day is it?`;
      case 'home-money':
        if (model.kind === 'coin' && model.product) {
          return `The ${model.product[1].toLowerCase()} costs ${moneyName(model.value)}. Tap one coin that pays the price.`;
        }
        if (model.kind === 'coin') return `Tap the ${moneyName(model.value)} coin.`;
        return `Put ${moneyName(model.value)} on the counter. Tap a coin on the counter to take it back.`;
      case 'home-shapes':
        if (model.kind === 'find-example') return `Which object could you find at home that is shaped like a ${model.shape}?`;
        return `What shape is the ${model.object.toLowerCase()}?`;
      case 'home-robot':
        if (model.kind === 'pattern') return 'Which shape comes next in the repeating pattern?';
        if (model.kind === 'position') return model.behind ? 'The robot faces up the map. Where is the toy compared with the robot?'
          : 'Where is the toy compared with the robot?';
        return `Step ${placedCount + 1} of ${model.moves.length}. Move one tile ${model.moves[placedCount]}.`;
    }
  }

  function spokenPrompt() {
    if (lesson().type === 'home-money' && task().kind === 'coin') return `Tap the ${moneyName(task().value)} coin.`;
    return homePrompt();
  }

  function homeBoard() {
    switch (lesson().type) {
      case 'home-length': return lengthBoard();
      case 'home-capacity': return capacityBoard();
      case 'home-time': return timeBoard();
      case 'home-money': return moneyBoard();
      case 'home-shapes': return shapeSafari();
      case 'home-robot': return robotBoard();
    }
  }

  function homeHint() {
    const { kind, shape, moves, half } = task();
    switch (lesson().type) {
      case 'home-length': return 'Start at the same edge and compare the number of blocks each bridge can fit.';
      case 'home-capacity': return kind.startsWith('holds') ? 'Compare the number of equal scoops each container can hold.'
        : 'The heavier object makes its side of the balance go down.';
      case 'home-time':
        if (kind === 'clock') return half ? 'The long hand at 6 means half past. The short hand has just passed the hour.'
          : 'The long hand at 12 means o’clock. Read the number at the short hand.';
        return 'Think about your own day, starting with when you wake up.';
      case 'home-money': return kind === 'pay' ? 'Add up the coins on the counter. Does the total match the price?'
        : 'Look at the number on each coin.';
      case 'home-shapes': return ['cube', 'cuboid', 'sphere', 'cylinder'].includes(shape)
        ? 'Look for flat faces and curved surfaces.' : 'Look at the outline and count any sides or corners.';
      case 'home-robot': return kind === 'pattern' ? 'Find the group of shapes that repeats.'
        : kind === 'route' ? `Use the ${moves[placedCount]} arrow to move one tile.` : 'Find the robot first, then look where the toy is.';
    }
  }

  function answerHome(n) {
    const model = task();
    const { kind, sizes, objects, order, options } = model;
    const type = lesson().type;
    let expected = model.right;
    let success = 'You got it!';
    if (type === 'home-length') {
      if (kind === 'measure') {
        if (placedCount < sizes[0]) return;
        expected = sizes[0];
        success = `The bridge is ${expected} blocks long.`;
      } else if (kind === 'order') {
        const bySize = sizes.map((_, i) => i).sort((a, b) => sizes[a] - sizes[b]);
        expected = bySize[counted.length];
      } else if (kind === 'river') {
        expected = sizes.indexOf(model.distance);
        success = `The ${bridgeNames[expected].toLowerCase()} matches the river’s width of ${model.distance} blocks.`;
      } else {
        expected = sizes.indexOf(kind === 'longer' ? Math.max(...sizes) : Math.min(...sizes));
        success = `Yes! The ${bridgeNames[expected].toLowerCase()} is ${kind}.`;
      }
    } else if (type === 'home-capacity') {
      if (!placedCount) return;
      const findGreater = kind === 'heavier' || kind === 'holds more';
      expected = (objects[0][2] > objects[1][2]) === findGreater ? 0 : 1;
      success = `The ${objects[expected][1].toLowerCase()} is the right choice.`;
    } else if (type === 'home-time') {
      expected = kind === 'sequence' ? order[counted.length] : model.right;
      if (kind === 'clock') success = `Yes! The clock shows ${options[expected].toLowerCase()}.`;
    } else if (type === 'home-money') {
      if (kind !== 'coin') return;
      expected = model.value;
      success = `Yes! That coin is worth ${moneyName(expected)}.`;
    } else if (type === 'home-shapes') {
      if (kind !== 'find-example') expected = options.indexOf(model.shape);
      success = `Yes! That object has the shape of a ${model.shape}.`;
    }
    if (n !== expected) return error(homeHint(), `answer-${n}`);
    if (kind === 'order' || kind === 'sequence') {
      counted.push(n);
      const targetCount = kind === 'order' ? sizes.length : order.length;
      if (counted.length < targetCount) return report('In place! What goes next?', 'instruction');
      success = kind === 'order' ? 'The bridges are in order from shortest to longest.' : 'You put the day in order!';
    }
    return finishRound(success);
  }

  function handle(button) {
    const { action, guess } = button.dataset;
    if (guess !== undefined) {
      prediction = Number(guess);
      return report('', 'test-measure');
    }
    if (action === 'lay-block' && placedCount < task().sizes[0]) {
      placedCount += 1;
      const ready = placedCount === task().sizes[0];
      return report(state.stage === 'guided' ? `${placedCount} in place.` : '', ready ? 'instruction' : 'lay-block');
    }
    if (action === 'test-measure') {
      placedCount = 1;
      return report('', 'instruction');
    }
    if (action === 'market-currency' && !state.roundDone) {
      const { code } = button.dataset;
      if (marketCurrency !== code && Object.hasOwn(currencies, code)) {
        marketCurrency = code;
        marketCoins = [];
        writeBrowserValue(marketCurrencyKey, code);
        return report('', `market-${code}`);
      }
      return;
    }
    if (action === 'add-coin' && moneyTotal() < task().value) {
      const coin = Number(button.dataset.coin);
      marketCoins.push(coin);
      const total = moneyTotal();
      return report(total > task().value ? 'That is too much. Tap a coin on the counter to take it back.' : '',
        total > task().value ? 'instruction' : total === task().value ? 'pay-coins' : `add-coin-${coin}`);
    }
    if (action === 'remove-coin') {
      const coin = marketCoins[Number(button.dataset.coin)];
      marketCoins.splice(Number(button.dataset.coin), 1);
      return report('', moneyTotal() >= task().value ? 'pay-coins' : `add-coin-${coin}`);
    }
    if (action === 'pay-coins') {
      const total = moneyTotal();
      if (total !== task().value) return error(total < task().value ? 'Add more coins to make the price.' : 'Take back a coin. You have too much.', 'pay-coins');
      return finishRound(`You paid exactly ${moneyName(total)}!`);
    }
    if (action === 'move-robot') {
      const { direction } = button.dataset;
      if (direction !== task().moves[placedCount]) return error(homeHint(), `robot-${direction}`);
      robotTile += robotDirections[direction].delta;
      placedCount += 1;
      if (placedCount === task().moves.length) return finishRound('The robot reached its toy!');
      return report('', 'instruction');
    }
  }

  return { reset, prompt: homePrompt, spokenPrompt, board: homeBoard, hint: () => error(homeHint(), 'hint'), answer: answerHome, handle };
}
