const range = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => first + i);
const pick = (items, position) => items[position % items.length];
const repeated = (icon, count) => Array(count).fill(icon);

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function question(prompt, answer, choices, explanation, art = []) {
  return { prompt, answer, choices, explanation, art };
}

function numberQuestion(prompt, answer, explanation, art = [], minimum = 0, maximum = 100) {
  const nearby = [answer - 1, answer + 1, answer - 2, answer + 2]
    .filter(n => n >= minimum && n <= maximum);
  return question(prompt, answer, [answer, ...nearby.slice(0, 2)], explanation, art);
}

const countingObjects = [['⭐', 'stars'], ['🐚', 'shells'], ['🍎', 'apples'], ['🧸', 'bears'], ['🚗', 'cars']];
const emptyGroups = [['nest', 'eggs', '🪺'], ['basket', 'toys', '🧺'], ['plate', 'snacks', '🍽️'], ['box', 'cars', '📦']];
const sortingPairs = [[0, 1], [1, 2], [2, 4], [3, 0], [4, 3]];
const routineTimes = [
  ['Ada wakes up and eats breakfast.', 'Morning'],
  ['Tomi plays outside after lunch.', 'Afternoon'],
  ['Ada eats dinner as the sun goes down.', 'Evening'],
  ['The sky is dark and Tomi goes to sleep.', 'Night'],
];
const solids = [
  ['A food tin', 'Cylinder', '🥫'], ['A ball', 'Sphere', '⚽'],
  ['A box of cereal', 'Cuboid', '📦'], ['A die', 'Cube', '🎲'],
];
const measureObjects = [
  ['A packed bag', 'A sock', 'Which is heavier?'],
  ['A small stone', 'A large sponge', 'Which is heavier?'],
  ['A feather', 'A book', 'Which is lighter?'],
  ['A small cup', 'A bucket', 'Which usually holds less water?'],
  ['A bucket', 'A small bowl', 'Which usually holds more water?'],
];
const signStories = [
  ['Two toy cars join three more cars.', '+'],
  ['Ada takes one apple away from a plate.', '−'],
  ['Tomi gets two more books for his shelf.', '+'],
  ['Four ducks swim away from the pond.', '−'],
  ['Ada wants to find how many more blocks she has than Tomi.', '−'],
];

const countingSkills = [
  range(0, 24).map(i => {
    const count = 1 + i % 5;
    const [icon, label] = countingObjects[Math.floor(i / 5)];
    return numberQuestion(`How many ${label} can you see?`, count, `There are ${count}. Touch and count each one once.`, repeated(icon, count), 1, 5);
  }),
  sortingPairs.map(([first, second]) => {
    const [icon, label] = countingObjects[first];
    const [other, otherLabel] = countingObjects[second];
    const answer = `${label} together, ${otherLabel} together`;
    const distractors = [`One ${label.slice(0, -1)} with one ${otherLabel.slice(0, -1)} in each group`, 'Everything in one group'];
    return question(`Which groups keep the ${label} and ${otherLabel} sorted by type?`, answer,
      [answer, ...distractors], 'Objects of the same type go together.', [icon, other, icon, other]);
  }),
  range(1, 5).map(n => numberQuestion(`Which number comes just before ${n + 1}?`, n, `Count ${n - 1}, ${n}, ${n + 1}. The missing number is ${n}.`, [], 1, 6)),
  ['one', 'two', 'three', 'four', 'five'].map((word, i) =>
    numberQuestion(`Which numeral means ${word}?`, i + 1, `We write ${word} as ${i + 1}.`, [], 1, 5)),
  emptyGroups.map(([place, label, icon]) => numberQuestion(`The ${place} is empty. How many ${label} are inside?`, 0, 'An empty group has zero objects.', [icon], 0, 3)),
  range(6, 10).map(count => numberQuestion('How many parcels are ready to deliver?', count, `There are ${count} parcels in the group.`, repeated('📦', count), 5, 10)),
  range(6, 9).map(n => numberQuestion(`Which number fills the gap? ${n - 1}, __, ${n + 1}`, n, `One more than ${n - 1} is ${n}.`, [], 5, 10)),
  range(1, 5).map(n => numberQuestion(`A tray has ${n} red toys and ${n + 1} blue toys. How many are red?`, n,
    `Count only the red toys. There are ${n}.`, [...repeated('🟥', n), ...repeated('🟦', n + 1)], 1, 5)),
  range(5, 9).map(n => numberQuestion(`What number comes one step after ${n}?`, n + 1, `Count on one from ${n} to ${n + 1}.`, [], 5, 10)),
  range(6, 9).map(n => numberQuestion(`You have ${n} counters. How many more make ten?`, 10 - n, `${n} and ${10 - n} fill all ten spaces.`, repeated('🔵', n), 0, 5)),
];

