import { as, pick, written } from './practice.js';
import { moneyLabel } from '../../features/lesson/activities/money-models.js';

export const ngCoins = ['1k', '10k', '50k', '₦1', '₦2'];
export const ngNotes = ['₦5', '₦10', '₦20', '₦50', '₦100', '₦200', '₦500', '₦1,000'];
export const gbCoins = ['1p', '2p', '5p', '10p', '20p', '50p', '£1', '£2'];

const cash = (kind, fields) => as('cash-counter', { kind, ...fields });
export const bundle = (code, target, values, heading, ways = false) => cash('bundle', { code, target, values, heading, ways });
export const fare = (code, price, paid, values, jumps) => cash('fare', { code, price, paid, values, jumps });
const item = ([name, icon, price]) => ({ name, icon, price });
export const shopping = (...items) => cash('shop', { code: 'ng', paid: 50, wallet: [20, 50, 10], values: [1, 2, 5, 10, 20], items: items.map(item) });

export const useOptions = ['Buy goods', 'Pay for a service', 'Save the money'];
export const moneyUse = (scenario, correct) => pick('What is the money being used for? Tap the card that fits.', scenario,
  useOptions[correct], useOptions, 'Goods are things you buy. A service is something someone does. Saving means keeping money to use later.');
export const recognise = (code, value, options, reverse = false) => ({
  ...pick('Read the amount on the play money. Tap the label that matches it.', '', value, options,
    'Look at the currency sign or letter and the whole number, including any zeros.'),
  moneyCards: [{ code, value, reverse }],
});
export function cardLabels(values, alternate) {
  const order = values === ngCoins ? [3,0,4,2,1] : values === ngNotes ? [4,1,6,2,7,3,5,0] : [5,2,7,0,4,6,1,3];
  return order.map((index, i) => {
    const value = values[index];
    const options = [values[(index + 1) % values.length], values[(index + 3) % values.length]];
    options.splice(i % 3, 0, value);
    return { value, options, reverse: i % 2 === Number(alternate) };
  });
}
export const gbWritten = (words, value) => written(`Write ${words} with its money symbol. Use £ for pounds or p for pence.`,
  '', value, 'Put £ before a number of pounds. Put p after a number of pence.');
export const sameUnitBill = (code, a, b, mode, story) => {
  const total = mode === '+' ? a+b : a-b;
  const label = amount => moneyLabel(code, amount);
  return written(`${story} Write the amount with its money symbol.`, '', label(total),
    mode === '+' ? `Add ${label(a)} and ${label(b)}. Keep the same unit.` : `Find the difference between ${label(a)} and ${label(b)}. Keep the same unit.`,
    { bar: [label(a), label(b)], success: `${label(a)} ${mode} ${label(b)} = ${label(total)}.` });
};
export const changeCheck = (code, price, paid) => {
  const label = amount => moneyLabel(code, amount);
  const statement = change => `${label(price)} + ${label(change)} = ${label(paid)}`;
  return pick('Check the change. Which number sentence adds the price and the change to make what was paid?',
    '', statement(paid-price), [statement(paid-price+1), statement(paid-price), statement(paid)],
    'Start with the price. Add just the change to get back to the amount paid.');
};
