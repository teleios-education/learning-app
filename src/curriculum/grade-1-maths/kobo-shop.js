const teach=(title,text,scene)=>({title,text,scene});
const item=(icon,name,price)=>({icon,name,price});
const pencil=item('✏️','Pencil',10),ruler=item('📏','Ruler',5);
const apple=item('🍎','Apple',3),pear=item('🍐','Pear',6),melon=item('🍉','Melon',8);
const read=(coins,options)=>({kind:'read',coins,options,prompt:'How much is in the wallet? Choose the matching price.'});
const pay=(items,help=false,options)=>({kind:'pay',items,help,options,prompt:items.length===1?
  'Pay exactly '+items[0].price+' kobo for the '+items[0].name.toLowerCase()+'.':
  'Add the two prices. How much do both items cost together?'});
const compare=(goal,wallets)=>({kind:'compare',goal,wallets,prompt:goal==='equal'?
  'Which two wallets have the same amount of money? Choose both.':
  'Who has the '+goal+' money? Choose a wallet.'});
const order=items=>({kind:'order',items,prompt:'Arrange the prices from cheapest to most expensive. Tap a price or drag it to the next space.'});
const gap=(low,high,options)=>({kind:'gap',low,high,options,
  prompt:'How much cheaper is the '+low.name.toLowerCase()+' than the '+high.name.toLowerCase()+'?'});

const notePayment=(product,rule,prompt)=>({kind:'note-payment',product,rule,prompt});
const largeNote=(value,choices,back=false,faces=[],classic=false)=>({
  kind:'note',value,choices,back,faces,classic,select:true,match:faces.length>0,
  prompt:'Find the '+({200:'two hundred',500:'five hundred',1000:'one thousand'})[value]+' naira note. Tap its picture.',
});

export const till={
  id:'M11-L066',title:'The Money Till',short:'The Money Till',type:'kobo-shop',art:['✏️','🪙','🏪'],
  intro:'Come to our play shop.',model:'We put the money we pay in a box called a till.',
  teaching:[
    teach('Welcome to the shop','A till is a box for money. We use play coins. The 5 kobo coin is from long ago. Each price tag tells us what to pay.',{items:[pencil,ruler],till:[]}),
    teach('How much for both?','The pencil costs 10 kobo. The ruler costs 5 kobo. Guess how much they cost together. Choose a price to open the till.',{items:[pencil,ruler],guess:[10,15,20]}),
    teach('Count on from 10','Start at 10. Count on 5 more. Say 11, 12, 13, 14, 15. We pay 15 kobo for both items.',{items:[pencil,ruler],till:[10,5],steps:[10,15]}),
    teach('One coin too many','We need 15 kobo. We put 16 kobo in the till. Tap the extra 1 kobo coin to take it out.',{items:[pencil,ruler],extra:true}),
    teach('A bigger order','Two 10 kobo coins make 20 kobo. Add 5 more. We have 25 kobo. That is exactly enough for the book and the pencil.',{items:[item('📕','Book',15),pencil],till:[10,10,5]}),
    teach('Pay with notes','The till is empty. The toy costs fifteen naira. Tap Pay to put in ten naira and five naira. That makes fifteen naira.',{product:item('🪀','Toy',15),demo:[10,5]}),
    teach('Two ways to pay','A kite costs twenty naira. One twenty pays for it. Tap Swap. Two tens pay for it too.',{product:item('🪁','Kite',20),demo:[10,10],exchange:true}),
  ],
  guided:[read([5,5],[5,10,15]),pay([item('🪁','Kite',11)],true),pay([item('🧸','Bear',21)],true),
    pay([item('⚽','Ball',8),item('🧢','Cap',5)],true,[13,12,15]),
    notePayment(pencil,'fives','Pay ten naira for the pencil. Use two five naira notes.'),
    notePayment(item('⚽','Ball',15),'different','Pay fifteen naira for the ball. Then try another way.')],
  check:[read([10,5,1],[15,11,16]),pay([item('🚗','Car',15),item('🥁','Drum',10)],false,[20,25,15]),
    notePayment(item('🧸','Bear',20),'single','Pay twenty naira for the bear. Use just one note.')],
  retry:[read([1,10,1],[12,11,20]),pay([item('🧃','Juice',8),item('🥪','Sandwich',10)],false,[10,20,18]),
    notePayment(item('📏','Ruler',10),'single','Pay ten naira for the ruler. Use just one note.')],
};