const placeValueSkills = [
  range(1, 9).map(n => numberQuestion(`What number is ten and ${n} more?`, 10 + n, `Ten plus ${n} is ${10 + n}.`, [], 10, 20)),
  range(12, 19).map(n => question(`Which is greater: ${n % 2 ? n : n - 2} or ${n % 2 ? n - 2 : n}?`, n,
    [n, n - 2, 'They are equal'], `${n} comes later when you count forwards.`)),
  range(12, 19).map(n => numberQuestion(`Which number is missing? ${n - 1}, __, ${n + 1}`, n, `Count forwards from ${n - 1} to ${n + 1}.`, [], 10, 20)),
  range(12, 19).map(n => numberQuestion(`Take ten out of ${n}. How many ones are left?`, n - 10, `${n} is one ten and ${n - 10} ones.`, [], 0, 10)),
  range(0, 17).map(i => {
    const step = pick([2, 5, 10], i);
    const start = step * (Math.floor(i / 3) + 1);
    const end = start + step * 3;
    return numberQuestion(`Keep counting in ${step}s: ${start}, ${start + step}, ${start + step * 2}, __`, end, `Add ${step} to ${end - step} to get ${end}.`);
  }),
  [16, 25, 39, 61, 73, 99].map((n, i) => {
    const step = i % 2 ? -1 : 1;
    return numberQuestion(`What is one ${step > 0 ? 'more' : 'less'} than ${n}?`, n + step, `Move one place ${step > 0 ? 'forwards' : 'backwards'} to ${n + step}.`);
  }),
  range(2, 8).map(n => numberQuestion(`What number has ${n} tens and ${n - 1} ones?`, n * 10 + n - 1, `${n} tens make ${n * 10}. Add ${n - 1} ones.`)),
  range(11, 16).map(n => {
    const order = [n, n + 4, n + 2];
    return question(`Which number comes first when you put ${order.join(', ')} in order from smallest to largest?`,
      n, order, `${n} is the smallest of the three numbers.`);
  }),
  range(2, 8).map(n => numberQuestion(`What is the value of the ${n} in ${n * 10 + 3}?`, n * 10,
    `The ${n} is in the tens place. It means ${n} tens.`)),
  [33, 48, 57, 69, 82, 98].map(n => numberQuestion(`Count backwards: ${n}, ${n - 1}, __`, n - 2, `One less than ${n - 1} is ${n - 2}.`)),
];

const operationSkills = [
  range(1, 4).map(n => numberQuestion(`${n} frogs join ${n + 1} chicks. How many animals are there altogether?`, n * 2 + 1,
    `Count the frogs and the chicks together. ${n} plus ${n + 1} is ${n * 2 + 1}.`, [...repeated('🐸', n), ...repeated('🐥', n + 1)])),
  range(1, 5).map(n => {
    const target = n < 3 ? 5 : 10;
    return numberQuestion(`${n} + __ = ${target}. Which number goes in the gap?`, target - n, `${n} and ${target - n} make ${target}.`);
  }),
  range(2, 7).map(n => numberQuestion(`Start at ${n + 2}. Count on ${n > 4 ? 1 : 2} more. Where do you land?`, n + (n > 4 ? 3 : 4),
    'Keep the starting number in your head, then count one step for each extra.', [], 0, 10)),
  range(7, 14).map(n => {
    const extra = 4 + n % 3;
    return numberQuestion(`What is ${n} plus ${extra}?`, n + extra, `${n} and ${extra} make ${n + extra}.`, [], 0, 20);
  }),
  range(3, 9).map(n => numberQuestion(`${n} ducks are in the pond. Two swim away. How many are left?`, n - 2,
    `Count back two from ${n} to ${n - 2}.`, repeated('🦆', n))),
  range(11, 18).map(n => {
    const take = n % 5 + 3;
    return numberQuestion(`What is ${n} minus ${take}?`, n - take, `Start at ${n} and count back ${take}.`, [], 0, 20);
  }),
  range(5, 11).map(n => {
    const fewer = 2 + n % 4;
    return numberQuestion(`Ada has ${n} stars. Tomi has ${fewer}. How many more does Ada have?`, n - fewer,
      `Match ${fewer} stars from each group. Ada has ${n - fewer} left without a match.`);
  }),
  range(11, 16).map(n => numberQuestion(`A plate has ${n} berries. Ada puts ${20 - n} more on it. How many berries are on the plate now?`,
    20, `Add ${20 - n} to ${n} to make 20.`)),
  range(5, 10).map(n => numberQuestion(`Start at ${n} and jump back 3. Where do you land?`, n - 3,
    `Count back three spaces: ${n - 1}, ${n - 2}, ${n - 3}.`)),
  [...signStories.map(([story, sign]) => question(`${story} Which sign fits the story?`, sign, ['+', '−', '='],
    sign === '+' ? 'Use plus when groups join or a group grows.' : 'Use minus when something is taken away or to find a difference.')),
  ...range(6, 10).map(n => numberQuestion(`${n} − __ = 4. Which number goes in the gap?`, n - 4, `Take ${n - 4} away from ${n} to leave 4.`))],
];

