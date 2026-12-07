const story = (kind, a, b, text, icon) => ({ kind, a, b, text, icon });
const picnic = (kind, item, amounts, goal) => ({ kind, item, amounts, goal });

export const m16 = [
  {
    id: 'M16-L078', title: 'Choose a Maths Model', short: 'Show your thinking with pictures', art: ['🟠', '🧸', '✏️'],
    intro: 'Pick something that helps you see the maths. Then use it to answer and show how you know.',
    model: 'A counter can stand for one toy. Put 3 counters with 2 more to show 5 toys. To compare two groups, draw the toys in pairs and look for the ones without a partner.',
    type: 'maths-model',
    guided: [
      story('join', 3, 2, 'There are 3 ducks in the pond. 2 more join. How many ducks are there now?', '🦆'),
      story('compare', 6, 4, 'Ada has 6 shells. Tobi has 4. How many more shells does Ada have? Show the matching pairs.', '🐚'),
      story('line', 7, 3, 'A frog starts on stone 7 and hops back 3 stones. Where does it land? Show the hops.', '🐸'),
      story('rows', 3, 2, 'A baker makes 3 rows of 2 buns. How many buns altogether? Show the rows.', '🧁'),
      story('frame', 6, 10, 'A tray holds 10 berries. It has 6. How many more berries will fill it? Show the empty spaces.', '🫐'),
      story('share', 8, 2, 'Share 8 berries between 2 guests. How many does each get? Show both shares.', '🍓'),
    ],
    check: [
      story('join', 4, 3, '4 toy cars are parked. 3 more arrive. How many are parked now?', '🚗'),
      story('compare', 7, 5, 'One pouch has 7 buttons. Another has 5. How many more are in the first pouch? Show the matching pairs.', '🔵'),
      story('share', 12, 3, 'Share 12 strawberries among 3 guests. How many does each get? Show all the shares.', '🍓'),
    ],
    retry: [
      story('join', 2, 6, '2 ducks are swimming. 6 more join. How many are swimming now?', '🦆'),
      story('compare', 8, 5, 'One plate has 8 crackers. Another has 5. How many more are on the first plate? Show the matching pairs.', '🍪'),
      story('share', 10, 2, 'Share 10 grapes between 2 guests. How many does each get? Show both shares.', '🍇'),
    ],
  },
  {
    id: 'M16-L079', title: 'Plan a Toy Picnic', short: 'Measure and explain what fits', art: ['🧺', '🧸', '📏'],
    intro: 'Get the toy picnic ready. Pick what to measure with, write down what you find, and use it to make a choice.',
    model: 'Measure two ribbons with blocks of the same size, with no gaps. A table 5 blocks long needs a ribbon that is 5 blocks long to fit exactly.',
    type: 'picnic-measure',
    guided: [
      picnic('length', 'ribbon', [3, 5], 5), picnic('weight', 'parcel', [4, 2], 'lighter'),
      picnic('liquid', 'cup', [5, 3], 'holds more'), picnic('time', 'activity', [3, 6], 'takes less time'),
    ],
    check: [
      picnic('length', 'ribbon', [6, 4], 4), picnic('weight', 'parcel', [2, 5], 'lighter'),
      picnic('liquid', 'cup', [3, 5], 'holds more'), picnic('time', 'activity', [5, 3], 'takes less time'),
    ],
    retry: [
      picnic('length', 'ribbon', [3, 7], 7), picnic('weight', 'parcel', [4, 3], 'lighter'),
      picnic('liquid', 'cup', [4, 2], 'holds more'), picnic('time', 'activity', [2, 4], 'takes less time'),
    ],
  },
];
