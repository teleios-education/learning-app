export const speech = {
  deliver: 'Sort by picture. The big apple and the small apple go to the apple house. The star goes to the star house.',
  label6: 'Count on from five. Five apples are in the first row. One more makes six. I write 6 for this group.',
  lids: 'Which group has more? I match each lid to a cup. Two cups have no lid. There are more cups than lids.',
  fewest: 'Start with the fewest. Six comes first. Each group has one more parcel. Six, seven, eight, nine.',
  most: 'Start with the most. Now each group has one less parcel. Nine, eight, seven, six.',
  sort: 'Sort the parcels by picture. Drag each parcel to its house. Or tap a parcel, then tap its house.',
  selected: 'Find the house with the same picture. Tap that house.',
  houseCount: 'Count the pictures in this house. Choose the number that tells how many parcels are here.',
  compare: 'Which group has more? Look for pictures without a partner. Choose the group with more.',
  up: 'Arrange the house numbers from smallest to biggest. Tap a number or drag it to the yellow house.',
  down: 'Arrange the house numbers from biggest to smallest. Tap a number or drag it to the yellow house.',
  write: 'Count each group of parcels. Write the number below it. Then tap Check.',
  tied: 'One bundle holds ten sticks. I tie five sticks and five more sticks together. There are still ten sticks.',
  left: 'Tens. I put the bundle on the left. I write 1 because I have one bundle.',
  noneLoose: 'Ones. Loose sticks go on the right. I have no loose sticks, so I write 0. Together the digits say ten.',
  extra: 'Make eleven. I keep the bundle and add one loose stick. Ten and one make eleven. The last digit changes to 1.',
  twoMore: 'Make twelve. I add one more stick. Now I have one bundle and two loose sticks. I write 12.',
  side: 'What changed? The first digit stays the same. We always have one bundle. The last digit tells us how many loose sticks we have.',
  trade: 'Make one bundle. Tap Tie ten sticks together.',
  tens: 'How many bundles do you see? Choose a number in the Tens box.',
  ones: 'How many loose sticks do you see? Choose a number in the Ones box.',
  emptyOnes: 'There are no loose sticks. Choose zero in the Ones box.',
  plus: 'Make eleven sticks. Tap Add 1 stick.',
  ready: 'You have eleven sticks. Tap Check my sticks.',
  minus: 'You have one stick too many. Tap Remove 1 stick.',
  shop10: 'The shop needs ten sticks. When you have ten, tap Check my sticks.',
  shop11: 'The shop needs eleven sticks. When you have eleven, tap Check my sticks.',
  shop12: 'The shop needs twelve sticks. When you have twelve, tap Check my sticks.',
  reviewOrder: 'Which group comes first from smallest to biggest, 8, 6 or 9?',
  reviewShop: 'One bundle holds ten sticks. I add two loose sticks. How many sticks do I have now?',
};

export const shopNarration = Object.fromEntries(Object.entries(speech).map(([id, text]) => [text, {
  cedar: `g1-m02-early-${id}.m4a`, marin: `g1-m02-early-marin-${id}.m4a`,
}]));

function teach(scene) {
  const spoken = speech[scene];
  const end = spoken.search(/[.?]/);
  return { scene, spoken, title: spoken.slice(0, end + Number(spoken[end] === '?')), text: spoken.slice(end + 2) };
}

function delivery(a, first, b, second) {
  const items = [];
  for (let i = 0; i < Math.max(first, second); i++) {
    if (i < first) items.push(a);
    if (i < second) items.push(b);
  }
  return items;
}

const compare = (top, bottom) => ({ activityType: 'compare-deliveries', top, bottom });
export const depot = {
  id: 'M02-L041', title: 'Parcel Sorting Depot', short: 'Sort and order 6–9', art: ['📦', '🏠', '🏷️'],
  type: 'parcel-depot', speech, intro: speech.deliver, model: speech.label6, narration: speech.deliver,
  replayStep: true,
  teaching: [
    {...teach('deliver'),text:'Big or small, both apples go to the apple house. The star goes to the star house.'},
    {...teach('label6'),text:'Each house already has 5 parcels. Start at 5. One more makes 6.'},
    {scene:'hats',title:'A hat for each child',text:'Watch me give each of the 6 children a hat. We have 8 hats.'},
    {...teach('fewest'),text:'Start with 6 parcels. Add one each time to make 7, then 8, then 9.'},
    {...teach('most'),text:'Start with 9 parcels. Take one away each time to make 8, then 7, then 6.'},
  ],
  guided: [
    delivery('apple',6,'star',7), compare(['🍎','Apples',6], ['⭐','Stars',7]),
    { numbers: [7,6] }, { numbers: [6,7], reverse: true },
  ],
  check: [
    delivery('shell',7,'bear',9), delivery('kite',8,'car',6),
    compare(['🪁','Kites',8], ['🚗','Cars',6]),
    { activityType:'parcel-address', loads:[7,9,6,8] },
    { numbers: [8,6,9,7] }, { numbers: [7,9,6,8], reverse: true },
  ],
  retry: [
    delivery('star',9,'car',7), delivery('apple',6,'bear',8),
    compare(['🧒','Children',6], ['🧢','Hats',8]),
    { activityType:'parcel-address', loads:[9,6,8,7] },
    { numbers: [7,9,6,8] }, { numbers: [8,6,9,7], reverse: true },
  ],
};

export const shop = {
  id: 'M02-L042', title: 'Bundle of Ten', short: 'Trade and build 10–12', art: ['🪵','🔟','🏪'],
  type: 'bundle-ten', speech, intro: speech.tied, model: speech.noneLoose, narration: speech.tied,
  replayStep: true,
  teaching: [
    {...teach('tied'), text:'Count the sticks with me. Watch the green ribbon tie them together.'},
    {...teach('left'), title:'Tens', text:'The Tens box holds bundles of 10 sticks. We have one bundle, so we write 1.'},
    {...teach('noneLoose'), title:'Ones', text:'Loose sticks are sticks outside the bundle. We have none, so we write 0.'},
    {scene:'change', title:'Watch the Ones box', text:'Add one stick at a time. Then take them away. The bundle stays still.'},
    {...teach('side'), text:'Each group has one bundle. The number on the right tells us how many loose sticks there are.'},
  ],
  guided: [{count:10, tie:true}, {count:11, predict:true}, {count:12, startLoose:1, picture:true}],
  check: [
    {count:10, startLoose:2, customer:'Tobi', order:'a toy ladder'},
    {count:12, startLoose:0, pack:true, customer:'Ada', order:'a toy fence'},
    {count:11, startLoose:2, takeAway:true, customer:'Bola', order:'a toy bridge'},
  ],
  retry: [
    {count:10, startLoose:1, customer:'Efe', order:'a toy gate'},
    {count:12, startLoose:1, customer:'Ayo', order:'a toy house'},
    {count:11, startLoose:0, customer:'Zara', order:'a toy raft'},
  ],
};
