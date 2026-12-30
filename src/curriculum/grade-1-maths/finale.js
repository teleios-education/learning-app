const step=(title,text,scene)=>({title,text,scene});
const round=(kind,a,b,c)=>({kind,a,b,c});
const shopping=(first,second,purse,price,paid,coins,cost,given,returned,compareWith=second)=>[
  round('cheaper',first,compareWith),round('pay',first,second),round('short',purse,first+second),
  round('change',price,paid),round('coins',coins),round('refund',cost,given,returned)
];
export const shop={
  id:'M16-L127',title:'The Shopping Challenge',short:'The Shopping Challenge',type:'market-mission',art:['🍊','🍌','🛍️'],
  intro:'Come to our pretend fruit shop.',model:'Read the price tags. Check what you pay and what you get back.',
  teaching:[
    step('Read the price tags','These are pretend prices. The orange costs 5 naira. The banana costs 10 naira. Which costs less?','cheap'),
    step('Buy both fruits','Put the two prices together. I need 5 naira for the orange and 10 naira for the banana. Can I pay with two notes?','pay'),
    step('Do I have enough?','Both fruits cost 15 naira. I have 10 naira. How much more do I need? Count up from 10 to 15.','short'),
    step('Check my change','I pay 10 naira for a 5 naira orange. The money I get back is my change. The price and my change must make 10 naira.','change'),
    step('Try the kobo shop','Put the notes away. We only use play coins here. The little k means kobo. How much do 20 kobo and 5 kobo make together?','coins'),
    step('Is the change right?','I pay 10 kobo for a 6 kobo sticker. I get 3 kobo back. That makes only 9 kobo. How can we fix it?','refund')
  ],
  guided:shopping(10,5,10,15,20,15,8,10,3,15),
  check:shopping(5,15,15,10,20,20,7,10,2),
  retry:shopping(10,5,5,5,10,25,5,9,3)
};
const party=(guests,seats,row,votes,price,paid,pattern,turn,steps,hour,parts,have,total,square=false)=>[
  round('guests',guests),round('chairs',seats,row),round('votes',...votes),round('flags',price,paid),
  round('pattern',...pattern),round('route',turn,steps),round('time',hour),round('cake',parts,square),round('missing',have,total)
];
export const adventure={
  id:'M16-L128',title:'My Big Maths Adventure',short:'My Big Maths Adventure',type:'party-mission',
  art:['🎈','🎂','🎁'],saveMissions:true,
  intro:'Let’s plan a birthday party!',model:'Help with the guests, the food and the games. Show how you know.',
  teaching:[
    step('Count our guests','10 friends sit together. Two more come in. One group of 10 and 2 more make 12.','guests'),
    step('Find a seat','6 friends need chairs. I make 2 rows of 3. That makes 6 seats. What if one more friend comes?','chairs'),
    step('Choose a snack','Each dot means one vote. Four friends chose pears. Two chose mangoes. The fruit picture is a label. Do we count it too?','votes'),
    step('Buy the flags','Each flag costs 5 naira. I buy 2 flags. That costs 10 naira. If I pay 15 naira, how much comes back?','flags'),
    step('Hang the shapes','My flags go circle, triangle, circle, triangle. The same two shapes repeat. Which shape comes next?','pattern'),
    step('Deliver the gift','The arrow points up. Turn a quarter to the right. Now it points right. Move one square to deliver the gift.','route'),
    step('Set the clock','At 2 o’clock the long hand points to 12. Move it halfway round to 6. The short hand moves halfway from 2 to 3. Now it is half past 2.','time'),
    step('Cut the cake','Two equal pieces make halves. Cut each half in half again. How many equal pieces will we have?','cake'),
    step('Find the balloons','We need 6 balloons. We have 4. Count the empty spaces. How many more do we need?','missing')
  ],
  guided:party(14,8,2,[5,3],15,15,['square','circle'],-1,1,2,4,5,8,true),
  check:party(16,12,4,[6,4],15,20,['triangle','square'],1,2,3,4,7,11),
  retry:party(13,9,3,[3,6],10,20,['circle','square'],-1,2,5,2,6,10)
};
