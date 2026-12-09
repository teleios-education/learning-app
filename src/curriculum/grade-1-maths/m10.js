export const m10 = [
  {
    id: 'M10-L061', title: 'What Happens When?', short: 'Order home and school events', art: ['🌅', '🎒', '🌙'],
    intro: 'Build a picture story of a day. What happens first? What happens before or after lunch?',
    model: 'Breakfast happens in the morning. Lunch comes before afternoon play. Dinner is in the evening, and sleeping comes at night.',
    type: 'home-time',
    guided: [
      { kind: 'sequence', order: [1, 0, 3, 2], events: [['🥣', 'Eat breakfast'], ['🌅', 'Wake up'], ['🌙', 'Go to sleep'], ['🍽️', 'Eat dinner']] },
      { kind: 'sequence', order: [2, 1, 0, 3], events: [['🥪', 'Eat lunch at school'], ['📖', 'Read in class before lunch'], ['🎒', 'Arrive at school'], ['🏠', 'Go home after class']] },
    ],
    check: [
      { kind: 'sequence', order: [3, 1, 0, 2], events: [['⚽', 'Play after lunch'], ['🥪', 'Eat lunch'], ['🌙', 'Go to bed for the night'], ['🪥', 'Brush teeth after waking up']] },
      { kind: 'part', event: ['⚽', 'Ada plays just after lunch. Say when it happens.'], options: ['Morning', 'Afternoon', 'Evening', 'Night'], right: 1 },
      { kind: 'part', event: ['🍽️', 'Tomi eats dinner just before sunset. Say when it happens.'], options: ['Morning', 'Afternoon', 'Evening', 'Night'], right: 2 },
    ],
    retry: [
      { kind: 'sequence', order: [2, 0, 3, 1], events: [['📖', 'Read in class before lunch'], ['🏠', 'Go home after class'], ['🎒', 'Arrive at school'], ['🥪', 'Eat lunch']] },
      { kind: 'part', event: ['🎒', 'Ada arrives at school just after breakfast.'], options: ['Morning', 'Afternoon', 'Evening', 'Night'], right: 0 },
      { kind: 'part', event: ['🌙', 'Tomi is asleep and the stars are out.'], options: ['Morning', 'Afternoon', 'Evening', 'Night'], right: 3 },
    ],
  },
  {
    id: 'M10-L062', title: 'Calendar Trail', short: 'Use days, weeks, months and years', art: ['🗓️', '🐾', '📌'],
    intro: 'Follow the days on a toy pet’s feeding diary. Look for the day, the month and the year.',
    model: 'Yesterday is one day back. Tomorrow is one day forward. Seven days make one week. Twelve months make one year.',
    type: 'calendar-trail',
    guided: [
      { kind: 'yesterday', today: 2 }, { kind: 'week', today: 0 },
      { kind: 'now-month', month: 3, year: 2027 }, { kind: 'next-month', month: 3, year: 2027 },
    ],
    check: [
      { kind: 'tomorrow', today: 6 },
      { kind: 'next-month', month: 6, year: 2028 },
      { kind: 'year', month: 7, year: 2028 },
    ],
    retry: [
      { kind: 'tomorrow', today: 13 },
      { kind: 'next-month', month: 8, year: 2030 },
      { kind: 'year', month: 9, year: 2030 },
    ],
  },
  {
    id: 'M10-L063', title: 'Which Takes Longer?', short: 'Compare how long things take', art: ['⏱️', '🧸', '🕐'],
    intro: 'Time everyday activities. Choose seconds, minutes or hours and record how long each activity takes.',
    model: 'A quick clap takes about a second. A short tidy-up can take a minute. A longer trip can take an hour. Use the same unit when comparing two times.',
    type: 'duration-lab',
    guided: [
      { kind: 'unit', activity: 'Clap once', icon: '👏', unit: 'seconds' },
      { kind: 'unit', activity: 'Eat a snack', icon: '🍎', unit: 'minutes' },
      { kind: 'unit', activity: 'Travel to another city by train', icon: '🚆', unit: 'hours' },
      { kind: 'timer', activity: 'Put three toys in a basket', icon: '🧸', unit: 'seconds', amount: 4 },
      { kind: 'hours', activity: 'Art class', start: 9, end: 10 },
      { kind: 'start', question: 'earlier', records: [['Read a story', 9], ['Go outside', 10]] },
    ],
    check: [
      { kind: 'timer', activity: 'Stack blocks', icon: '🧱', unit: 'seconds', amount: 5 },
      { kind: 'timer', activity: 'Sort a basket of toys', icon: '🧺', unit: 'minutes', amount: 3 },
      { kind: 'compare', question: 'quicker', unit: 'seconds', records: [['Stack blocks', 5], ['Put books away', 8]] },
      { kind: 'hours', activity: 'Family outing', start: 10, end: 12 },
      { kind: 'start', question: 'later', records: [['Go to the park', 10], ['Have breakfast', 8]] },
    ],
    retry: [
      { kind: 'timer', activity: 'Put a ball in the box', icon: '⚽', unit: 'seconds', amount: 6 },
      { kind: 'timer', activity: 'Put books on a shelf', icon: '📚', unit: 'minutes', amount: 2 },
      { kind: 'compare', question: 'slower', unit: 'seconds', records: [['Pack a toy', 4], ['Put a ball in the box', 6]] },
      { kind: 'hours', activity: 'Reading club', start: 9, end: 10 },
      { kind: 'start', question: 'earlier', records: [['Have a snack', 11], ['Read a book', 9]] },
    ],
  },
  {
    id: 'M10-L064', title: 'Clock Hands Workshop', short: 'Read and place clock hands', art: ['🕒', '✏️', '🕡'],
    intro: 'Read a clock with hands. Then move the long and short hands to show the right time.',
    model: 'At 3 o’clock, the long hand points to 12 and the short hand points to 3. At half past 3, the long hand points to 6 and the short hand is halfway to 4.',
    type: 'clock-workshop',
    guided: [
      { kind: 'set', hour: 3 }, { kind: 'set', hour: 3, half: true },
      { kind: 'read', hour: 5 }, { kind: 'read', hour: 7, half: true }, { kind: 'set', hour: 5 }, { kind: 'set', hour: 7, half: true },
      { kind: 'set', hour: 2, half: true, outing: 'the picnic', icon: '🧺' },
    ],
    check: [
      { kind: 'read', hour: 4 }, { kind: 'read', hour: 9, half: true },
      { kind: 'set', hour: 8 }, { kind: 'set', hour: 12, half: true },
      { kind: 'set', hour: 4, outing: 'the puppet show', icon: '🎭' },
    ],
    retry: [
      { kind: 'read', hour: 10 }, { kind: 'read', hour: 1, half: true },
      { kind: 'set', hour: 11 }, { kind: 'set', hour: 6, half: true },
      { kind: 'set', hour: 3, half: true, outing: 'the toy parade', icon: '🪁' },
    ],
  },
];
