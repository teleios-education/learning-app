import { twoPlates } from './two-plates.js';
import { comparePairs, firstWords } from './pairs-and-words.js';
import { numberExample, numberPrompts } from './number-practice.js';
import { demonstration, guidedSort, sortChecks, sortRetries, spread } from './first-steps.js';

const writingSteps = [
  'Go round to the left. Keep going until you get back to the top.',
  'Go up to the right, then straight down.',
  'Curve round the top. Slide down to the left. Draw a line across to the right.',
  'Curve round to the middle. Make another curve below it.',
  'Slide down to the left, then go across to the right. Lift your finger. Start at the top again and go straight down.',
  'Go down and round. Lift your finger. Draw the top line from left to right.',
];

const shellCard = count => ({ activityType: 'shell-card', count, instruction: numberPrompts['fill-card'] });
const dots = count => ({ toy: 'dot', count, instruction: numberPrompts['find-dots'] });
const recall = [2, 0, 5, 1, 4, 3];
const plate = (count, i) => ({ count, treat: ['🍓', '🍪', '🍊'][i % 3] });

export const m01 = [
  {
    id: 'M01-L001', title: 'The Great Toy Sort', short: 'Sort toys', art: ['🧸', '🚗', '🧺'],
    narration: 'Let’s tidy up together. Find a bear, and drag it into the basket with a bear on it. If you like, you can tap the bear, then tap its basket.',
    intro: 'Can you sort the bears and cars?',
    model: 'Bears go in the bear basket. Cars go in the car basket.',
    type: 'sort',
    teaching: ['kind', 'colour', 'size', 'count'].map(demonstration),
    guided: guidedSort,
    check: sortChecks,
    retry: sortRetries,
  },
  {
    id: 'M01-L002', title: 'Count the Picnic', short: 'Count snacks', art: ['🍎', '🍌', '🧺'],
    narration: 'Teddy’s ready for a picnic! Let’s pack some snacks. Touch one snack at a time, and count out loud with me. One. Two. Three. Four. Five. The last number you say tells you how many snacks there are.',
    intro: 'Pack a picnic for Teddy. Touch each snack once to find out how many there are.',
    model: 'Tap each snack once. Say a number every time you tap. The last number tells you how many snacks there are.',
    type: 'count',
    teaching: [
      { scene: 'grow', title: 'Count from 1 to 5', text: 'Start with 1 apple. Each new apple gives us one more. Count along!' },
      { scene: 'total', title: 'How many apples?', text: 'One, two, three, four, five. We said 5 last. That tells us there are 5 apples.' },
      demonstration('pack'),
      { scene: 'move', title: 'Watch the apples move', text: 'The apples spread out. We did not add any or take any away. There are still 5 apples.' },
    ],
    guided: [{ toy: 'apple', count: 2 }, { toy: 'banana', count: 4, pack: 5 }, spread('apples', 5)],
    check: [{ toy: 'banana', count: 4, pack: 6 }, { toy: 'apple', count: 5, pack: 6 }, spread('buttons', 5)],
    retry: [{ toy: 'apple', count: 3, pack: 5 }, { toy: 'banana', count: 5, pack: 6 }, spread('spoons', 4)],
  },
  {
    id: 'M01-L003', title: 'Number Detective 1–5', short: 'Match numbers', art: ['🐚', '⭐', '🔎'],
    narration: 'Ready to hunt for treasure? Count the treasures inside. If you see two stars, choose the number two. Now it’s your turn!',
    intro: 'Open a treasure chest. Pick the number that tells how many treasures are inside.',
    model: 'One star matches the number 1. Two stars match the number 2. Try counting the treasures, then pick the matching number.',
    type: 'match', replayStep: true,
    teaching: [
      { scene: 'meet', title: 'Meet the numbers', text: 'Count the shells as they appear. Each card shows how many shells you can see.' },
      numberExample('shells', 'four-shells'),
      { scene: 'four', title: 'Still four!', text: 'Count the dots, the toys and the shells. Each group has 4. This word says four.' },
      numberExample('fill', 'fill-example'),
    ],
    guided: [{ toy: 'star', count: 2, options: [2, 4] }, { ...dots(3), scatter: true, options: [2, 3, 5] }, shellCard(2)],
    check: [{ toy: 'shell', count: 4 }, { toy: 'star', count: 1 }, dots(2), { toy: 'kite', count: 3 }, shellCard(5)],
    retry: [{ toy: 'kite', count: 4 }, { toy: 'shell', count: 1 }, dots(3), { toy: 'star', count: 3 }, shellCard(3)],
  },
  {
    id: 'M01-L080', title: 'Write Numbers 0–5', short: 'Write 0–5', art: ['✏️', '⭐', '🎨'],
    intro: 'Count the stars, then learn to write the numbers from zero to five.',
    model: 'An empty frame has zero stars. Choose the number you counted. Start at the green dot and trace it, or copy it onto paper.',
    type: 'trace',
    largestChoice: 5,
    practiseEachStep: true,
    teaching: writingSteps.map((_, n) => ({
      ...numberExample(n, 'watch-' + n),
      text: n === 0 ? 'No stars means zero. Watch the pencil.' :
        n === 1 ? 'One star. Watch the pencil.' : `${n} stars. Watch the pencil.`,
    })),
    // Each cue ends at a point in the same path the child will trace.
    pencilCues: [
      [[0, 12, 'Go round to the left. Stop where you started.']],
      [[0, 1, 'Go up to the right.'], [0, 2, 'Go straight down.']],
      [[0, 5, 'Curve round the top.'], [0, 6, 'Slide down to the left.'], [0, 8, 'Go across to the right.']],
      [[0, 6, 'Curve round to the middle.'], [0, 12, 'Curve round again to the bottom.']],
      [[0, 1, 'Slide down to the left.'], [0, 2, 'Go across to the right.'], [1, 1, 'Start at the top. Go straight down.']],
      [[0, 1, 'Go straight down.'], [0, 8, 'Curve round to the bottom.'], [1, 1, 'Draw the top line from left to right.']],
    ],
    strokesHelp: writingSteps,
    copyPrompt: numberPrompts['copy-digit'],
    recallPrompt: numberPrompts['plate-count'],
    guided: writingSteps.map((_, count) => ({ count })),
    check: recall.map(plate),
    retry: recall.map((count, i) => plate(count, i + 1)),
  },
  {
    id: 'M01-L040', title: 'Number Steps', short: 'Order and write 0–5', art: ['🪜', '⭐', '✏️'],
    intro: 'Count up from 0 to 5. Then count back down.',
    model: 'Each step up has one more star. Each step down has one less star.',
    type: 'number-steps',
    replayStep: true,
    teaching: [
      { scene: 'up', title: 'Count up', text: 'Start at 0. Each hop up gives Bunny one more star.' },
      { scene: 'write', title: 'Before, after and between', text: '2 comes before 3. 4 comes after 3. So 3 is between 2 and 4.' },
      { scene: 'down', title: 'Count back', text: 'Start at 5. Take away one star each time Bunny hops down.' },
      { scene: 'gap', title: 'Find the missing number', text: 'What comes between 5 and 3? Take one star away from 5. That leaves 4.' },
    ],
    labelPrompt: numberPrompts['steps-label'],
    writingPrompt: numberPrompts['steps-zero'],
    guided: [
      { numbers: [0, 4, 1, 5, 2, 3], steps: [0, 1, null, 3, null, 5] },
      { descending: [2, null, 0] },
    ],
    check: [
      { numbers: [3, 5, 0, 2, 1, 4] },
      { descending: [5, 4, null, 2, 1, 0] },
      { houses: true, numbers: [4, 2, 1, 3, 5], steps: [1, null, 3, null, 5] },
    ],
    retry: [
      { numbers: [4, 2, 5, 1, 3, 0] },
      { descending: [3, null, 1] },
      { houses: true, numbers: [5, 2, 3, 1, 4], steps: [1, 2, null, 4, null] },
    ],
  },
  comparePairs, firstWords, twoPlates,
];
