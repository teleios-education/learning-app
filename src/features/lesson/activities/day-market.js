import { analogueClock } from './boards.js';
import { coinModel, moneyLabel } from './money-models.js';
import { readBrowserValue, writeBrowserValue } from '../../../integrations/browser-storage.js';

const periods = [['🌅','Morning'], ['☀️','Afternoon'], ['🌇','Evening'], ['🌙','Night']];
const scenes = {
  morning: ['🛏️', 'Wake up', '🥣', 'Breakfast'],
  afternoon: ['🥪', 'Lunch', '🛝', 'Play outside'],
  evening: ['🌇', 'Sunset', '🍲', 'Supper'],
  night: ['📖', 'Story', '😴', 'Sleep'],
};
const tile = ([icon, name]) => '<span class="da-tile"><span aria-hidden="true">' + icon + '</span>' + name + '</span>';
const panel = (body, theme = '') => '<div class="da-panel ' + theme + '">' + body + '</div>';
const timeline = events => '<div class="da-line">' + events.map(tile).join('<b aria-hidden="true">→</b>') + '</div>';

function dayArt(scene) {
  if (scene === 'clock') return panel(analogueClock(8, 12) + '<strong>🥣 Breakfast · 8 o’clock</strong>', 'da-0');
  if (scene === 'order') return panel(timeline([['👕','Pyjamas'], ['📖','Story'], ['😴','Sleep']]), 'da-3');
  const [first, a, second, b] = scenes[scene];
  const index = Object.keys(scenes).indexOf(scene);
  return panel(tile(periods[index]) + timeline([[first,a],[second,b]]), 'da-' + index);
}

export function createDayAdventure({ task, state, report, error, finishRound }) {
  let placed;
  function reset() { placed = []; }
  function prompt() {
    const t = task();
    if (t.kind === 'part') return t.event[2] + ' Which part of the day is it?';
    if (!placed.length) return t.story + ' Arrange the pictures from first to last. Tap a picture or drag it to the star.';
    return 'What happens next? Tap a picture or drag it to the star.';
  }
  function board() {
    const t = task();
    if (t.kind === 'part') {
      if (state.roundDone) return panel(timeline([t.event, periods[t.right]]), 'da-' + t.right);
      return panel(tile(t.event) + '<div class="da-grid">' + periods.map((p,i) =>
        '<button class="quiet" id="answer-' + i + '" data-answer="' + i + '">' + tile(p) + '</button>').join('') + '</div>');
    }
    const slots = '<div class="da-slots">' + t.events.map((_, i) => {
      if (i < placed.length) return tile(t.events[placed[i]]);
      return i === placed.length ? '<b data-basket="next" aria-label="Next picture">⭐</b>' : '<b>' + (i + 1) + '</b>';
    }).join('') + '</div>';
    const cards = t.events.map((event,i) => placed.includes(i) ? '' :
      '<button class="quiet" id="answer-' + i + '" data-answer="' + i + '" data-drag-icon="' + event[0] + '">' + tile(event) + '</button>');
    return panel(slots + (state.roundDone ? '' : '<div class="da-grid">' + cards.join('') + '</div>'));
  }
  function clue() {
    const t = task();
    if (t.kind === 'part') return ['Think of sunrise and breakfast.', 'Think of the time just after lunch.',
      'Think of sunset and supper.', 'Think of the dark sky at bedtime.'][t.right];
    if (t.events.length === 3) return 'Pyjamas come before the story. Sleep comes last.';
    return ['Start with the morning.', 'What happens after lunch?', 'Look for the evening picture.', 'What happens at night?'][placed.length];
  }
  function answer(i) {
    if (state.roundDone) return;
    const t = task();
    if (t.kind === 'part') {
      if (i !== t.right) return error(clue(), 'instruction');
      return finishRound(t.event[1] + ' · ' + periods[i][1]);
    }
    if (placed.includes(i)) return;
    if (i !== t.order[placed.length]) return error(clue(), 'instruction');
    placed.push(i);
    if (placed.length === t.order.length) return finishRound('You put the pictures in order!');
    report('', 'instruction');
  }
  function spokenPrompt() {
    if (task().kind === 'part') return prompt() + ' Morning, afternoon, evening or night?';
    const remaining = task().events.filter((_,i) => !placed.includes(i)).map(event => event[1]);
    return prompt() + ' ' + remaining.join('. ') + '.';
  }
  return { reset, teachingArt: dayArt, prompt, spokenPrompt, board, answer, hint: () => report(clue(), 'hint'),
    drop(source, target) { if (target === 'next' && source.answer !== undefined) answer(Number(source.answer)); } };
}

const walletKey = 'number-explorers:market-currency';
const shops = { pence:'Pence', ng:'Naira', gb:'Pounds' };
const coin = (code, value) => coinModel(moneyLabel(code,value), code === 'pence' ? 'gb' : code);
const spoken = (code,n) => {
  if (code === 'pence') return n === 1 ? 'one penny' : n + ' pence';
  return n + (code === 'ng' ? ' naira' : n === 1 ? ' pound' : ' pounds');
};
const row = html => '<div class="mm-row">' + html + '</div>';
const shop = html => panel(html,'mm-shop');
const priceTag = ([icon, name], price) =>
  '<div class="mm-price"><span aria-hidden="true">' + icon + '</span>' + name + ' <b>' + price + '</b></div>';