const practicalSkills = [
  range(1, 5).map(n => numberQuestion(`Two pets get ${n} biscuits each. How many biscuits do they get altogether?`, 2 * n, `Double ${n} is ${2 * n}.`, ['🐶', '🐱'])),
  [[4, 2], [6, 2], [6, 3], [8, 4], [9, 3], [12, 4]].map(([amount, guests]) =>
    numberQuestion(`Share ${amount} strawberries equally between ${guests} guests. How many does each guest get?`, amount / guests,
      `Deal one to each guest at a time until each has ${amount / guests}.`)),
  range(2, 5).map(n => numberQuestion(`You split ${2 * n} oranges into two equal groups. How many oranges are in one half?`, n,
    `Two equal groups of ${n} make ${2 * n} oranges.`, repeated('🍊', 2 * n))),
  ['pizza', 'paper square', 'treasure map', 'cake', 'sandwich'].map(item =>
    question(`A ${item} is cut into four equal pieces. What is one piece called?`, 'One quarter', ['One half', 'One quarter', 'One whole'],
      'One quarter is one of four equal parts.')),
  [
    ...range(3, 7).map(n => numberQuestion('How many blocks long is this bridge?', n,
      `Count the blocks from the same starting edge: ${n}.`, repeated('🧱', n))),
    ...measureObjects.map(([answer, other, prompt]) => question(`${answer} or ${other.toLowerCase()}: ${prompt}`, answer, [answer, other],
      `${answer} is the better match. Try comparing with a balance or equal scoops.`)),
  ],
  [
    ...routineTimes.map(([story, part]) => question(`${story} What part of the day is it?`, part,
      routineTimes.map(([, label]) => label), `That activity fits the ${part.toLowerCase()}.`)),
    ...[2, 3, 7, 8].map(n => question(`The long hand points to 6. The short hand has just passed ${n}. What time is it?`,
      `Half past ${n}`, [`${n} o’clock`, `Half past ${n}`, `Half past ${n + 1}`], 'The long hand at 6 means half past.')),
  ],
  [
    ...['£', '₦'].flatMap(symbol => range(1, 3).map(n => {
      const total = 2 + n;
      return question(`You pay with one ${symbol}2 coin and ${n} ${symbol}1 ${n === 1 ? 'coin' : 'coins'}. How much is that?`,
        symbol + total, [symbol + (total - 1), symbol + total, symbol + (total + 1)], `The coin values add up to ${symbol}${total}.`);
    })),
    ...solids.map(([item, shape, icon]) => question(`${item}: which solid shape fits?`, shape,
      solids.map(([, label]) => label), `${item} has the shape of a ${shape.toLowerCase()}.`, [icon])),
  ],
  [['sandwich', 'pieces'], ['paper strip', 'parts'], ['pizza', 'slices'], ['cake', 'slices']].map(([item, pieces]) =>
    question(`Two ${pieces} of a ${item} are different sizes. Has it been split into halves?`, 'No', ['Yes', 'No'],
      'Halves must be the same size.')),
  [4, 5, 6, 7, 8].map(n => question(`The long hand points to 12 and the short hand points to ${n}. What time is it?`,
    `${n} o’clock`, [`${n} o’clock`, `Half past ${n}`, `${n + 1} o’clock`], 'The long hand at 12 means o’clock.')),
  [
    question('Which comes next? Circle, square, circle, __', 'Square', ['Circle', 'Square', 'Triangle'], 'Circle and square repeat.'),
    question('Which comes next? Star, heart, heart, star, heart, __', 'Heart', ['Star', 'Heart', 'Circle'], 'Star, heart, heart repeats.'),
    question('The robot is directly below the toy. Which way should it move?', 'Up', ['Up', 'Down', 'Left'], 'Moving up takes it to the tile above.'),
    question('The toy is on the tile to the right of the robot. Which way should it move?', 'Right', ['Right', 'Down', 'Left'], 'Move right onto the next tile.'),
  ],
];

export const unitQuizzes = [
  { id: 'M01-M02', units: ['M01', 'M02'], title: 'Counting and numbers quiz', skills: countingSkills },
  { id: 'M03-M04', units: ['M03', 'M04'], title: 'Numbers and patterns quiz', skills: placeValueSkills },
  { id: 'M05-M06', units: ['M05', 'M06'], title: 'Addition and subtraction quiz', skills: operationSkills },
  { id: 'M07-M08', units: ['M07', 'M08'], title: 'Groups and measuring quiz', skills: practicalSkills },
];

const priorQuizSets = new Map();

export function makeQuizQuestions(quiz) {
  const key = `number-explorers:quiz-variants:${quiz.id}`;
  let previous = priorQuizSets.get(quiz.id);
  if (!previous) {
    try { previous = JSON.parse(localStorage.getItem(key)); } catch { /* Start with any set. */ }
  }
  const picked = quiz.skills.map((pool, i) => {
    const prior = previous?.[i];
    const candidates = pool.map((_, index) => index).filter(index => index !== prior);
    return candidates[Math.floor(Math.random() * candidates.length)];
  });
  priorQuizSets.set(quiz.id, picked);
  try { localStorage.setItem(key, JSON.stringify(picked)); } catch { /* Vary attempts for this visit. */ }
  return shuffle(quiz.skills.map((pool, i) => {
    const task = pool[picked[i]];
    return { ...task, choices: shuffle(task.choices) };
  }));
}
