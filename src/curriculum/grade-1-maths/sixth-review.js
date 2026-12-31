import { ask } from './review-questions.js';

const k = n => n+'k';
const naira = n => '₦'+(n===1000?'1,000':n);
const total = values => values.reduce((a,b)=>a+b,0);
const near = n => [n-1,n,n+1].map(k);
const visual = (prompt,answer,hint,options,money) =>
  ({...ask(prompt,answer,hint,options),scene:{money}});

function coin([value,...others]) {
  return visual('How much is this coin worth?',value,
    'Look at the number. The letter k means kobo. The sign ₦ means naira.',[value,...others],{coin:value});
}

function matchNote(n) {
  return {...visual('Look at the back of this note. Which front belongs to it?',naira(n),
    `Look for the number ${n} on both sides.`,[5,10,20].map(naira),{note:n,back:true}),showMoney:true};
}

function equivalent([amount,part]) {
  return visual(`Which pair is worth ${amount} kobo?`,`${k(part)} + ${k(part)}`,
    `Two lots of ${part} kobo make ${amount} kobo.`,
    [`${k(part)} + ${k(part)}`,`${k(part)} + ${k(part===1?5:1)}`,`${k(part)} + ${k(part===10?5:10)}`],{goods:[['🧸','Toy',k(amount)]]});
}

function exchange(amount) {
  const part = amount/2;
  return visual('Which two notes are worth the same as this note?',`${naira(part)} + ${naira(part)}`,
    `${part} naira twice makes ${amount} naira.`,
    [`${naira(part)} + ${naira(part)}`,`${naira(amount)} + ₦5`,`${naira(part)} + ${part===5?'₦10':'₦5'}`],{note:amount});
}

function readWallet(values) {
  const sum = total(values);
  return visual('How much is in this play wallet?',k(sum),
    `Add the values. ${values.map(k).join(' + ')} = ${k(sum)}.`,near(sum),{wallets:[values]});
}

function compare(wallets) {
  const [a,b] = wallets.map(total);
  return visual('Who has more money?',a===b?'Same amount':a>b?'Ada':'Tobi',
    `Add the amounts in each wallet. Ada has ${k(a)}. Tobi has ${k(b)}.`,
    ['Ada','Tobi','Same amount'],{wallets});
}

function enough([price,amount]) {
  return visual(`A pen costs ${price} kobo. You have ${amount} kobo. How much more do you need?`,k(price-amount),
    `Count up from ${amount} to ${price}. You need ${price-amount} more kobo.`,near(price-amount),
    {goods:[['🖊️','Pen',k(price)]]});
}

function payment([a,b],code) {
  const notes = code==='ng';
  const unit = notes?'naira':'kobo';
  const label = notes?naira:k;
  const target = a+b;
  const values = notes?[5,10,20]:[1,5,10];
  const goods = [['📕','Book',label(a)],['✏️','Pencil',label(b)]];
  return {...visual(`The book costs ${a} ${unit}. The pencil costs ${b} ${unit}. Pay for both. Tap the ${notes?'notes':'play coins'} you need.`,
    label(target),`Add the prices. ${label(a)} + ${label(b)} = ${label(target)}.`,undefined,{goods}),
    payment:{code,values,target,ways:1}};
}

function change([paid,price,claim]) {
  const correct = paid-price;
  return visual(`You pay ${paid} kobo for a toy that costs ${price} kobo. The seller gives you ${claim} kobo back. How much change should you get?`,
    k(correct),`Check by adding. ${k(price)} + ${k(correct)} = ${k(paid)}.`,
    correct===0?['0k','1k',k(paid)]:near(correct),{goods:[['🧸','Toy',k(price)]]});
}

function market([a,b,paid]) {
  const back = paid-a-b;
  return visual(`A ball costs ${a} naira. A sticker costs ${b} naira. You pay ${paid} naira. How much change should you get?`,
    naira(back),`Both cost ${a+b} naira. Count up to ${paid}. You get ${back} naira back.`,
    [0,5,10].map(naira),{goods:[['⚽','Ball',naira(a)],['⭐','Sticker',naira(b)]]});
}