function marketArt(scene) {
  const penny = n => coin('pence', n);
  if (scene === 'pence') return shop(row([1,2,5].map(penny).join('')) + '<b>1p · 2p · 5p</b>');
  if (scene === 'same') return shop(row(penny(1) + ' + ' + penny(1) + ' = ' + penny(2)) + '<b>1p + 1p = 2p</b>');
  if (scene === 'paid' || scene === 'short') {
    const paid = scene === 'paid';
    return shop(priceTag(['🧸','Teddy'], '5p') + row(penny(1).repeat(3) + (paid ? penny(2) : '')) +
      '<b>' + (paid ? '1p + 1p + 1p + 2p = 5p ✓' : '1p + 1p + 1p = 3p') + '</b>');
  }
  const code = scene === 'naira' ? 'ng' : 'gb';
  return shop(priceTag(['🍌','Banana'], moneyLabel(code,3)) +
    row(coin(code,2) + ' + ' + coin(code,1)) + '<b>' + moneyLabel(code,2) + ' + ' + moneyLabel(code,1) + ' = ' + moneyLabel(code,3) + '</b>');
}

export function createMiniMarket({ task, state, report, error, finishRound }) {
  const saved = readBrowserValue(walletKey);
  let selected = Object.hasOwn(shops, saved) ? saved : 'pence';
  let coins;
  function reset() { coins = []; }
  const code = () => task().pence ? 'pence' : selected;
  const label = n => moneyLabel(code(), n);
  const values = () => code() === 'pence' ? [1,2,5] : [1,2];
  const total = () => coins.reduce((a,b) => a+b, 0);
  const twoCoins = () => task().pence && task().kind === 'pay';
  const full = () => total() >= task().value || (twoCoins() && coins.length === 2);
  const exact = () => total() === task().value && (!twoCoins() || coins.length === 2);

  function prompt() {
    const { kind, product, value } = task();
    const price = spoken(code(), value);
    if (kind === 'coin') return product ? 'The ' + product[1].toLowerCase() + ' costs ' + price + '. Choose one coin to pay for it.'
      : 'Find the coin worth ' + price + '. Tap it or drag it to the counter.';
    if (exact()) return 'Your coins match the price. Tap “Pay”.';
    if (full()) return 'Tap a coin on the counter to take it back. Try a different coin.';
    return 'Pay ' + price + ' for the ' + product[1].toLowerCase() + (twoCoins() ? ' using two coins.' : '.') +
      ' Tap a coin or drag it to the counter.';
  }

  function board() {
    const t = task();
    const picker = t.pence ? '<b>British pence · Play shop</b>' :
      row(Object.entries(shops).map(([id,name]) => '<button class="quiet" id="market-' + id +
        '" data-code="' + id + '" aria-pressed="' + (selected === id) + '" ' + (state.roundDone ? 'disabled' : '') + '>' + name + '</button>').join(''));
    const product = t.product ? priceTag(t.product, label(t.value)) : '';
    const onCounter = coins.map((n,i) => state.roundDone ? coin(code(),n) :
      '<button class="coin-button" data-remove="' + i + '" aria-label="Take back ' + spoken(code(),n) + '">' + coin(code(),n) + '</button>').join('');
    const counter = '<div class="market-tray" data-basket="counter"><strong>Counter' +
      (coins.length ? ' · ' + coins.map(label).join(' + ') + (coins.length > 1 ? ' = ' + label(total()) : '') : '') +
      '</strong>' + (coins.length ? row(onCounter) : '<small>Put coins here</small>') + '</div>';
    const wallet = row(values().map(n => '<button class="coin-button" id="add-coin-' + n + '" data-coin="' + n +
      '" data-drag-icon="' + label(n) + '" aria-label="' + spoken(code(),n) + '" ' + (full() && t.kind === 'pay' ? 'disabled' : '') +
      '>' + coin(code(),n) + '</button>').join(''));
    const pay = t.kind === 'pay' ? '<button class="primary" id="pay-coins" data-pay ' + (coins.length ? '' : 'disabled') + '>Pay</button>' : '';
    return shop(picker + product + counter + (state.roundDone ? '' : wallet + pay));
  }

  function clue() {
    if (task().kind === 'coin') return 'Look for the number ' + task().value + ' on a coin.';
    if (total() > task().value) return 'That is too much. Tap a coin on the counter to take it back.';
    if (exact()) return 'The total matches. Tap “Pay”.';
    if (full()) return 'That is too little. Take back a coin and try one worth more.';
    return twoCoins() ? (coins.length ? 'Count on from your coin to the price.' : 'Start with 5p. Count on to the price.') : 'Add the numbers on the coins. Make the total match the price.';
  }

  function add(n) {
    if (state.roundDone || !values().includes(n)) return;
    if (task().kind === 'coin') {
      if (n !== task().value) return error(clue(), 'instruction');
      coins.push(n);
      return finishRound('Yes! This coin is worth ' + spoken(code(),n) + '.');
    }
    if (full()) return;
    coins.push(n);
    report(full() && !exact() ? clue() : '', exact() ? 'pay-coins' : 'instruction');
  }

  function handle({dataset}) {
    if (state.roundDone) return;
    if (dataset.code && !task().pence && Object.hasOwn(shops,dataset.code) && dataset.code !== selected) {
      selected = dataset.code;
      coins = [];
      writeBrowserValue(walletKey, selected);
      return report('New coins. The counter is empty.', 'market-' + selected);
    }
    if (dataset.coin !== undefined) return add(Number(dataset.coin));
    if (task().kind !== 'pay') return;
    if (dataset.remove !== undefined) {
      const [n] = coins.splice(Number(dataset.remove),1);
      return report('', 'add-coin-' + n);
    }
    if (dataset.pay !== undefined) {
      if (!exact()) return error(clue(), 'instruction');
      finishRound('You paid exactly ' + spoken(code(),total()) + '!');
    }
  }
  return { reset, teachingArt: marketArt, board, prompt, handle, answer: add, hint: () => report(clue(), 'hint'),
    drop(source, target) { if (target === 'counter') add(Number(source.coin)); } };
}
