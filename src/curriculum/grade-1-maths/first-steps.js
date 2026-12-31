export const newPrompts = {
  'learn-kind': 'Sort by kind. Look at the wheels. Both cars go together. The bear has paws. It goes in the other group.',
  'learn-colour': 'Sort by colour. Look again! The red car and the red bear go together now. They are both red.',
  'learn-size': 'Sort by size. The big car and the big bear go together. The little car goes in the other basket.',
  'sort-kind': 'Sort by kind. Put the cars together. Put the bears together.',
  'sort-colour': 'Sort by colour. Put the red toys together. Put the blue toys together.',
  'sort-size': 'Sort by size. Put the big toys together. Put the little toys together.',
  'red-count': 'How many red toys are there? Choose the number.',
  'blue-count': 'How many blue toys are there? Choose the number.',
  'big-count': 'How many big toys are there? Choose the number.',
  'little-count': 'How many little toys are there? Choose the number.',
  'car-count': 'How many cars are there? Choose the number.',
  'bear-count': 'How many bears are there? Choose the number.',
  'learn-apples': 'Count each apple once. One, two, three. I said three last. That tells me there are three apples.',
  'learn-move': 'Watch the apples move. I spread them out. I did not add any or take any away. There are still three apples.',
  'learn-pack': 'Pack a picnic. Teddy needs three apples. One, two, three. I stop at three. The other apples stay on the blanket.',
  'line-up': 'Count the buttons in the row. Touch each button once. Then choose the number.',
  'line-spoons': 'Count the spoons in the row. Touch each spoon once. Then choose the number.',
  'line-apples': 'Count the apples in the row. Touch each apple once. Then choose the number.',
  'how-many-now': 'I spread them out. How many are there now? Choose the number.',
  'picnic-total': 'How many snacks did you pack? Choose the number.',
  'move-colour': 'Now tap the basket with the same colour as your toy.',
  'move-size': 'Now tap the basket that matches the size of your toy.',
  'move-kind': 'Now tap the basket with the same kind of toy.',
};

// Keep changed lines separate from the recorded scripts.
export const toyPrompts = {
  ...newPrompts,
  'learn-kind': 'Let’s sort. Sorting means putting things that are alike together. Both cars have wheels. They go together. The bear goes in its own group.',
  'learn-count': 'Count the big toys. One, two. There are 2 big toys. The last number tells us how many.',
  'sort-kind': 'Put the cars together. Put the bears together.',
  'sort-colour': 'Put the red toys together. Put the blue toys together.',
  'sort-size': 'Put the big toys together. Put the little toys together.',
};

// The same toys change groups as the child changes the sorting rule.
const redCar = { kind: 'car', colour: 'red', size: 'big' };
const blueCar = { kind: 'car', colour: 'blue', size: 'little' };
const redBear = { kind: 'bear', colour: 'red', size: 'big' };
const blueBear = { kind: 'bear', colour: 'blue', size: 'little' };
const exampleToys = [{ ...redCar, size: 'little' }, redBear, { ...blueCar, size: 'big' }];

const sortBy = (rule, toys) => ({ activityType: 'sort-by', rule, toys, prompts: toyPrompts });
export const guidedSort = [
  ['bear', 'car', 'bear'],
  sortBy('colour', [blueBear, redCar, blueCar, { ...blueBear, size: 'big' }]),
  sortBy('size', [redCar, { ...redBear, size: 'little' }, blueBear]),
];
const set = [redCar, redBear, blueCar, { ...redCar, size: 'little' }];
const retrySet = [blueBear, { ...blueCar, size: 'big' }, redBear, { ...blueBear, size: 'big' }];
const rules = ['kind', 'colour', 'size'];
function independentSort(toys, colour) {
  return rules.map(rule => {
    const task = sortBy(rule, toys);
    if (rule === 'colour') task.reason = {
      colour,
      prompt: `Why can this car and this bear go together?`,
      options: ['They are both cars.', 'They are both bears.', `They are both ${colour}.`],
    };
    return task;
  });
}
export const sortChecks = independentSort(set, 'red');
export const sortRetries = independentSort(retrySet, 'blue');

export function demonstration(scene) {
  const [title, ...rest] = toyPrompts['learn-' + scene].split('. ');
  return { scene, examples: rules.includes(scene) || scene === 'count' ? exampleToys : undefined, title, text: rest.join('. ') };
}

export const spread = (object, count) => ({ activityType: 'spread', object, count, prompts: newPrompts });
