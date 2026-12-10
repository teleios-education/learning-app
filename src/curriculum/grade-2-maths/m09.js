import { pick, together } from './practice.js';
import { bundle, cardLabels, changeCheck, moneyUse, ngCoins, ngNotes, recognise, shopping } from './cash.js';

const museum = (values, notes, reverse) => cardLabels(values, reverse).map(({ value, options, reverse: design }) =>
  recognise('ng', value, notes && value === '₦50' ? ['₦5', '50k', value] : options, design));
const coinNames = reverse => together(...museum(ngCoins, false, reverse));
const noteNames = reverse => [0,4].map(start => together(...museum(ngNotes, true, reverse).slice(start,start+4)));
const nairaKobo = {
  ...pick('Explain why the coin and note have different values.', '', '50k is 50 kobo. ₦50 is 50 naira.',
    ['They are both worth 50 naira.', '50k is 50 kobo. ₦50 is 50 naira.'], 'Read k on the coin and ₦ on the note. One naira is 100 kobo.'),
  moneyCards: [{ code:'ng', value:'50k' }, { code:'ng', value:'₦50' }],
};
const exchange = (target, values, ways) => bundle('ng', target, values,
  `Trade ₦${target} for smaller pieces worth the same total.`, ways);
const sameExchange = pick('Why can you swap the large note for the smaller pieces?', '', 'The smaller pieces add up to the same value.',
  ['The smaller pieces add up to the same value.', 'Every piece has the same number on it.'], 'Add the printed values and compare with the original note.');
const fruit = (price, name = 'fruit') => [name, '🍍', price];
const snack = price => ['a snack', '🍪', price];
const juice = price => ['juice', '🧃', price];
const overBudget = (a,b,c) => pick(`The basket has ₦${a} of fruit and a ₦${b} snack. Can you add ₦${c} juice with a ₦50 budget?`,
  '', `No. The total would be ₦${a+b+c}.`, ['Yes. Each item costs less than ₦50.', `No. The total would be ₦${a+b+c}.`], 'Add the prices of all three items. Compare that with ₦50.');

export const m09 = [
  {
    id:'G2-M09-L01', unitId:'M09', short:'Spend or save money', title:'Neighbourhood Market Cards', type:'math-practice',
    art:['🍍','🚌','🐷'],
    intro:'Meet the neighbours at the market. Some are buying things, some are paying someone for help, and others are saving for later.',
    model:'Buying a pineapple pays for goods, which are things you can take home. A bus fare pays for a service, the ride. Put money aside for a pencil next week and you are saving it.',
    guided:[together(moneyUse('🍍 Ada pays for a pineapple at the stall.',0), moneyUse('🚌 Tunde pays for a bus ride.',1), moneyUse('🐷 Zainab puts some money into a jar for next week.',2))],
    check:[together(moneyUse('💈 Chidi pays someone to cut his hair.',1), moneyUse('📓 Amina takes a notebook home from the market after paying for it.',0), moneyUse('🪁 Sade puts money aside for a kite she wants to buy later.',2))],
    retry:[together(moneyUse('🥭 Bola buys mangoes to take home.',0), moneyUse('🎨 Efe keeps some money to buy paints next month.',2), moneyUse('🚲 Kemi pays someone to fix her bicycle.',1))],
  },
  {
    id:'G2-M09-L02', unitId:'M09', short:'Recognise Nigerian coins and notes', title:'Naira and Kobo Museum', type:'math-practice',
    art:['🪙','💵','🏛️'],
    intro:'Label the museum’s play money. Check each amount, even when two cards look different or show the same number.',
    model:'₦ stands for naira and k stands for kobo. One naira is 100 kobo. A coin marked 50k and a note marked ₦50 show different amounts. Patterns on notes can change while the printed value stays the same.',
    guided:[together(recognise('ng','50k',['₦50','50k','10k']), recognise('ng','₦50',['50k','₦50','₦500']), recognise('ng','₦500',['₦50','₦500','₦1,000'], true)), nairaKobo],
    check:[coinNames(false), ...noteNames(false), nairaKobo],
    retry:[...noteNames(true), coinNames(true), nairaKobo],
  },
  {
    id:'G2-M09-L03', unitId:'M09', short:'Exchange money up to ₦50', title:'Change Counter', type:'math-practice',
    art:['🪙','💵','🧮'],
    intro:'Run a change counter. Give the customer smaller pieces with the same value as their original coin or note.',
    model:'₦10 + ₦5 + ₦5 makes ₦20. That is a fair exchange for a ₦20 note. Two 50k coins make 100 kobo, so you can swap a ₦1 coin for them.',
    guided:[exchange(20,[10,5,2,1]), bundle('kobo',100,[50,10],'Trade a ₦1 coin for 100k. Make the same value in kobo.'),
      exchange(10,[5,2,1],true)],
    check:[exchange(50,[20,10,5,2,1],true), sameExchange],
    retry:[exchange(20,[10,5,2,1],true), sameExchange],
  },
  {
    id:'G2-M09-L04', unitId:'M09', short:'Shop within a ₦50 budget', title:'A ₦50 Shopping Basket', type:'math-practice',
    art:['🧺','🍍','🍪'],
    intro:'Shop in a pretend market with ₦50. Add what is on your list, stay within the budget, then give back the change.',
    model:'₦20 fruit and a ₦15 snack cost ₦35. If you pay with ₦50, count up ₦15 from the price to what you paid. Your change is ₦15.',
    guided:[shopping(fruit(20),snack(15),juice(20)), changeCheck('ng',35,50)],
    check:[shopping(fruit(18),snack(22),juice(15)), overBudget(18,22,15), changeCheck('ng',40,50)],
    retry:[shopping(fruit(16),snack(19),juice(18)), overBudget(16,19,18), changeCheck('ng',35,50)],
  },
];
