// The sequence and IDs follow the curriculum workbook.
export const units = [
  { id: 'M01', title: 'Counting & sorting' },
  { id: 'M02', title: 'Zero and numbers 1–10', celebration: 'You found zero, filled a ten-frame, and practised writing numbers from 0 to 10!' },
  { id: 'M03', title: 'Numbers to 20' },
  { id: 'M04', title: 'Counting, place value and patterns to 100' },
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
];
