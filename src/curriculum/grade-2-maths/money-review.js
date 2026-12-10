import { gbCoins, ngCoins, ngNotes, useOptions } from './cash.js';
import { moneyLabel } from '../../features/lesson/activities/money-models.js';

const ask = (prompt, answer, hint, options) => ({ prompt, answer, hint, options });
const use = (story, i) => ask(`${story} What is the money being used for?`, useOptions[i],
  'Think about whether the person buys a thing, pays someone to do something, or keeps the money for later.', useOptions);

const readCard = (pool, names, moneyOptions) => pool.map((value, i) => ({
  ...ask(`Which play ${pool === ngNotes ? 'note' : 'coin'} shows ${names[i]}?`, value,
    'Read the whole number and the money sign or letter beside it.',
    [pool[(i + 1) % pool.length], value, pool[(i + 3) % pool.length]]),
  moneyOptions, reverse: i % 2 === 0,
}));
const writeCoin = (words, label, i) => ({
  ...ask(`Write ${words}. Use £ for pounds or p for pence.`, label, 'Put £ before the pounds or p after the pence.'),
  moneyCards: i % 2 ? [{ value: label, code: 'gb', reverse: i % 4 === 1 }] : undefined,
});

const build = (code, target, values, example, second) => {
  const format = group => group.map(value => moneyLabel(code,value)).join(' + ');
  return {
    ...ask(`${second ? 'Make' : 'Exchange'} ${moneyLabel(code,target)} ${second ? 'in two different ways' : 'for smaller pieces'}.
      Use ${values.map(value => moneyLabel(code,value)).join(', ')}. Write the numbers with + between them${second ? ' and a comma between the two ways' : ''}.`,
    second ? `${format(example)}, ${format(second)}` : format(example), 'Add each piece’s printed value. The total must stay the same.'),
    moneyBuild: { code, target, values, ways: second ? 2 : 1 },
  };
};
const budget = (a,b,c) => ({
  ...ask(`Fruit costs ₦${a} and a snack costs ₦${b}. Pay with ₦50. How much change do you get? Write it with ₦.`,
    `₦${50-a-b}`, 'Add the two prices and subtract the total from ₦50.'),
  followUp: ask(`Can you also buy a ₦${c} drink with the same ₦50 budget?`, 'No', 'Add all three prices and compare with ₦50.', ['Yes', 'No']),
});
const moneyTotal = (code,a,b,operation,story) => ask(`${story} Write the amount with its symbol.`,
  moneyLabel(code, operation === '+' ? a+b : a-b), 'Keep the same unit for every amount.');
const change = (code, paid, price) => ask(`A bus ticket costs ${moneyLabel(code,price)}. You pay ${moneyLabel(code,paid)}. How much change should you get? Write it with its symbol.`,
  moneyLabel(code,paid-price), 'Count up from the ticket price to what you paid.');

const gbNames = ['one penny', 'two pence', 'five pence', 'ten pence', 'twenty pence', 'fifty pence', 'one pound', 'two pounds'];

export const moneyReview = {
  id: 'G2-Q05',
  units: ['M09', 'M10'],
  title: 'Review Nigerian and British money',
  slots: [
    [use('You pay for a bus ride.',1), use('You take home the fruit you bought at a stall.',0), use('You put money aside for a schoolbag next month.',2)],
    readCard(ngCoins,['one kobo','ten kobo','fifty kobo','one naira','two naira'], 'ng'),
    readCard(ngNotes,['five naira','ten naira','twenty naira','fifty naira','one hundred naira','two hundred naira','five hundred naira','one thousand naira'],'ng'),
    [build('ng',50,[20,10,5,2,1],[20,20,10]), build('ng',20,[10,5,2,1],[10,5,5]), build('ng',10,[5,2,1],[5,5])],
    [budget(18,22,15), budget(20,15,20), budget(16,19,18)],
    gbNames.map((words,i) => writeCoin(words, gbCoins[i], i)),
    [build('pence',65,[50,20,10,5],[50,10,5],[20,20,20,5]), build('pence',35,[20,10,5],[20,10,5],[10,10,10,5]), build('gb',4,[2,1],[2,2],[2,1,1])],
    [
      moneyTotal('pence',18,24,'+','A juice costs 18p and a snack costs 24p. What is the total?'),
      moneyTotal('gb',5,4,'+','A sandwich costs £5 and a drink costs £4. What is the total?'),
      moneyTotal('pence',31,22,'+','A pie costs 31p and an apple costs 22p. What is the total?'),
    ],
    [
      moneyTotal('gb',9,6,'−','A picnic box costs £9 and a lunch box costs £6. How much more is the picnic box?'),
      moneyTotal('pence',48,23,'−','A cake costs 48p and a biscuit costs 23p. How much more is the cake?'),
      moneyTotal('gb',12,7,'−','A picnic hamper costs £12 and a lunch tray costs £7. How much more is the hamper?'),
    ],
    [change('pence',50,36), change('gb',10,6), change('pence',50,27), change('gb',5,3)],
  ],
};
