// The sequence and IDs follow the curriculum workbook.
export const units = [
  { id: 'M01', title: 'Counting & sorting' },
  { id: 'M02', title: 'Zero and numbers 1–10', celebration: 'You found zero, filled a ten-frame, and practised writing numbers from 0 to 10!' },
  { id: 'M03', title: 'Numbers to 20', celebration: 'You made teen numbers, compared groups, and found your way along the number line to 20!' },
  { id: 'M04', title: 'Counting, place value and patterns to 100', celebration: 'You counted to 100, built numbers with tens and ones, and spotted repeating patterns!' },
  { id: 'M05', title: 'Addition' },
  { id: 'M06', title: 'Subtraction and missing numbers' },
  { id: 'M07', title: 'Groups, sharing and fractions' },
  { id: 'M08', title: 'Measurement, time and money' },
];

// Each line is a pen stroke in a 100 × 100 drawing area.
export const digitStrokes = {
  0: [[[50, 15], [33, 18], [24, 35], [22, 53], [25, 72], [35, 83], [50, 87], [65, 83], [75, 72], [78, 53], [76, 35], [67, 18], [50, 15]]],
  1: [[[32, 30], [51, 15], [51, 86]]],
  2: [[[26, 29], [35, 18], [50, 14], [64, 18], [73, 28], [72, 39], [62, 52], [26, 85], [77, 85]]],
  3: [[[28, 22], [45, 15], [62, 17], [71, 27], [68, 38], [55, 48], [45, 49], [60, 51], [73, 62], [73, 74], [64, 83], [47, 87], [28, 80]]],
  4: [[[61, 16], [25, 62], [78, 62]], [[61, 16], [61, 87]]],
  5: [
    [[34, 16], [29, 48], [48, 44], [64, 48], [73, 60], [72, 73], [62, 83], [47, 87], [28, 81]],
    [[34, 16], [72, 16]],
  ],
  6: [[[70, 18], [55, 15], [39, 23], [28, 39], [24, 60], [29, 76], [43, 85], [59, 85], [73, 76], [76, 62], [71, 50], [58, 45], [43, 46], [29, 54]]],
  7: [[[23, 16], [78, 16], [46, 86]]],
  8: [[[50, 48], [32, 37], [30, 26], [37, 17], [50, 14], [64, 17], [71, 26], [69, 37], [50, 48], [31, 59], [26, 71], [34, 83], [50, 87], [66, 83], [74, 71], [69, 59], [50, 48]]],
  9: [[[71, 47], [58, 55], [43, 54], [30, 47], [25, 34], [29, 23], [42, 15], [58, 15], [71, 23], [76, 39], [73, 59], [62, 75], [45, 85], [30, 83]]],
};

export const toys = {
  bear: { icon: '🧸', label: 'bear', plural: 'bears' },
  car: { icon: '🚗', label: 'car', plural: 'cars' },
  apple: { icon: '🍎', label: 'apple', plural: 'apples' },
  banana: { icon: '🍌', label: 'banana', plural: 'bananas' },
  star: { icon: '⭐', label: 'star', plural: 'stars' },
  shell: { icon: '🐚', label: 'shell', plural: 'shells' },
  kite: { icon: '🪁', label: 'kite', plural: 'kites' },
};

function missingStep(path, count, options, clue) {
  return { path, count, options, clue };
}

function neighbour(number, direction, options) {
  const count = number + direction;
  const path = Array.from({ length: 5 }, (_, i) => number + i - 2)
    .filter(n => n >= 0 && n <= 100).map(n => n === count ? null : n);
  return missingStep(path, count, options, `What is one ${direction > 0 ? 'more' : 'less'} than ${number}?`);
}

export const shapeTiles = { circle: '●', triangle: '▲', square: '■' };

