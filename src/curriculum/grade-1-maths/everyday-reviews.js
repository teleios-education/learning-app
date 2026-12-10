import { noteValues } from '../../features/lesson/activities/money-models.js';
import { ask, then, withPicture } from './review-questions.js';

const ribbon = (a, b) => withPicture(ask(`The longer ribbon is ${b} blocks long. The shorter one is ${a} blocks long. The longer ribbon is …`,
  'Twice as long', 'Count how many copies of the shorter ribbon fit along the longer one.',
  ['Twice as long', 'The same length', 'Only one block longer']), 'dataFigure',
  { kind: 'blocks', rows: [['Short ribbon', '🎀', a], ['Long ribbon', '🎗️', b]] });
const tower = (a, b, c) => {
  const rows = [['Red', '🟥', a], ['Blue', '🟦', b], ['Green', '🟩', c]];
  const sorted = rows.slice().sort((left, right) => left[2] - right[2]).map(([label]) => label);
  const answer = sorted.join(', ');
  return withPicture(ask('Which list shows the towers from shortest to tallest?', answer, 'Start at the same floor line for every tower.',
    [answer, [...sorted].reverse().join(', '), [sorted[1], sorted[0], sorted[2]].join(', ')]), 'dataFigure', { kind: 'blocks', rows });
};
const mass = (names, a, b) => withPicture(ask('Which parcel is heavier?', a > b ? names[0] : names[1],
  'The heavier parcel needs more equal weights to balance it.', [...names, 'Both weigh the same']),
  'dataFigure', { kind: 'pictures', rows: [[names[0], '🔵', a], [names[1], '🔵', b]] });
const jug = (full, reading, question) => withPicture(question, 'measurePicture',
  { kind: 'scale', picture: { kind: 'jug', start: 0, step: 1, divisions: full, reading, unit: 'scoops' } });
const filled = (full, reading) => jug(full, reading, ask('How many more scoops will fill the jug?',
  full - reading, 'Count the marked scoops above the water line to the top mark.'));
const readJug = (full, reading) => jug(full, reading, ask('How many scoops are in the jug now?',
  reading, 'Look for the mark level with the top of the water.'));
const clock = (hour, minute) => withPicture(ask('What time does the clock show?', `${hour}:${minute === 0 ? '00' : '30'}`,
  'The long hand at 12 means o’clock. At 6 it means half past.',
  [`${hour}:00`, `${hour}:30`, `${hour % 12 + 1}:30`]), 'timePicture', { hour, minute });
const halfPast = hour => ask(`To show half past ${hour}, where should you put both clock hands?`,
  `Long hand on 6. Short hand between ${hour} and ${hour + 1}.`,
  'The long hand goes on 6. The short hand is halfway to the next hour.',
  [`Long hand on 6. Short hand between ${hour} and ${hour + 1}.`,
    `Long hand on 12. Short hand on ${hour}.`, `Long hand on 6. Short hand on ${hour + 1}.`]);
const coin = (code, value, options, reverse = false) => withPicture(ask('What is the marked value of this coin?',
  value, 'Read the number and currency mark on the coin.', options), 'moneyCards', [{ code, value, reverse }]);
const note = (value, reverse = false) => withPicture(ask('What is this Bank of England note worth?',
  value, 'Look for the £ sign and the number.', noteValues), 'moneyCards', [{ code: 'gb', value, reverse }]);
const koboTotal = (...values) => withPicture(ask('How many kobo are these old play tokens worth altogether?',
  values.reduce((total, value) => total + value, 0), 'Add the printed kobo amounts.'),
  'moneyCards', values.map(value => ({ code: 'kobo', value: `${value}k` })));
const change = (price, paid) => then(ask(`The price is ${price}k. You pay ${paid}k. How many kobo should come back as change?`,
  paid - price, 'Count up from the price to what you paid.'),
  ask('How can you check that amount?', `The price plus the change is ${paid}k.`, 'The price and the change together make the payment.',
    [`The price plus the change is ${paid}k.`, `The price plus the change is ${price + paid}k.`]));
const koboShare = (amount, parts) => ask(`Share ${amount}k equally into ${parts} pots. How many kobo are in one ${parts === 2 ? 'half' : 'quarter'}?`,
  amount / parts, 'Keep the same amount in every pot. Count the value in one pot.');
const wallet = (currency, price, options) => then(
  ask(`You are shopping at the ${currency} pretend stall. The price is ${price}. Which wallet should you use?`,
    currency === 'Nigerian' ? 'Nigerian wallet' : 'British wallet', 'Look at the money symbol on the price tag.', ['Nigerian wallet', 'British wallet']),
  ask(`Which play coins pay exactly ${price}?`, options[0], 'Add the coins in the same currency.', options),
);
const larger = (a, b) => withPicture(ask('Which British coin is worth more?', `${Math.max(a, b)}p`,
  'Both coins show pence. Compare the numbers.', [`${a}p`, `${b}p`]),
  'moneyCards', [a, b].map(value => ({ code: 'gb', value: `${value}p` })));
