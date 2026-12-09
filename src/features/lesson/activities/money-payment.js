import { coinModel, moneyLabel, wallets } from './money-models.js';

export function createMoneyPayment({ state, task, choices, report, error, finishRound }) {
  let selectedWallet;
  let tokens;
  let recount;
  const isKobo = () => task().kind === 'sum';
  const code = () => isKobo() ? 'kobo' : task().code;
  const symbol = value => moneyLabel(code(), value);
  const total = () => tokens.reduce((sum, token) => sum + token, 0);

  function reset() {
    selectedWallet = null;
    tokens = [];
    recount = false;
  }

  function prompt() {
    if (recount) return 'Add up the numbers on the coins on the counter. Tap the total.';
    if (!isKobo() && !selectedWallet) return 'Look at the price tag. Tap the pounds wallet for £ or the naira wallet for ₦.';
    return `Tap coins below the counter to add them. Make exactly ${symbol(task().price)}, then tap “Check my payment”.`;
  }

  function board() {
    const { kind, price, product } = task();
    const shop = `<div class="money-price">
      <strong>${isKobo() ? 'Historical kobo play shop' : wallets[code()] + ' shop'}</strong>
      <span>${product ? `${product[0]} ${product[1]}` : 'Shop price'} · <strong>${symbol(price)}</strong></span>
      ${isKobo() ? '<small>The 5k coin is from long ago. Here we use a pretend one.</small>' : ''}
    </div>`;
    if (!isKobo() && !selectedWallet) {
      return shop + `<div class="choices" aria-label="Choose a wallet">${Object.entries(wallets).map(([id, name]) =>
        `<button class="quiet" id="wallet-${id}" data-wallet="${id}">👛 ${name}</button>`).join('')}</div>`;
    }
    if (kind === 'wallet') return shop;
    const tray = `<div class="market-tray"><strong>On the counter${state.roundDone ? `: ${symbol(total())}` : ''}</strong>
      <div class="choices">${tokens.map((token, i) => state.roundDone || recount ? coinModel(symbol(token), code())
        : `<button class="coin-button" data-remove-token="${i}" aria-label="Take back ${symbol(token)}">${coinModel(symbol(token), code())}</button>`).join('') || '<small>No coins yet</small>'}</div>
    </div>`;
    if (state.roundDone) return shop + tray;
    if (recount) return shop + tray + choices([price - 1, price, price + 1]);
    const values = isKobo() ? [1, 5, 10] : [1, 2];
    return shop + tray + `<div class="choices" aria-label="Add money">${values.map(value =>
      `<button class="coin-button" id="add-money-${value}" data-add-money="${value}" aria-label="Add ${symbol(value)}" ${total() >= price ? 'disabled' : ''}>${coinModel(symbol(value), code())}</button>`).join('')}</div>
      <button class="primary" id="check-payment" data-action="check-payment">Check my payment</button>`;
  }

  function handle(button) {
    const { wallet, addMoney, removeToken, action } = button.dataset;
    if (wallet) {
      if (wallet !== code()) return error(`The price tag uses ${wallets[code()]}. Choose that wallet.`, button.id);
      selectedWallet = wallet;
      if (task().kind === 'wallet') return finishRound(`You chose the ${wallets[wallet].toLowerCase()} wallet.`);
      return report('Now make the exact price.', 'instruction');
    }
    if (addMoney !== undefined) {
      tokens.push(Number(addMoney));
      return report('', total() >= task().price ? 'check-payment' : button.id);
    }
    if (removeToken !== undefined) {
      const [coin] = tokens.splice(Number(removeToken), 1);
      return report('', total() >= task().price ? 'check-payment' : `add-money-${coin}`);
    }
    if (action === 'check-payment') {
      const payment = total();
      const price = task().price;
      if (!payment) return report('Put some money on the counter first.', 'add-money-1');
      if (payment !== price) return error(`The counter has ${symbol(payment)}. ${payment < price ? 'Add more' : 'Take back a coin'} to make ${symbol(price)}.`, button.id);
      if (!isKobo()) return finishRound(`You paid exactly ${symbol(price)}!`);
      recount = true;
      return report('', 'instruction');
    }
  }

  function answer(value) {
    if (!recount) return;
    if (value !== total()) return error('Add the marked kobo values again, starting with the largest token.', `answer-${value}`);
    return finishRound(`The tokens add up to ${symbol(value)}. That matches the price.`);
  }

  function hint() {
    return report(selectedWallet || isKobo() ? 'Add the printed values, one coin or token at a time.'
      : 'Look for £ on the pounds wallet and ₦ on the naira wallet.', 'hint');
  }

  return { reset, prompt, board, handle, answer, hint };
}