export const lessons = [
  {
    id: 'M01-L001', title: 'The Great Toy Sort', short: 'Sort toys', art: ['🧸', '🚗', '🧺'],
    intro: 'Let’s tidy up the toy shelf. Can you put matching toys together?',
    model: 'Drag a bear into the basket with a bear on it. You can also tap the bear, then tap its basket.',
    type: 'sort',
    guided: [['bear', 'car', 'bear']],
    check: [['car', 'bear', 'car', 'bear', 'car']],
    retry: [['bear', 'car', 'bear', 'car', 'bear']],
  },
  {
    id: 'M01-L002', title: 'Count the Picnic', short: 'Count snacks', art: ['🍎', '🍌', '🧺'],
    intro: 'Pack a picnic for Teddy. Touch each snack once to find out how many there are.',
    model: 'Tap each snack once. Say a number every time you tap. The last number tells you how many snacks there are.',
    type: 'count',
    guided: [{ toy: 'apple', count: 2 }],
    check: [{ toy: 'banana', count: 4 }, { toy: 'apple', count: 5 }],
    retry: [{ toy: 'apple', count: 3 }, { toy: 'banana', count: 5 }],
  },
  {
    id: 'M01-L003', title: 'Number Detective 1–5', short: 'Match numbers', art: ['🐚', '⭐', '🔎'],
    intro: 'Open a treasure chest. Pick the number that tells how many treasures are inside.',
    model: 'One star matches the number 1. Two stars match the number 2. Try counting the treasures, then pick the matching number.',
    type: 'match',
    guided: [{ toy: 'star', count: 2 }],
    check: [{ toy: 'shell', count: 4 }, { toy: 'star', count: 1 }, { toy: 'kite', count: 5 }, { toy: 'shell', count: 2 }, { toy: 'star', count: 3 }],
    retry: [{ toy: 'star', count: 3 }, { toy: 'kite', count: 1 }, { toy: 'shell', count: 4 }, { toy: 'star', count: 5 }, { toy: 'kite', count: 2 }],
  },
  {
    id: 'M02-L004', title: 'The Empty Nest', short: 'Meet zero', art: ['🐦', '🪺', '0'],
    intro: 'The bird is looking for a nest with no eggs. Can you find one?',
    model: 'When there are no eggs left, we say there are zero eggs. This is how we write zero: 0.',
    type: 'zero',
    guided: [{ start: 2, count: 0 }],
    check: [{ start: 0, count: 0 }, { start: 1, count: 1 }, { start: 3, count: 0 }],
    retry: [{ start: 2, count: 2 }, { start: 2, count: 0 }, { start: 0, count: 0 }],
  },
  {
    id: 'M02-L005', title: 'Six, Seven, Eight, Nine!', short: 'Build 6–9', art: ['📦', '🏡', '📬'],
    intro: 'The houses need their parcels. How many shall we pack?',
    model: 'The top row already has five parcels. Count on from five as you add more: six, seven, eight, nine.',
    type: 'frame',
    guided: [{ start: 5, count: 6 }, { start: 5, count: 7 }],
    check: [{ start: 5, count: 8 }, { start: 5, count: 6 }, { start: 5, count: 9 }, { start: 5, count: 7 }],
    retry: [{ start: 5, count: 9 }, { start: 5, count: 7 }, { start: 5, count: 6 }, { start: 5, count: 8 }],
    piece: '📦', pieceName: 'parcel', piecePlural: 'parcels',
  },
  {
    id: 'M02-L006', title: 'Ten-Treasure Frame', short: 'Make ten', art: ['⭐', '💎', '10'],
    intro: 'Fill every space with a gem to unlock the treasure gate.',
    model: 'There are five spaces in each row. When both rows are full, you have ten!',
    type: 'frame',
    guided: [{ start: 9, count: 10 }],
    check: [{ start: 6, count: 10 }, { start: 8, count: 10 }],
    retry: [{ start: 7, count: 10 }, { start: 5, count: 10 }],
    piece: '💎', pieceName: 'gem', piecePlural: 'gems',
  },
  {
    id: 'M02-L007', title: 'Number Shape Studio', short: 'Write 0–10', art: ['✏️', '🔢', '🎨'],
    intro: 'Count the stars, find their number, and trace it with your finger or mouse.',
    model: 'Start at the green dot and follow the line. You can also copy the number onto paper.',
    type: 'trace',
    guided: [0, 1, 2, 3, 4, 5].map(count => ({ count })),
    check: [6, 7, 8, 9, 10].map(count => ({ count })),
    retry: [6, 7, 8, 9, 10].map(count => ({ count })),
  },
  {
    id: 'M03-L008', title: 'Ten and Some', short: 'Make 11–15', art: ['🚌', '🧒', '10'],
    intro: 'Ten children are on the bus. Help the rest find a seat.',
    model: 'Start at ten, then count on for each new passenger. Ten and three more make thirteen.',
    type: 'teen-bus',
    guided: [11, 13].map(count => ({ count })),
    check: [12, 14, 15].map(count => ({ count })),
    retry: [15, 11, 14, 13].map(count => ({ count })),
  },
  {
    id: 'M03-L009', title: 'Teen Number Trail', short: 'Find 16–20', art: ['🐸', '🌿', '🔢'],
    intro: 'Help the frog cross the pond by finding the missing stepping stone.',
    model: 'Say the numbers from sixteen to twenty. Which number belongs in the empty space?',
    type: 'number-path',
    guided: [
      { path: [16, 17, null, 19, 20], count: 18, options: [17, 18, 19] },
      { path: [16, null, 18, 19, 20], count: 17, options: [18, 16, 17] },
    ],
    check: [
      { path: [null, 17, 18, 19, 20], count: 16, options: [17, 15, 16] },
      { path: [16, null, 18, 19, 20], count: 17, options: [16, 17, 18] },
      { path: [16, 17, null, 19, 20], count: 18, options: [18, 19, 17] },
      { path: [16, 17, 18, null, 20], count: 19, options: [20, 18, 19] },
      { path: [16, 17, 18, 19, null], count: 20, options: [19, 20, 18] },
    ],
    retry: [
      { path: [16, 17, 18, 19, null], count: 20, options: [19, 18, 20] },
      { path: [16, 17, null, 19, 20], count: 18, options: [17, 18, 20] },
      { path: [16, 17, 18, null, 20], count: 19, options: [19, 20, 18] },
      { path: [16, null, 18, 19, 20], count: 17, options: [18, 16, 17] },
      { path: [null, 17, 18, 19, 20], count: 16, options: [16, 18, 17] },
    ],
  },
  {
    id: 'M03-L010', title: 'More, Fewer or Equal?', short: 'Compare groups', art: ['🟠', '⭐', '🔵'],
    intro: 'Two trays of stars are ready to compare. Which tray has more? Which has fewer?',
    model: 'Match stars in the same spots. Extra stars show which tray has more. If every star has a partner, the groups are equal.',
    type: 'compare',
    guided: [{ top: 8, bottom: 11, question: 'more' }, { top: 12, bottom: 12, question: 'more' }],
    check: [{ top: 16, bottom: 12, question: 'fewer' }, { top: 13, bottom: 18, question: 'more' }, { top: 19, bottom: 19, question: 'fewer' }],
    retry: [{ top: 11, bottom: 15, question: 'fewer' }, { top: 20, bottom: 16, question: 'more' }, { top: 17, bottom: 17, question: 'more' }],
  },
  {
    id: 'M03-L011', title: 'Number Line Adventure', short: 'Order to 20', art: ['🐇', '🥕', '🗺️'],
    intro: 'Put the stepping stones in order to lead the rabbit to a carrot.',
    model: 'Choose the smallest number first, then the next smallest. Numbers grow as you move along the line.',
    type: 'number-order',
    guided: [{ options: [12, 8, 10] }, { path: [12, null, 14], count: 13, options: [11, 13, 15] }],
    check: [
      { options: [18, 12, 6, 20] },
      { path: [17, null, 19], count: 18, options: [20, 18, 16] },
      { options: [14, 2, 19, 10] },
      { path: [18, null, 20], count: 19, options: [19, 17, 20] },
    ],
    retry: [
      { options: [20, 8, 16, 11] },
      { path: [10, null, 12], count: 11, options: [13, 9, 11] },
      { options: [18, 4, 17, 9] },
      { path: [16, null, 18], count: 17, options: [19, 17, 15] },
    ],
  },
  {
    id: 'M04-L012', title: 'Number Path Hops', short: 'Hop forwards and back', art: ['🐇', '🌿', '🥕'],
    intro: 'Help the rabbit hop home. Some trails count up and some count down.',
    model: 'Look at the first two stones. If the numbers get bigger, count forwards by one. If they get smaller, count backwards by one.',
    type: 'number-hops',
    guided: [
      missingStep([18, 19, null, 21, 22], 20, [21, 20, 19], 'Count forwards. Which stone comes after 19?'),
      missingStep([32, 31, null, 29, 28], 30, [30, 28, 32], 'Count backwards. Which stone comes after 31 on this trail?'),
    ],
    check: [
      missingStep([47, 48, 49, null, 51], 50, [48, 51, 50], 'The numbers are getting bigger. Fill the missing stone.'),
      missingStep([72, 71, null, 69, 68], 70, [71, 70, 69], 'The numbers are getting smaller. Fill the missing stone.'),
      missingStep([96, 97, 98, 99, null], 100, [100, 98, 99], 'Count forwards to the finish.'),
      missingStep([100, 99, null, 97, 96], 98, [97, 98, 99], 'Count backwards from 100.'),
    ],
    retry: [
      missingStep([57, 58, null, 60, 61], 59, [60, 59, 58], 'Count forwards by one.'),
      missingStep([82, 81, null, 79, 78], 80, [79, 81, 80], 'Count backwards by one.'),
      missingStep([97, 98, 99, null], 100, [99, 100, 98], 'Count forwards to the finish.'),
      missingStep([100, null, 98, 97, 96], 99, [98, 97, 99], 'Count backwards from 100.'),
    ],
  },
  {
    id: 'M04-L013', title: 'Neighbour Numbers', short: 'One more or less', art: ['🏡', '🏠', '🏡'],
    intro: 'Find the house one step before or one step after a number.',
    model: 'One more means take one step to the right. One less means take one step to the left.',
    type: 'number-neighbour',
    guided: [neighbour(12, 1, [12, 13, 14]), neighbour(18, -1, [17, 19, 18])],
    check: [neighbour(19, 1, [18, 20, 19]), neighbour(30, -1, [30, 31, 29]), neighbour(64, 1, [65, 63, 64]), neighbour(100, -1, [98, 99, 100])],
    retry: [neighbour(16, -1, [17, 16, 15]), neighbour(39, 1, [40, 38, 39]), neighbour(80, -1, [80, 79, 81]), neighbour(99, 1, [98, 100, 99])],
  },
  {
    id: 'M04-L014', title: 'Pair Patrol', short: 'Count in twos', art: ['🧦', '👟', '2'],
    intro: 'There are two shoes in each pair. Can you count all the shoes by pairs?',
    model: 'Touch the pairs in order and say two, four, six, eight. Each new pair adds two.',
    type: 'count-by',
    guided: [{ step: 2, groups: 3 }],
    check: [{ step: 2, groups: 4 }, { step: 2, groups: 5 }, { step: 2, groups: 8 }],
    retry: [{ step: 2, groups: 2 }, { step: 2, groups: 6 }, { step: 2, groups: 9 }],
  },
  {
    id: 'M04-L015', title: 'High-Five and Ten-Step', short: 'Count in fives and tens', art: ['🖐️', '🚀', '🔟'],
    intro: 'Power up a rocket by counting hands in fives and fuel packs in tens.',
    model: 'Each hand has five fingers. Each fuel pack holds ten dots. Count one group at a time.',
    type: 'count-by',
    guided: [{ step: 5, groups: 3 }, { step: 10, groups: 3 }],
    check: [{ step: 5, groups: 4 }, { step: 10, groups: 7 }, { step: 10, groups: 10 }],
    retry: [{ step: 5, groups: 5 }, { step: 10, groups: 8 }, { step: 10, groups: 10 }],
  },
  {
    id: 'M04-L016', title: 'Build a Number City', short: 'Build tens and ones', art: ['🏢', '🏠', '🏙️'],
    intro: 'Build a city with towers of ten and houses worth one.',
    model: 'A tower has ten floors. A house is one. Two towers and three houses make 23.',
    type: 'place-value',
    guided: [14, 23].map(count => ({ count })),
    check: [30, 46, 78, 100].map(count => ({ count })),
    retry: [20, 35, 92, 100].map(count => ({ count })),
  },
  {
    id: 'M04-L017', title: 'What Comes Next?', short: 'Fix the patterns', art: ['🟢', '🔶', '🌉'],
    intro: 'Fix the pattern bridge by choosing the missing shape or number.',
    model: 'Look for the part that repeats. On a number bridge, look at how much the numbers jump each time.',
    type: 'patterns',
    guided: [
      { tiles: ['circle', 'triangle', 'circle', 'triangle', null], shape: 'circle', options: ['triangle', 'circle', 'square'], rule: 'A circle then a triangle. Repeat!' },
      missingStep([2, 4, 6, null, 10], 8, [7, 8, 9], 'These numbers go up in twos. Fill the gap.'),
    ],
    check: [
      { tiles: ['square', 'circle', 'circle', 'square', 'circle', null], shape: 'circle', options: ['square', 'triangle', 'circle'], rule: 'A square then two circles. Repeat!' },
      missingStep([14, 16, 18, null, 22], 20, [19, 20, 21], 'How much does the number jump each time?'),
      missingStep([25, 30, null, 40, 45], 35, [35, 36, 34], 'Keep the number pattern going.'),
      missingStep([60, 70, 80, null, 100], 90, [85, 95, 90], 'Keep the number pattern going.'),
    ],
    retry: [
      { tiles: ['triangle', 'triangle', 'square', 'triangle', 'triangle', null], shape: 'square', options: ['circle', 'square', 'triangle'], rule: 'Two triangles then a square. Repeat!' },
      missingStep([24, 26, null, 30, 32], 28, [29, 27, 28], 'How much does the number jump each time?'),
      missingStep([45, 50, 55, null, 65], 60, [59, 60, 61], 'Keep the number pattern going.'),
      missingStep([50, 60, null, 80, 90], 70, [70, 75, 65], 'Keep the number pattern going.'),
    ],
  },
];
