const ageCards = (values, target) => ({
  values, target,
  groups: [[5, 5], [6, 6], [7, 7]],
});
const heightCards = (heights, groups, target) => ({ heights, groups, target });

export const m15 = [
  {
    id: 'M15-L076', title: 'Birthday Card Survey', short: 'Sort and count age cards', art: ['🎂', '🎈', '✉️'],
    intro: 'Open pretend birthday cards. Put children of the same age together, then count the cards.',
    model: 'If two cards say “6 years old”, put both in the 6 pile. Count each card once. You can make pretend cards for toys at home too.',
    type: 'survey-cards',
    guided: [ageCards([6, 5, 6], 1)],
    check: [ageCards([7, 6, 5, 7, 6, 7], 2)],
    retry: [ageCards([5, 7, 6, 5, 5, 7], 0)],
  },
  {
    id: 'M15-L077', title: 'Height Line-Up', short: 'Measure heights and sort the cards', art: ['📏', '🧸', '🤖'],
    intro: 'Measure from the floor. Write down each toy’s height and put it with heights that belong in the same group.',
    model: 'Start at zero every time. Use centimetres (cm) for every height. A toy that is 5 cm tall goes in the 5 to 6 cm group.',
    type: 'height-survey',
    guided: [
      heightCards([['🧸', 'Bear', 5], ['🤖', 'Robot', 7], ['🦆', 'Duck', 3]], [[3, 4], [5, 6], [7, 8]], 1),
      heightCards([['🧒', 'Child A', 100], ['🧒', 'Child B', 120], ['🧒', 'Child C', 110]], [[90, 100], [101, 110], [111, 130]], 2),
    ],
    check: [heightCards([['🐰', 'Rabbit', 4], ['🦖', 'Dinosaur', 8], ['🧸', 'Bear', 7]], [[3, 4], [5, 6], [7, 8]], 2)],
    retry: [heightCards([['🐱', 'Cat', 5], ['🐻', 'Bear', 4], ['🐘', 'Elephant', 6]], [[3, 4], [5, 6], [7, 8]], 1)],
  },
];
