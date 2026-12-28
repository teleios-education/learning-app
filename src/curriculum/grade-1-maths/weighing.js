const pair = (first,second,compare) => ({ kind:'mass', objects:[first,second], compare });
const match = (count,sets) => ({ activityType:'weighing', kind:'match', count, sets });
const explain = (item,count,reason) => ({ activityType:'weighing', kind:'units', item, count, reason });

export const parcelBalance = {
  id:'M09-L059', title:'Parcel Balance', short:'Parcel Balance', art:['📦','⚖️','🟦'],
  intro:'Help Ada weigh the parcels in her shop.',
  model:'The heavier side goes down. When the two sides are level, count the blocks.',
  type:'measure-lab',
  teaching:[
    {scene:'empty',title:'Help Ada label a book',text:'Both pans are empty and level. How many blocks will weigh as much as the book?'},
    {scene:'low',title:'Start with two blocks',text:'The book goes down. It is heavier than 2 blocks. I need more blocks.'},
    {scene:'extra',title:'One too many!',text:'Now I have 5 blocks. The blocks go down. They are heavier than the book. I will take one block off.'},
    {scene:'level',title:'Write the label',text:'Both pans are level. I count 1, 2, 3, 4. The book weighs as much as 4 blue blocks.'},
    {scene:'mixed',title:'Do the blocks match?',text:'Oops! A yellow block weighs less than a blue one. I must use blocks that all weigh the same for each label.'},
    {scene:'change',title:'The same book',text:'I swap all the blue blocks for lighter yellow blocks. Now it takes 8 yellow blocks to balance the same book. The book has not changed.'},
    {scene:'pair',title:'Which parcel is lighter?',text:'I use blue blocks for both parcels. The socks need 2. The book needs 4. The socks are lighter because they need fewer blocks.'},
  ],
  guided:[
    match(3,['mixed','blue']),
    pair(['🧦','Socks',3],['📚','Books',5],'lighter'),
    explain(['📕','Book'],4,0),
  ],
  check:[
    pair(['🚗','Toy car',6],['🧢','Hat',2],'heavier'),
    match(4,['yellow','mixed']),
    explain(['🧸','Bear'],3,1),
  ],
  retry:[
    pair(['🧤','Gloves',4],['🥫','Tin',7],'heavier'),
    match(5,['mixed','blue']),
    explain(['🪀','Yo-yo'],2,0),
  ],
};

export const exampleParcels = [['📦','Big box',2],['📕','Book',5],['🚗','Toy car',3]];
const delivery = (objects,reason) => ['read','pack','lightest','heaviest','why'].map(kind=>({kind,objects,reason}));
export const weighingChallenge = {
  id:'M09-L105', type:'weighing', title:'The Weighing Challenge', short:'The Weighing Challenge', art:['🎒','📦','⚖️'],
  intro:'Help Ada pack three parcels.', model:'Start with the lightest parcel. It needs the fewest blocks.',
  teaching:[
    {scene:'guess',title:'Which is heaviest?',text:'I think the big box is heaviest. What do you think? Let’s check with the same blue blocks.'},
    {scene:'read',title:'Count the blocks',text:'All three balances are level. The box needs 2 blocks. The book needs 5. The toy car needs 3. I put a label on each parcel.'},
    {scene:'first',title:'Which goes in first?',text:'Ada packs the lightest parcel first. The box needs only 2 blocks. That is the fewest. The big box is the lightest!'},
    {scene:'pack',title:'Pack from lightest to heaviest',text:'The toy car needs 3 blocks. It goes next. The book needs 5, so it goes last. I packed 2, then 3, then 5.'},
    {scene:'why',title:'Check my guess',text:'I guessed the big box. But the book needed the most blocks. The book is heaviest. A big box can be light.'},
  ],
  guided:delivery([['🧸','Bear',4],['📕','Book',6],['🧢','Cap',3]],0),
  check:delivery([['🥫','Tin',7],['🧦','Socks',2],['🚂','Train',5]],1),
  retry:delivery([['🎁','Gift',6],['🎳','Ball',8],['🧤','Gloves',4]],0),
};
