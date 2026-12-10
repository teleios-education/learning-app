import { together } from './practice.js';
import { bundle, cardLabels, changeCheck, fare, gbCoins, gbWritten, recognise, sameUnitBill } from './cash.js';

const readCoins = reverse => {
  const all = cardLabels(gbCoins, reverse).map(({ value, options, reverse: design }) =>
    recognise('gb', value, options, design));
  return [together(...all.slice(0,4)), together(...all.slice(4))];
};
const penceSet = [50,20,10,5,2,1];
const coinWays = (code, target, values) => bundle(code,target,values,'Make the same price in two ways.',true);
const bill = sameUnitBill;

export const m10 = [
  {
    id:'G2-M10-L01', unitId:'M10', short:'Read and write £ and p', title:'British Coin Drawer', type:'math-practice',
    art:['🪙','🗄️','🏷️'],
    intro:'Label the play coins in the till. Read the amount with the right money symbol.',
    model:'50p means fifty pence. £2 means two pounds. Put the pound sign before the number and the letter p after a number of pence.',
    guided:[together(recognise('gb','50p',['5p','50p','£2']), recognise('gb','£2',['2p','£2','£1']), gbWritten('ten pence','10p'))],
    check:[...readCoins(false), together(gbWritten('two pounds','£2'), gbWritten('fifty pence','50p'))],
    retry:[...readCoins(true), together(gbWritten('one pound','£1'), gbWritten('twenty pence','20p'))],
  },
  {
    id:'G2-M10-L02', unitId:'M10', short:'Make the same price with different coins', title:'Same Price, Different Coins', type:'math-practice',
    art:['🪙','🎟️','🧸'],
    intro:'Fill the toy-shop till. Make each price twice using a different set of coins the second time.',
    model:'20p + 10p + 5p makes 35p. So does 10p + 10p + 10p + 5p. The coin sets look different and both pay the same price.',
    guided:[coinWays('pence',35,penceSet), coinWays('pence',42,penceSet), coinWays('gb',2,[1,2])],
    check:[coinWays('pence',65,penceSet), coinWays('gb',4,[1,2])],
    retry:[coinWays('pence',45,penceSet), coinWays('gb',6,[1,2])],
  },
  {
    id:'G2-M10-L03', unitId:'M10', short:'Add and compare prices', title:'Toy Café Bill', type:'math-practice',
    art:['☕','🥪','🧾'],
    intro:'Add the prices on a café bill and work out how much more one item costs than another. Record pounds or pence each time.',
    model:'A drink at 25p and a snack at 12p cost 37p together. To compare a £5 sandwich with a £3 salad, subtract £3 from £5. The sandwich costs £2 more.',
    guided:[bill('pence',25,12,'+','A drink costs 25p and a snack costs 12p. How much do they cost together?'),
      bill('gb',8,5,'−','A picnic box costs £8 and a lunch tray costs £5. How much more is the picnic box?'),
      bill('gb',4,3,'+','A sandwich costs £4 and a fruit salad costs £3. How much do they cost together?'),
      bill('pence',48,23,'−','A cake costs 48p and a biscuit costs 23p. How much more is the cake?')],
    check:[bill('pence',18,24,'+','A juice costs 18p and a snack costs 24p. What is the total?'),
      bill('gb',9,6,'−','A picnic hamper costs £9 and a lunch box costs £6. How much more is the hamper?')],
    retry:[bill('gb',6,7,'+','A picnic box costs £6 and a cake costs £7. What is the total?'),
      bill('pence',57,31,'−','A drink costs 57p and a biscuit costs 31p. How much more is the drink?')],
  },
  {
    id:'G2-M10-L04', unitId:'M10', short:'Give the right change', title:'Change for the Bus', type:'math-practice',
    art:['🚌','🎟️','🪙'],
    intro:'Take the payment at a pretend bus stop and give the passenger their change.',
    model:'A 35p ticket is paid for with 50p. Count up 5p to 40p, then 10p to 50p. Give 15p change. Check that the ticket price and the change add up to 50p.',
    guided:[fare('pence',35,50,penceSet,[5,10]), fare('pence',27,50,penceSet,[3,10,10]), fare('gb',3,5,[1,2],[2]), changeCheck('gb',3,5)],
    check:[fare('pence',36,50,penceSet), changeCheck('pence',36,50), fare('gb',6,10,[1,2]), changeCheck('gb',6,10)],
    retry:[fare('pence',32,50,penceSet), changeCheck('pence',32,50), fare('gb',7,10,[1,2]), changeCheck('gb',7,10)],
  },
];
