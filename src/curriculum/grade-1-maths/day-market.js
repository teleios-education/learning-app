const sequence = (events, order, story) => ({ kind: 'sequence', events, order, story });
const part = (event, right) => ({ kind: 'part', event, right });
const day = [
  ['🥣', 'Breakfast', 'Ada eats breakfast after waking up.'],
  ['🚶🏾‍♀️', 'Walk after lunch', 'Ada takes a walk just after lunch.'],
  ['🍲', 'Supper', 'Ada eats supper as the sun goes down.'],
  ['🛏️', 'Bedtime', 'Ada goes to bed when the stars are out.'],
];

export const dayAdventure = {
  id: 'M08-L036', title: 'My Day Adventure', short: 'My Day Adventure',
  type: 'day-adventure', art: ['🌅', '🕒', '🌙'],
  intro: 'What happens first in Ada’s day?',
  model: 'Ada wakes up in the morning. She eats lunch later. She goes to bed at night.',
  teaching: [
    { scene: 'morning', title: 'Morning', text: 'The sun comes up. Ada wakes up. First she gets out of bed. Then she eats breakfast.' },
    { scene: 'clock', title: 'Breakfast time', text: 'Ada eats breakfast at 8 o’clock in the morning. This is what her clock looks like.' },
    { scene: 'afternoon', title: 'Afternoon', text: 'Ada has lunch. After lunch, she plays outside. Now it is afternoon.' },
    { scene: 'evening', title: 'Evening', text: 'The sun is going down. It is evening. Ada eats supper. What comes next?' },
    { scene: 'night', title: 'Night', text: 'It is dark. Ada puts on her pyjamas. She listens to a story before she goes to sleep.' },
    { scene: 'order', title: 'First, next and last', text: 'Does Ada go to sleep before her story? No. First she puts on her pyjamas. Next comes her story. Last, she goes to sleep.' },
  ],
  guided: [
    sequence([['📖','Story'],['😴','Sleep'],['👕','Pyjamas']], [2,0,1], 'Help Ada get ready for bed.'),
    part(['🛝','Play','Ada plays outside just after lunch.'], 1),
  ],
  check: [
    sequence([day[2],day[0],day[3],day[1]], [1,3,0,2], 'Plan Ada’s day.'),
    part(day[2], 2), part(day[0], 0), part(day[3], 3), part(day[1], 1),
  ],
  retry: [
    sequence([['😴','Sleep'],['⚽','Play after lunch'],['🌅','Wake up'],['🌇','Watch the sunset']], [2,1,3,0], 'Plan Tomi’s day.'),
    part(['🌇','Sunset','Tomi watches the sun go down before it gets dark.'], 2),
    part(['🪥','Brush teeth','Tomi brushes his teeth just after sunrise.'], 0),
    part(['🌙','Moonlight','Tomi is asleep. The stars shine outside.'], 3),
    part(['🎨','Paint','Lunch is over. Tomi paints until supper.'], 1),
  ],
};

const coin = (value, product) => ({ kind: 'coin', value, product, pence: value === 5 });
const pay = (value, product, pence = false) => ({ kind: 'pay', value, product, pence });

export const miniMarket = {
  id: 'M08-L037', title: 'Home Mini-Market', short: 'Home Mini-Market',
  type: 'home-money', art: ['🪙', '🛒', '🍌'],
  intro: 'Help Ada pay for a toy.',
  model: 'Read the numbers on the coins. Add their values to match the price.',
  teaching: [
    { scene: 'pence', title: 'Meet the play coins', text: 'The little p tells us we are using pence. Here are one penny, two pence and five pence. Look at each number.' },
    { scene: 'same', title: 'Two ways to make 2p', text: 'One penny and one more penny make two pence. I can swap them for one 2p coin.' },
    { scene: 'short', title: 'Can I buy the toy?', text: 'The toy costs 5p. I have three 1p coins. That makes 3p. How much more do I need?' },
    { scene: 'paid', title: 'Add 2p', text: 'I add a 2p coin. I count on from 3. Four, five! My 4 coins are worth 5p. Now I can pay.' },
    { scene: 'naira', title: 'A new shop in Nigeria', text: 'The ₦ sign means naira. A two-naira coin and a one-naira coin make three naira. I use only naira here.' },
    { scene: 'pounds', title: 'A shop with pounds', text: 'The £ sign means pounds. Two pounds and one pound make three pounds. Choose one set of coins at a time.' },
  ],
  guided: [coin(1), coin(2), pay(3, ['🍌','Banana']), coin(5, ['🧸','Teddy'])],
  check: [coin(2, ['🍎','Apple']), pay(4, ['✏️','Pencil']), pay(7, ['🚗','Toy car'], true)],
  retry: [coin(1, ['🍊','Orange']), pay(5, ['📕','Storybook']), pay(6, ['🪁','Kite'], true)],
};