function share([amount,parts]) {
  const each = amount/parts;
  return visual(`Share ${amount} kobo equally among ${parts} toys. How much does each toy get?`,
    k(each),`Give each toy ${each} kobo. ${Array(parts).fill(k(each)).join(' + ')} = ${k(amount)}.`,
    near(each),{toys:parts});
}

function spent([start,left]) {
  return ask(`You had ${start} kobo. You bought a mango. Now you have ${left} kobo. How much did you spend?`,
    k(start-left),`Take ${left} away from ${start}. The mango cost ${start-left} kobo.`,near(start-left));
}

function basket([price,values]) {
  const goods = ['🍎','🍌','🍐','🍊'];
  return {...ask(`Choose two pieces of fruit that cost ${price} kobo together. Tap a fruit again to put it back.`,
    k(price),`One way is ${k(values[0])} plus ${k(values[1])}.`),
    basket:{price,items:values.map((value,i)=>({value,icon:goods[i]}))}};
}

function british([answer,name,...others]) {
  return {...ask(`Find ${name}. Tap the matching ${answer.startsWith('£') && Number(answer.slice(1))>=5?'note':'coin'}.`,
    answer,answer.endsWith('p')?'Look for p after the number.':'Look for £ before the number.',
    [answer,...others]),showMoney:true};
}

function bigger([a,b]) {
  return {...ask('Which British coin is worth more?',Math.max(a,b)+'p',
    `Both coins show pence. ${Math.max(a,b)} is more than ${Math.min(a,b)}.`,[a+'p',b+'p']),showMoney:true};
}

function shop([answer,name,...others]) {
  return {...visual(`A book costs ${name}. Which one pays the exact price?`,answer,
    'Match the number and the money sign on the price tag.',[answer,...others],
    {goods:[['📕','Book',answer]]}),showMoney:true};
}

export const sixthReview = {
  id:'G1-Q06', units:['M11','M12'], title:'Review Nigerian and British money',
  description:'Match notes, fill a basket and check your change.',
  rounds:['Coins and notes','At the till','Market stories','Pounds and pence'],
  icons:['🪙','👛','🛒','💷'],
  slots:[
    [['10k','1k','₦10'],['50k','₦50','10k'],['₦1','1k','₦2'],['1k','10k','₦1'],['₦2','₦1','50k']].map(coin),
    [5,10,20].map(matchNote),
    [[2,1],[10,5],[20,10]].map(equivalent),
    [10,20,100].map(exchange),
    [50,200,500,1000].map(n=>visual('What is this naira note worth?',naira(n),
      `Look for the number ${n} beside the naira sign.`,[50,200,500,1000].map(naira),{note:n,back:true})),
    [[10,5,1],[10,10,5],[5,5,1],[10,10,1]].map(readWallet),
    [[[10],[1,1,1]],[[5,5],[10]],[[5,1],[10]],[[10,1],[5,5]]].map(compare),
    [[6,4],[9,6],[8,3]].map(enough),
    [[12,5],[10,5],[15,10]].map(pair=>payment(pair,'kobo')),
    [[10,5],[15,5],[5,5]].map(pair=>payment(pair,'ng')),
    [[9,6,2],[10,8,2],[7,7,1],[9,4,4]].map(change),
    [[10,5,20],[5,5,20],[5,5,10]].map(market),
    [[12,2],[16,4],[20,4],[50,2]].map(share),
    [[9,2],[8,4],[10,3]].map(spent),
    [[8,[3,5,2,6]],[9,[4,5,3,6]],[7,[2,5,4,3]]].map(basket),
    [['1p','one penny','2p','£1'],['2p','two pence','£2','1p'],['5p','five pence','10p','50p'],['20p','twenty pence','2p','10p']].map(british),
    [['£1','one pound','1p','£2'],['£2','two pounds','2p','£1'],['10p','ten pence','£1','1p']].map(british),
    [['£5','five pounds','£10','£50'],['£10','ten pounds','£5','£20'],['£20','twenty pounds','£10','£50'],['£50','fifty pounds','£5','£20']].map(british),
    [[2,5],[20,10],[10,50]].map(bigger),
    [['£5','five pounds','₦5','5p'],['50p','fifty pence','£50','₦50'],['₦20','twenty naira','£20','20p']].map(shop),
  ],
};
