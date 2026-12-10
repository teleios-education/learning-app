import { moneyLabel, playMoney } from './money-models.js';

const sum = values => values.reduce((total, value) => total + value, 0);
const sorted = values => [...values].sort((a, b) => a - b).join(',');
const button = (action, text) =>
  `<button class="quiet" type="button" id="${action}" data-action="${action}">${text}</button>`;

export function createCashCounter({ task, state, report, error, finishRound }) {
  let phase;
  let basket;
  let cash;
  let first;
  let jumps;

  const label = value => moneyLabel(task().code, value);
  const piece = value => playMoney(label(value), task().code);
  const price = () => task().price ?? sum(basket.map(i => task().items[i].price));
  const target = () => phase === 'change' ? task().paid - price() : task().target;
  const jumpList = () => task().jumps ?? [];

  function prompt() {
    const { items, paid, heading, ways } = task();
    if (phase === 'basket') {
      const [a, b] = items;
      return `Pack the basket with ${a.name} and ${b.name}. Tap an item to add or remove it. Can the extra item fit your ${label(paid)} budget?`;
    }
    if (phase === 'payment') return `Pay for the basket. Choose the ${label(paid)} note from the wallet.`;
    if (phase === 'change') {
      if (jumps < jumpList().length) return 'Count up from the ticket price to the amount paid. Tap “Make the next jump”.';
      return 'Make the change to give back. Tap the money below to put it on the tray, then tap “Check the change”.';
    }
    return first ? `Make ${label(target())} a different way. Pick a different set of coins or notes.`
      : `${heading ?? `Make ${label(target())} with the money below.`} Tap the pieces you need, then tap “${ways ? 'Check this way' : 'Check the exchange'}”.`;
  }

  function shopBoard() {
    const { items, paid, wallet } = task();
    const status = `<div class="money-price"><strong>🧺 Basket: ${label(price())}</strong>
      <span>Budget: ${label(paid)}</span><small id="basket-list">${basket.map(i => items[i].name).join(' · ') || 'Basket is empty'}</small></div>`;
    if (phase === 'basket') return status + `<div class="cash-products">${items.map(({ name, icon, price: cost }, i) =>
      `<button class="quiet" id="basket-item-${i}" data-basket-item="${i}" aria-pressed="${basket.includes(i)}">
        <span aria-hidden="true">${icon}</span> <strong>${name}</strong> <span>${label(cost)}</span></button>`).join('')}</div>`
      + button('check-basket', 'Go to the till');
    if (phase === 'payment') return status + `<div class="choices" aria-label="Choose from the wallet">${wallet.map(value =>
      `<button class="coin-button" id="pay-cash-${value}" data-pay-cash="${value}" aria-label="Pay ${label(value)}">${piece(value)}</button>`).join('')}</div>`;
    return status;
  }

  function changeBoard() {
    const { paid, kind } = task();
    const change = state.roundDone ? `<span>${label(price())} + ${label(target())} = ${label(paid)}</span>` : '';
    const receipt = `<div class="money-price"><strong>${kind === 'fare' ? '🚌 Ticket' : '🧾 Basket'}: ${label(price())}</strong>
      <span>Paid: ${label(paid)}</span>${change}</div>`;
    if (!jumpList().length) return receipt;
    const marks = jumpList().slice(0, jumps).map((jump, i) =>
      `<li>+ ${label(jump)} → ${label(price() + sum(jumpList().slice(0, i + 1)))}</li>`);
    return receipt + `<ol class="cash-jumps" aria-label="Counting on from the price"><li>${label(price())}</li>${marks.join('')}</ol>`
      + (jumps < jumpList().length ? button('jump-change', 'Make the next jump') : '');
  }

  function tray() {
    const { values, ways } = task();
    const previous = first ? `<p>First way: ${first.map(label).join(' + ')} = ${label(target())}</p>` : '';
    const contents = cash.map((value, i) => state.roundDone ? piece(value) :
      `<button class="coin-button" data-remove-cash="${i}" aria-label="Take back ${label(value)}">${piece(value)}</button>`).join('');
    const tray = `<div class="market-tray"><strong>On the tray: ${label(sum(cash))}</strong>
      <div class="choices">${contents || '<small>No money yet</small>'}</div></div>`;
    if (state.roundDone) return previous + tray;
    return previous + tray + `<div class="choices" aria-label="Add money to the tray">${values.map(value =>
      `<button class="coin-button" id="add-cash-${value}" data-add-cash="${value}" aria-label="Add ${label(value)}">${piece(value)}</button>`).join('')}</div>`
      + button('check-cash', phase === 'change' ? 'Check the change' : ways ? 'Check this way' : 'Check the exchange');
  }

  function board() {
    if (phase === 'basket' || phase === 'payment') return shopBoard();
    if (phase === 'change') return changeBoard() + (jumps >= jumpList().length ? tray() : '');
    return `<div class="money-price"><strong>Make ${label(target())}</strong></div>` + tray();
  }

  function toggleItem(i, id) {
    if (basket.includes(i)) basket = basket.filter(item => item !== i);
    else {
      const total = price() + task().items[i].price;
      if (total > task().paid) return report(`That would cost ${label(total)}, which is more than your ${label(task().paid)} budget.`, id);
      basket.push(i);
    }
    return report('', id);
  }

  function checkTray(id) {
    const goal = target();
    const total = sum(cash);
    if (total !== goal) return error(`The tray has ${label(total)}. ${total < goal ? 'Add money' : 'Take back some money'} to make ${label(goal)}.`, id);
    if (phase === 'change') return finishRound(`Give back ${label(goal)}. The price and the change add up to ${label(task().paid)}.`);
    if (first && sorted(first) === sorted(cash)) return error('That uses the same pieces as the first way. Try a different set.', id);
    if (task().ways && !first) {
      first = cash;
      cash = [];
      return report('First way saved. Make the same amount again with different pieces.', 'instruction');
    }
    return finishRound(first ? `Both ways make ${label(goal)}.` : `The new pieces add up to ${label(goal)}. The value stayed the same.`);
  }

  function handle(control) {
    if (state.roundDone) return;
    const { basketItem, payCash, addCash, removeCash, action } = control.dataset;
    if (basketItem !== undefined) return toggleItem(Number(basketItem), control.id);
    if (action === 'check-basket') {
      if (basket.length !== 2 || !basket.includes(0) || !basket.includes(1)) return error('Check the shopping list above. The basket needs both items on the list.', control.id);
      phase = 'payment';
      return report('Those items fit the budget.', 'instruction');
    }
    if (payCash !== undefined) {
      if (Number(payCash) !== task().paid) return error(`Choose the ${label(task().paid)} note to pay from your budget.`, control.id);
      phase = 'change';
      return report('Payment accepted. Work out what to give back.', 'instruction');
    }
    if (action === 'jump-change') {
      jumps += 1;
      return report('', jumps < jumpList().length ? control.id : 'instruction');
    }
    if (addCash !== undefined) {
      cash.push(Number(addCash));
      return report('', control.id);
    }
    if (removeCash !== undefined) {
      const [removed] = cash.splice(Number(removeCash), 1);
      return report('', `add-cash-${removed}`);
    }
    if (action === 'check-cash') return checkTray(control.id);
  }

  function hint() {
    const clue = {
      basket: 'Add the prices of the two items on your list. Compare the total with your budget.',
      payment: 'Read the number beside the naira sign on the note.',
      change: 'Start at the price and count up to what was paid. The amount you counted is the change.',
      bundle: 'Add each piece’s printed value. Check that the total stays the same.',
    };
    return report(clue[phase], 'hint');
  }

  return { reset() {
    phase = { shop: 'basket', fare: 'change', bundle: 'bundle' }[task().kind];
    basket = [];
    cash = [];
    first = null;
    jumps = 0;
  }, prompt, board, handle, hint };
}