const exact = (price, paid) => ask(`An old shop charges ${price}k. One shopper pays ${paid}k. Does that pay exactly or need change?`,
  price === paid ? 'Pays exactly' : 'Needs change', 'Compare the payment with the price.', ['Pays exactly', 'Needs change']);

export const everydayReviews = [
  {
    id: 'G1-Q05', units: ['M09', 'M10'], title: 'Review measuring, dates and clocks',
    slots: [
      [ribbon(2, 4), ribbon(3, 6), ribbon(4, 8)],
      [tower(4, 2, 6), tower(6, 3, 4), tower(3, 7, 5)],
      [mass(['Book parcel', 'Socks parcel'], 5, 2), mass(['Toy parcel', 'Stone parcel'], 3, 6),
        mass(['Wood parcel', 'Feather parcel'], 4, 1)],
      [filled(6, 2), filled(8, 4), filled(4, 1)],
      [ask('Which usually happens first in the morning?', 'Eat breakfast', 'Think through a usual day from the time you wake up.',
        ['Eat breakfast', 'Eat lunch', 'Get ready for bed at night']),
        ask('First you put on your shoes. Then you walk to the park. Last you walk home. What happened just before walking home?',
          'Walk to the park', 'Find the event immediately before the last one.', ['Put on your shoes', 'Walk to the park', 'Arrive back home']),
        ask('When is lunch usually eaten?', 'Around midday', 'Midday is in the middle of the day.', ['Early morning', 'Around midday', 'Late at night'])],
      [ask('Today is Saturday. What day is tomorrow?', 'Sunday', 'Say the days of the week in order.', ['Friday', 'Sunday', 'Tuesday']),
        ask('What month comes right after December?', 'January', 'December is the last month of the year.', ['November', 'March', 'January']),
        ask('A calendar says March 2027 at the top. What year does it show?', '2027', 'The month is a word. The year is the four-digit number.', ['2026', '2027', '2037'])],
      [ask('It takes 5 seconds to clap a rhythm and 20 seconds to sing a line. Which takes less time?', 'Clap the rhythm',
        'Both times are in seconds. Choose the smaller number.', ['Clap the rhythm', 'Sing the line']),
        ask('A story takes 7 minutes and a song takes 3 minutes. Which takes longer?', 'The story',
          'Both times are in minutes. Compare the numbers.', ['The song', 'The story']),
        ask('A film begins at 2 o’clock and ends at 4 o’clock. How many hours long is it?', 2, 'Count the hour steps from two to four.')],
      [clock(3, 0), clock(8, 30), clock(11, 0), clock(5, 30)],
      [halfPast(2), halfPast(4), halfPast(7)],
      [readJug(5, 3), readJug(4, 2), readJug(6, 5)],
    ],
  },
  {
    id: 'G1-Q06', units: ['M11', 'M12'], title: 'Review Nigerian and British money',
    slots: [
      [coin('ng', '10k', ['10k', '1k', '₦1']), coin('ng', '50k', ['₦2', '50k', '10k']), coin('ng', '₦1', ['1k', '₦1', '₦2'])],
      [koboTotal(10, 10, 5), koboTotal(10, 5, 1), koboTotal(10, 10, 1)],
      [change(4, 9), change(6, 10), change(3, 7)],
      [koboShare(50, 2), koboShare(20, 4), koboShare(12, 4), koboShare(30, 2)],
      [coin('gb', '2p', ['1p', '2p', '£2']), coin('gb', '£1', ['1p', '£1', '£2']), coin('gb', '20p', ['10p', '50p', '20p'])],
      [note('£5'), note('£10', true), note('£20'), note('£50', true)],
      [wallet('Nigerian', '₦3', ['₦1 + ₦2', '₦2 + ₦2', '₦1 + ₦1']), wallet('British', '6p', ['5p + 1p', '5p + 2p', '2p + 2p']),
        wallet('British', '£3', ['£2 + £1', '£2 + £2', '£1 + £1'])],
      [coin('ng', '₦2', ['₦2', '₦1', '50k'], true), coin('ng', '50k', ['50k', '10k', '₦1'], true),
        coin('ng', '1k', ['1k', '₦1', '₦2'], true)],
      [larger(2, 5), larger(20, 10), larger(10, 50)],
      [exact(6, 6), exact(7, 10), exact(8, 9), exact(5, 5)],
    ],
  },
];
