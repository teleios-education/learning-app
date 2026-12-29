const teach=(title,text,scene)=>({title,text,scene});
const car={icon:'🚗',name:'Car',price:8};
const toy={icon:'🧸',name:'Bear',price:6};
function wallets(item,amounts){
  return amounts.map(amount=>({...item,amount,kind:'budget',
    prompt:`The ${item.name.toLowerCase()} costs ${item.price} kobo. You have ${amount} kobo. Can you pay? Choose what happens.`}));
}

const noteWallet=(name,icon,price,amount)=>({name,icon,price,amount,naira:true,kind:'budget',
  prompt:`The ${name.toLowerCase()} costs ${price} naira. You have ${amount} naira. Choose what happens if you try to buy it.`});
const noteSale=(name,icon,price,paid,offer)=>({name,icon,price,paid,offer,naira:true,kind:offer?'fix':'give',
  prompt:`The ${name.toLowerCase()} costs ${price} naira. You pay ${paid} naira. `+
    (offer?`The shopkeeper gives you ${offer} naira back. Replace it with the right change.`:'How much change should you get?')});

export const enough={
  id:'M11-L113',title:'Do I Have Enough?',short:'Do I Have Enough?',type:'kobo-change',art:['🚗','👛','🪙'],
  intro:'Can we buy the car?',model:'Put one play coin in each space. Each coin is worth 1 kobo.',
  teaching:[
    teach('Can we buy the car?','The car costs 8 kobo. Each play coin is worth 1 kobo. Try each wallet. Guess if you can pay before you tap it.',{...car,preview:[5,8,10]}),
    teach('We need more','We have 5 kobo. Look at the 3 empty spaces. Count on as you fill them. Six, seven, eight! We need 3 more kobo.',{...car,fill:5}),
    teach('Just enough','We have 8 kobo. Each space has a coin. We can pay for the car. We have nothing left.',{...car,amount:8}),
    teach('Money left over','We have 10 kobo. We use 8 to buy the car. The 2 coins outside the spaces are ours to keep.',{...car,amount:10}),
    teach('Five more naira','The toy costs fifteen naira. You have ten naira. Tap Add ₦5. Now you have just enough.',{name:'Toy',icon:'🪀',price:15,naira:true,example:'short'}),
    teach('Five naira left','This time you have twenty naira. Guess how much you will have left. Tap Pay to see.',{name:'Toy',icon:'🪀',price:15,naira:true,example:'spare'}),
  ],
  guided:[...wallets({icon:'⚽',name:'Ball',price:7},[5,7,10]),
    ...[5,10,15].map(n=>noteWallet('Ball','⚽',10,n))],
  check:[...wallets({icon:'📕',name:'Book',price:9},[9,6,10]),
    ...[20,5,15].map(n=>noteWallet('Book','📕',15,n))],
  retry:[...wallets(toy,[6,4,8]),
    noteWallet('Toy','🪀',10,15),noteWallet('Toy','🪀',20,10),noteWallet('Kite','🪁',20,20)],
};

const sale=(name,icon,price,paid,offer)=>({name,icon,price,paid,offer,kind:offer===undefined?'give':'fix',
  prompt:offer===undefined?
    `The ${name} costs ${price} kobo. I pay ${paid} kobo. How much change do I get?`:
    `The ${name} costs ${price} kobo. I pay ${paid} kobo. The shopkeeper gives me ${offer} kobo back. Fix the change.`});
export const changeCounter={
  id:'M11-L067',title:'Little Change Counter',short:'Little Change Counter',type:'kobo-change',art:['🧸','🪙','🧾'],
  intro:'Let’s play shop.',model:'When you pay too much, the shopkeeper gives you money back. We call it change.',
  teaching:[
    teach('What is change?','I pay 10 kobo for a bear. The shop keeps 6 kobo. Guess how much I get back. Tap “Pay” to see my change.',{...toy,pay:true}),
    teach('Count the jumps','Start at 6. Count up to 10. Say 7, 8, 9, 10. That is 4 jumps. I get 4 kobo back.',{...toy,jumps:true}),
    teach('Check the change','Add the price and the change. They should make 10 kobo. The shopkeeper gave me just 3 kobo. That makes 9. Tap “Add 1k” to fix it.',{...toy,fix:true}),
    teach('Nothing to give back','This ball costs 5 kobo. I pay 5 kobo. The shop keeps all 5 coins. My change is zero.',{name:'Ball',icon:'⚽',price:5,exact:true}),
    teach('Pay with a note','The ball costs fifteen naira. You pay twenty naira. Tap Pay to see how much the shop keeps and what you get back.',{name:'Ball',icon:'⚽',price:15,naira:true,example:'pay'}),
    teach('Too much change','You paid twenty naira. The shopkeeper gives you ten naira back. Fifteen and ten make twenty-five. That is too much! Tap Give ₦5 instead.',{name:'Ball',icon:'⚽',price:15,naira:true,example:'fix'}),
  ],
  guided:[sale('toy','🪀',5,8),sale('ball','⚽',7,10,2),sale('kite','🪁',5,5),
    noteSale('Pen','🖊️',5,10),noteSale('Pen','🖊️',5,5)],
  check:[sale('book','📕',4,9),sale('car','🚗',8,10,3),sale('drum','🥁',6,6),noteSale('Bag','👜',10,20,5)],
  retry:[sale('apple','🍎',3,7),sale('cup','🥤',7,9,1),sale('pear','🍐',4,4),noteSale('Toy','🪀',15,20,10)],
};
