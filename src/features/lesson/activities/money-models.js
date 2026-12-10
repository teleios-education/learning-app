export const coinStyles = {
  ng: { '1k': 'copper', '10k': 'copper', '50k': 'silver', '₦1': 'naira-one', '₦2': 'naira-two' },
  gb: { '1p': 'copper', '2p': 'copper', '5p': 'silver', '10p': 'silver',
    '20p': 'silver seven-sided', '50p': 'silver seven-sided', '£1': 'sterling-one twelve-sided', '£2': 'sterling-two' },
};

export const noteValues = ['£5', '£10', '£20', '£50'];
export const wallets = { ng: 'Nigerian naira', gb: 'British pounds' };

export function moneyLabel(code, value) {
  if (code === 'kobo') return `${value}k`;
  if (code === 'pence') return `${value}p`;
  return `${code === 'ng' ? '₦' : '£'}${value}`;
}

export function coinModel(value, code, { angle = 0, reverse = false } = {}) {
  const design = code === 'kobo' ? 'kobo-token' : coinStyles[code][value];
  return `<span class="currency-coin ${design}" style="--coin-angle:${angle}deg">
    <span aria-hidden="true">${reverse ? '✦' : '·'}</span><strong>${value}</strong><small>${reverse ? 'Other side' : 'Play coin'}</small>
  </span>`;
}

export function noteModel(value, { angle = 0, portrait = 'king' } = {}) {
  return `<span class="currency-note" style="--coin-angle:${angle}deg">
    <strong>${value}</strong><span>Play note</span><small>${portrait === 'king' ? 'King Charles III' : 'Queen Elizabeth II'}</small>
  </span>`;
}

export function playMoney(value, code, { reverse = false } = {}) {
  const country = code === 'kobo' ? 'ng' : code === 'pence' ? 'gb' : code;
  if (Object.hasOwn(coinStyles[country], value)) return coinModel(value, country, { reverse });
  return `<span class="currency-note ${reverse ? 'note-alt' : 'note-front'}">
    <strong>${value}</strong><span>Play note</span><small>${reverse ? 'Pattern B' : 'Pattern A'}</small>
  </span>`;
}

export function shownMoney(cards) {
  return `<div class="choices money-model-choices">${cards.map(({ value, code, reverse }) =>
    code === 'kobo' ? coinModel(value, code, { reverse }) : playMoney(value, code, { reverse })).join('')}</div>`;
}