const compareSet=[[10],[1,1,1],[5,5]];
const practiceSet=[[5,5],[10,5],[5]];
export const wallets={
  id:'M11-L112',title:'Whose Wallet Has More?',short:'Whose Wallet Has More?',type:'kobo-shop',art:['👛','🪙','👛'],
  intro:'Compare the money in the wallets.',model:'Count how much the coins are worth.',
  teaching:[
    teach('Ada or Tobi?','Ada has two 10 kobo coins. Tobi has three 5 kobo coins. Who do you think has more money? Choose a name to check.',{predict:true}),
    teach('Count the money','Ada has 20 kobo. Tobi has 15 kobo. Ada has more money, even though Tobi has more coins.',{wallets:[[10,10],[5,5,5]]}),
    teach('Can they be equal?','Both have 10 kobo. Tap Swap to trade Tobi’s 10 kobo coin for two 5 kobo coins. Does he still have as much as Ada?',{trade:true}),
    teach('Most and least','Most means the biggest amount. Least means the smallest amount. Here Ada has the most and Bisi has the least.',{wallets:[[10,5,5],[10],[5]]}),
    teach('Compare the prices','Cheaper means it costs less. The ball costs 5 kobo. The car costs 8 kobo. The ball is cheaper. The car is more expensive.',{items:[item('⚽','Ball',5),item('🚗','Car',8)]}),
    teach('How much cheaper?','Start at 5. Count the jumps to 8. One, two, three! The ball is 3 kobo cheaper than the car.',{items:[item('⚽','Ball',5),item('🚗','Car',8)],steps:[5,8]}),
    teach('Arrange the prices','Start with the cheapest toy. Put the next price after it. The most expensive toy goes last.',{items:[item('🪀','Yo-yo',3),item('⚽','Ball',5),item('🚗','Car',8)]}),
    teach('Two hundred naira','Now look at notes. This is two hundred naira. Find the 2 with two zeros. Tap Turn over. Find 200 again.',{notes:[200]}),
    teach('Five hundred naira','A 5 with two zeros means five hundred. Tap Other design. The colour changes. The value stays the same.',{notes:[500]}),
    teach('One thousand naira','Find the 1 with three zeros. We can write 1000 or 1,000. Both mean one thousand. Turn the note over to find the same number.',{notes:[1000]}),
  ],
  guided:[compare('most',practiceSet),compare('least',practiceSet),compare('equal',[[5,5],[10,5],[10]]),
    order([item('🍇','Grapes',7),item('🍌','Banana',2),item('🍊','Orange',4)]),
    gap(item('🍌','Banana',2),item('🍊','Orange',4),[4,2,3]),
    largeNote(200,[20,200],false,[200,20]),largeNote(500,[500,50],true),largeNote(1000,[100,1000])],
  check:[compare('most',[[5,1],[10,10],[5,5,5]]),compare('equal',compareSet),compare('least',compareSet),
    order([pear,melon,apple]),gap(apple,melon,[3,8,5]),
    largeNote(500,[1000,200,500],false,[500,1000,200]),largeNote(1000,[1000,500,200],true,[200,1000,500]),
    largeNote(200,[500,200,1000],false,[1000,500,200])],
  retry:[compare('most',[[5],[1,1,1,1]]),compare('equal',[[5],[1,1,1,1,1],[10]]),compare('least',[[1,1,1,1],[5]]),
    order([item('🥛','Milk',9),item('🍞','Bread',4),item('🥚','Egg',7)]),
    gap(item('🍞','Bread',4),item('🥚','Egg',7),[3,4,7]),
    largeNote(500,[500,200,1000],true,[200,500,1000],true),largeNote(1000,[500,200,1000],false,[1000,500,200],true),
    largeNote(200,[200,1000,500],true,[500,200,1000],true)],
};
