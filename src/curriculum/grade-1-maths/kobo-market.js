const teach=(title,text,scene)=>({title,text,scene});
const split=(total,parts)=>({kind:'split',total,parts,
  prompt:`Let’s find a ${parts===2?'half':'quarter'} of ${total} kobo. How many equal shares do we need?`});
const bundles=(piles,covered=false)=>({kind:'bundles',piles,covered,
  prompt:covered?'Open the bags. Choose two piles that each hold half of 50 kobo.':'Which two piles each hold half of 50 kobo? Choose both.'});

export const shares={
  id:'M11-L068',title:'Split the Kobo Pot',short:'Split the Kobo Pot',type:'kobo-shares',art:['🧸','🪙','🐰'],
  intro:'Let’s share our play money.',model:'Each toy must get the same amount.',
  teaching:[
    teach('Two equal shares','How can two toys share one 10 kobo coin? Keep the coin whole. Tap “Swap 10k” to get two smaller coins.',{swap:true}),
    teach('Four equal shares','Four toys share 8 kobo. Guess how much each toy gets. Tap Share to find out.',{quarter:true}),
    teach('Is it fair?','Bear has 3 kobo. Rabbit has just 1. Tap the extra coin to give it to Rabbit, or drag it to Rabbit.',{fix:true}),
    teach('A bigger pot','How much is half of 50 kobo? Tap “Swap the card”. Count the coins in just one pile.',{large:true}),
  ],
  guided:[split(20,2),split(20,4),bundles([[10,10,5],[10,5],[10,10,5]])],
  check:[split(12,2),split(12,4),bundles([[10,5,5],[10,10,5],[10,5,5,5]])],
  retry:[split(16,2),split(16,4),bundles([[5,10,10],[5,5,5,10],[10,10]],true)],
};

const pair=cost=>({kind:'pair',cost,prompt:`Choose two different things that cost ${cost} kobo together. Tap them or drag them to your basket.`});
const story=(a,b)=>({kind:'story',a,b,prompt:`Tell a shopping story for ${a} kobo plus ${b} kobo. Choose two things to show your story.`});
const change=(cost,paid,back)=>({kind:'change',cost,paid,back,prompt:`Your shopping costs ${cost} kobo. Pay ${paid} kobo. Choose the purse with that much money.`});
const missing=(item,paid,left)=>({kind:'missing',item,paid,left,
  prompt:`You paid ${paid} kobo for the ${item}. You got ${left} kobo back. How much did the ${item} cost?`});
const pencil=['✏️','Pencil',5],book=['📕','Book',10],ball=['⚽','Ball',10],sticker=['⭐','Sticker',5];
const checkout=(goods,want,shopping,changePrompt,offer)=>[
  {kind:'pack',goods,want,prompt:shopping+' Tap each item or drag it to your basket.'},
  {kind:'payNotes',goods,want,prompt:'Pay with a twenty naira note. Tap it or drag it to the till.'},
  {kind:'checkNotes',goods,want,offer,prompt:changePrompt},
];
const fruitShop=checkout([['🍎','Apple',5],book,['🍌','Banana',5]],[0,2],
  'Buy two fruits. Each costs five naira.','You paid twenty naira. How much change should you get?');
const toyShop=checkout([sticker,pencil,ball],[2,0],
  'Buy a ball and a sticker.','You paid twenty naira. The shopkeeper gave you ten naira back. Which note should you get instead?',10);
const newShop=checkout([['🪀','Yo-yo',5],['🚗','Car',5],book],[0,1],
  'Buy two toys. Each costs five naira.','You paid twenty naira. The shopkeeper gave you five naira back. Which note should you get instead?',5);
export const market={
  id:'M11-L114',title:'My Little Market',short:'My Little Market',type:'kobo-market',art:['🍌','🛒','🍊'],
  teaching:[
    teach('Welcome to my stall','Each price tells us how many kobo to pay. The biscuit costs the least. It costs 2 kobo. The car costs 8 kobo. With 7 kobo we need 1 more.',{stall:true}),
    teach('Two ways to spend 7k','Which two things could we buy for 7 kobo? Guess first. Then look at both baskets.',{pairs:true}),
    teach('Tell a shopping story','I buy a pencil for 5 kobo and a biscuit for 2 kobo. I spend 7 kobo. Can you tell the story in your own words?',{story:true}),
    teach('Check your change','I pay 10 kobo for my shopping. It costs 7 kobo. I get 2 kobo back. That only makes 9. Add 1 more kobo. Now my change is 3 kobo.',{change:true}),
    teach('Find the missing price','I had 10 kobo. I have 4 left. Put the 4 aside. Count the other coins. I spent 6 kobo.',{missing:true}),
    teach('Shop with naira','Now our prices are in naira. A pencil costs five naira. A book costs ten naira. Tap “Add to basket” to see how much they cost together.',{naira:[pencil,book]}),
  ],
  intro:'Come and shop with me!',model:'We can buy two things and check our change.',
  guided:[story(3,2),change(5,8,2),pair(7),{kind:'cheap',prompt:'Which item costs the least? Choose it.'},
    {kind:'short',prompt:'The car costs 8 kobo. You have 7 kobo. How much more do you need?'},missing('orange',10,6),...fruitShop],
  check:[pair(8),change(8,10,1),missing('pencil',9,4),story(3,4),...toyShop],
  retry:[pair(6),change(6,9,2),missing('pencil',8,3),story(4,2),...newShop],
};
