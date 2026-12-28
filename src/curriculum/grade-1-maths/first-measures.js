const compare = (kind, item, sizes) => ({ kind, item, sizes });
const measure = (item, size) => compare('measure', item, [size]);
const testPair = (kind, ...objects) => ({ kind, objects });

export const dragonTail = {
  id: 'M08-L034', title: 'Measure the Dragon’s Tail', short: 'Measure the Dragon’s Tail',
  type: 'home-length', art: ['🐉', '🧱', '🌉'],
  intro: 'How long is the dragon’s tail?',
  model: 'Start at one end. Put equal blocks side by side with no gaps.',
  teaching: [
    { scene: 'offset', title: 'Which pencil is longer?', text: 'The red pencil sticks out farther. But look where it starts! I need to line up the ends on the left.' },
    { scene: 'aligned', title: 'Start at the same line', text: 'Now both pencils start at the line. The blue pencil reaches farther. It is longer. The red pencil is shorter.' },
    { scene: 'gap', title: 'How long is the tail?', text: 'I put blocks under the dragon’s tail. Oops! I left a gap. What could fit there?' },
    { scene: 'touching', title: 'Each block touches the next', text: 'I fill the gap with a block of the same size. I count 1, 2, 3, 4. The tail is 4 blocks long.' },
    { scene: 'order', title: 'Shortest to longest', text: 'I start with the shortest strip. It is 2 blocks long. Next comes 3. The longest is 5 blocks long.' },
    { scene: 'bridge', title: 'Help the dragon cross', text: 'The river is 4 blocks across. A bridge of 3 blocks stops too soon. The bridge of 4 blocks reaches the other side.' },
  ],
  guided: [compare('longer', 'pencil', [4, 6]), measure('pencil', 3), compare('order', 'strip', [4, 2, 3])],
  check: [measure('tail', 6), compare('shorter', 'spoon', [5, 3]), compare('order', 'strip', [3, 5, 4]),
    { ...compare('river', 'bridge', [3, 6, 5]), distance: 6 }],
  retry: [measure('tail', 5), compare('shorter', 'pencil', [3, 4]), compare('order', 'straw', [5, 4, 6]),
    { ...compare('river', 'bridge', [5, 4, 2]), distance: 5 }],
};

export const heavyLightFull = {
  id: 'M08-L035', title: 'Heavy, Light, Full', short: 'Heavy, Light, Full',
  type: 'home-capacity', art: ['⚖️', '📚', '🪣'],
  intro: 'Can a small tin be heavier than a big box?',
  model: 'The heavier side goes down. To see which jug holds more, fill both with the same cup.',
  teaching: [
    { scene: 'box', title: 'Big or heavy?', text: 'This big box is empty. The small tin is full of beans. Which do you think is heavier?' },
    { scene: 'balance', title: 'Watch the balance', text: 'The tin goes down. It is heavier. The big box goes up. It is lighter, even though it is bigger.' },
    { scene: 'empty', title: 'How much fits inside?', text: 'Now I want to know how much water each jug can hold. This is called capacity. Both jugs are empty.' },
    { scene: 'part', title: 'One cup in each', text: 'I use the same cup each time. Both jugs have 1 cup of water. There is still room for more.' },
    { scene: 'half', title: 'Which jug is full?', text: 'Now each jug has 2 cups of water. The yellow jug is full. The blue jug is only half full.' },
    { scene: 'full', title: 'Count the cups', text: 'I add 2 more cups to the blue jug. Now both are full. The blue jug holds 4 cups. The yellow jug holds 2. The blue jug holds more.' },
  ],
  guided: [
    testPair('heavier', ['🪶', 'Feather', 1], ['📕', 'Book', 5]),
    testPair('holds less', ['Yellow', 'Yellow jug', 3], ['Blue', 'Blue jug', 4]),
  ],
  check: [
    testPair('lighter', ['🍎', 'Apple', 2], ['📚', 'Books', 6]),
    testPair('heavier', ['🪨', 'Small stone', 4], ['🧽', 'Big sponge', 1]),
    testPair('holds more', ['Blue', 'Blue jug', 5], ['Yellow', 'Yellow jug', 3]),
  ],
  retry: [
    testPair('lighter', ['📚', 'Books', 5], ['🧦', 'Sock', 1]),
    testPair('heavier', ['🎈', 'Balloon', 1], ['🥫', 'Full tin', 4]),
    testPair('holds more', ['Pink', 'Pink jug', 2], ['Green', 'Green jug', 4]),
  ],
};
