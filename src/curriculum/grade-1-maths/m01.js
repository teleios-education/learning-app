import { demonstration, guidedSort, sortChecks, sortRetries, spread } from './first-steps.js';

const writingSteps = [
  'Go round to the left. Keep going until you get back to the top.',
  'Go up to the right, then straight down.',
  'Curve round the top. Slide down to the left. Draw a line across to the right.',
  'Curve round to the middle. Make another curve below it.',
  'Slide down to the left, then go across to the right. Lift your finger. Start at the top again and go straight down.',
  'Go down and round. Lift your finger. Draw the top line from left to right.',
];

export const m01 = [
  {
    id: 'M01-L001', title: 'The Great Toy Sort', short: 'Sort toys', art: ['🧸', '🚗', '🧺'],
    narration: 'Let’s tidy up together. Find a bear, and drag it into the basket with a bear on it. If you like, you can tap the bear, then tap its basket.',
    intro: 'Can you sort the bears and cars?',
    model: 'Bears go in the bear basket. Cars go in the car basket.',
    type: 'sort',
    teaching: ['kind', 'colour', 'size'].map(demonstration),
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
    teaching: ['apples', 'move', 'pack'].map(demonstration),
    guided: [{ toy: 'apple', count: 2 }, { toy: 'banana', count: 1 }, spread('apples', 3)],
    check: [{ toy: 'banana', count: 4, pack: 5 }, { toy: 'apple', count: 5, pack: 6 }, spread('buttons', 5)],
    retry: [{ toy: 'apple', count: 3, pack: 5 }, { toy: 'banana', count: 5, pack: 6 }, spread('spoons', 4)],
  },
  {
    id: 'M01-L003', title: 'Number Detective 1–5', short: 'Match numbers', art: ['🐚', '⭐', '🔎'],
    narration: 'Ready to hunt for treasure? Count the treasures inside. If you see two stars, choose the number two. Now it’s your turn!',
    intro: 'Open a treasure chest. Pick the number that tells how many treasures are inside.',
    model: 'One star matches the number 1. Two stars match the number 2. Try counting the treasures, then pick the matching number.',
    type: 'match',
    teaching: [
      { scene: 'shell', title: 'What does 3 mean?', text: 'Count the shells with me. One, two, three. We say “three” and write 3. The number 3 tells us how many shells we have.' },
      { scene: 'kite', title: 'Different toys, same number', text: 'Now count the kites. One, two, three. We have 3 kites, just as we had 3 shells. Both groups match 3.' },
      { scene: 'star', title: 'Find the matching number', text: 'One, two. I see 2 stars. I choose 2 because that’s how many stars I counted.', useIntroVoice: true },
    ],
    guided: [{ toy: 'star', count: 2 }],
    check: [{ toy: 'shell', count: 4 }, { toy: 'star', count: 1 }, { toy: 'kite', count: 5 }, { toy: 'shell', count: 2 }, { toy: 'star', count: 3 }],
    retry: [{ toy: 'shell', count: 3 }, { toy: 'kite', count: 1 }, { toy: 'kite', count: 4 }, { toy: 'star', count: 5 }, { toy: 'kite', count: 2 }],
  },
  {
    id: 'M01-L080', title: 'Write Numbers 0–5', short: 'Write 0–5', art: ['✏️', '⭐', '🎨'],
    intro: 'Count the stars, then learn to write the numbers from zero to five.',
    model: 'An empty frame has zero stars. Choose the number you counted. Start at the green dot and trace it, or copy it onto paper.',
    type: 'trace',
    largestChoice: 5,
    teaching: [
      ...['zero', 'one', 'two', 'three', 'four', 'five'].map((word, scene) => ({
        scene,
        title: `Write ${scene} · ${word}`,
        text: `${scene === 0 ? 'There are no stars. We write 0 to show there are none.' : scene === 1 ? 'I see one star.' : `I see ${word} stars.`} Start at the green dot. ${writingSteps[scene]}`,
      })),
      { scene: 'all', title: 'Now it’s your turn', text: 'Count the stars. Choose the number that tells you how many. Follow the green dot to write it, or copy it on paper.', useIntroVoice: true },
    ],
    strokesHelp: writingSteps,
    guided: [0, 1, 2, 3, 4, 5].map(count => ({ count })),
    check: [0, 3, 5].map(count => ({ count })),
    retry: [0, 3, 5].map(count => ({ count })),
  },
  {
    id: 'M01-L040', title: 'Number Steps', short: 'Order and write 1–5', art: ['🪜', '⭐', '✏️'],
    intro: 'Build a staircase for the stars. Start with the smallest number.',
    model: 'One star goes on the first step, two on the next, then three, four and five. Put the cards in order, then write the numbers yourself.',
    type: 'number-steps',
    teaching: [
      { scene: 'grow', title: 'One more star', text: 'Start with 1 star. Add one more and you have 2. Add one more and you have 3. Each step has one more star.' },
      { scene: 'gap', title: 'What comes after 3?', text: 'Count up the steps. One, two, three… The next step has one more star. That makes 4. So 4 goes between 3 and 5.' },
      { scene: 'write', title: 'Count, then write', text: 'Count the stars on each step. One, two, three. I write 3 under the three stars. Now the numbers go from smallest to biggest.', useIntroVoice: true },
    ],
    guided: [{ numbers: [3, 5, 1, 4, 2], steps: [1, null, 3, null, 5] }],
    check: [{ numbers: [5, 2, 1, 4, 3] }],
    retry: [{ numbers: [4, 1, 5, 3, 2] }],
  },
];
