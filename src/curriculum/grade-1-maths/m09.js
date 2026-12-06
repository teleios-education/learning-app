export const m09 = [
  {
    id: 'M09-L058', title: 'Measure the Room', short: 'Measure and compare lengths', art: ['📏', '🧸', '🧱'],
    intro: 'Measure toy-room objects and choose the shortest route for a toy.',
    model: 'Start at the same edge. Lay equal blocks end to end with no gaps. For height, start at the floor. A strip six blocks long is twice as long as a strip three blocks long.',
    type: 'measure-room',
    guided: [
      { unit: 'blocks', objects: [['🎀', 'Red ribbon', 2], ['🎗️', 'Gold ribbon', 4]], compare: 'double' },
      { unit: 'cm', objects: [['🖍️', 'Crayon', 5]], ruler: true },
      { unit: 'hand spans', objects: [['🧺', 'Basket', 3], ['📦', 'Box', 2, 'height']], compare: 'order' },
    ],
    check: [
      { unit: 'blocks', objects: [['🎀', 'Red ribbon', 3], ['🎗️', 'Gold ribbon', 6], ['🧸', 'Teddy', 4, 'height']], compare: 'order-and-double' },
      { unit: 'steps', objects: [['🐇', 'Rabbit route', 5], ['🐢', 'Turtle route', 3]], compare: 'shortest' },
    ],
    retry: [
      { unit: 'blocks', objects: [['🎀', 'Blue ribbon', 4], ['🎗️', 'Yellow ribbon', 8], ['🪆', 'Doll', 5, 'height']], compare: 'order-and-double' },
      { unit: 'steps', objects: [['🦊', 'Fox route', 4], ['🐻', 'Bear route', 6]], compare: 'shortest' },
    ],
  },
  {
    id: 'M09-L059', title: 'Parcel Balance', short: 'Weigh and record two parcels', art: ['📦', '⚖️', '🔵'],
    intro: 'Compare parcels for your parcel desk. Guess first, then weigh each parcel with equal counters.',
    model: 'Start with a level balance. Put the parcel on one side and add equal weights to the other. When the pans are level, count the weights.',
    type: 'measure-lab',
    guided: [{ kind: 'mass', objects: [['📕', 'Book parcel', 4], ['🧦', 'Sock parcel', 2]], compare: 'lighter' }],
    check: [{ kind: 'mass', objects: [['🧽', 'Sponge parcel', 3], ['🪨', 'Stone parcel', 6]], compare: 'heavier' }],
    retry: [{ kind: 'mass', objects: [['🧸', 'Toy parcel', 5], ['🪶', 'Feather parcel', 2]], compare: 'lighter' }],
  },
  {
    id: 'M09-L060', title: 'Fill-to-the-Line Lab', short: 'Measure and compare liquid', art: ['🪣', '💧', '🥛'],
    intro: 'Fill the jars with equal scoops. Record how much each one holds and how much is already inside.',
    model: 'Four equal scoops fill this jug. Two scoops make it half full, one scoop makes it a quarter full, and zero scoops means it is empty.',
    type: 'measure-lab',
    guided: [
      { kind: 'capacity', objects: [['🥛', 'Cup', 2], ['🥣', 'Bowl', 3], ['🪣', 'Pail', 4]], compare: 'holds most' },
      { kind: 'jug', objects: [['💧', 'Blue jug', 2], ['💧', 'Green jug', 3]], unitSize: 50, compare: 'holds least' },
      { kind: 'remaining', full: 4, start: 0 },
      { kind: 'fraction', full: 4, start: 4 },
    ],
    check: [
      { kind: 'capacity', objects: [['🫗', 'Jug', 5], ['🥛', 'Cup', 3]], compare: 'holds most' },
      { kind: 'remaining', full: 6, start: 2 },
      { kind: 'fraction', full: 4, start: 2 },
      { kind: 'fraction', full: 4, start: 1 },
    ],
    retry: [
      { kind: 'capacity', objects: [['🥣', 'Bowl', 4], ['🪣', 'Pail', 6]], compare: 'holds least' },
      { kind: 'remaining', full: 5, start: 3 },
      { kind: 'fraction', full: 8, start: 4 },
      { kind: 'fraction', full: 8, start: 2 },
    ],
  },
];
