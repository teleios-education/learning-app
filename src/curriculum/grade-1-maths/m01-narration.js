import { bondSpeech } from './two-plates.js';
import { speech } from './pairs-and-words.js';
import { numberPrompts } from './number-practice.js';
import { newPrompts } from './first-steps.js';
import { m01 } from './m01.js';

const introNames = ['toy-sort', 'picnic', 'number-detective', 'write-numbers', 'number-steps'];
const intros = m01.slice(0, introNames.length).map((lesson, i) => [
  lesson.narration ?? `${lesson.intro} ${lesson.model}`, `${introNames[i]}-intro`,
]);

export const m01Narration = Object.fromEntries([
  ...intros,
  ...Object.entries({ ...newPrompts, ...numberPrompts, ...speech, ...bondSpeech }).map(([name, text]) => [text, name]),
  ['Pick a toy. Can you find the basket with the same picture? Drag it over and let go.', 'sort-toys'],
  ...['bear', 'car'].flatMap(toy => [
    [`Now tap the basket for the ${toy}.`, `basket-for-${toy}`],
    [`Touch each ${toy} once. How many are in this basket?`, `count-${toy}s`],
  ]),
  ...['apple', 'banana'].map(fruit => [
    `Tap each ${fruit} to move it to Teddy’s basket. How many did you pack?`, `pack-${fruit}s`,
  ]),
  ...[3, 4, 5].map(amount => [`Pack exactly ${amount} snacks for Teddy.`, `pack-${amount}-snacks`]),
  ['Open the treasure chest to see what’s inside.', 'open-chest'],
  ['Count the treasures. Choose the number that matches.', 'count-treasures'],
  ['How many stars are in the frame? Choose the matching number.', 'count-stars'],
  ...[0, 1, 2, 3, 4].map(number => [`Start at the green dot and trace the number ${number}.`, `trace-${number}`]),
  ['Start at the green dot. Go down and around, then draw the top dash.', 'trace-5'],
  ['Arrange the numbers in order from smallest to biggest. Tap a number below to fill the next empty step.', 'order-steps'],
  ['Count each group of stars. Write the number in the box below that group.', 'write-steps'],
  ['Look at the number shown beside each writing box. Does your number match?', 'compare-writing'],
  ['You got it! Tap continue when you’re ready.', 'continue'],
].map(([prompt, filename]) => [prompt, {
  cedar: `g1-m01-${filename}.m4a`,
  marin: `g1-m01-marin-${filename}.m4a`,
}]));

export const m01VoiceSamples = m01Narration[m01[1].narration];
