const garden = {
  2: ['🏡', 'Cottage'],
  6: ['🌳', 'Tree'],
  7: ['⛲', 'Fountain'],
  8: ['🌷', 'Flowers'],
};
const place = (clue, goal, options) => ({ kind: 'place', markers: garden, clue, goal, options });
const box = (clue, goal, options) => ({ kind: 'box', clue, goal, options });
const route = (kind, path, markers, scene) => ({ kind, path, markers, scene });
const turn = (start, quarters, direction) => ({ start, quarters, direction });

export const m14 = [
  {
    id: 'M14-L074', title: 'Toy Delivery Route', short: 'Place a toy and follow a route', art: ['🧸', '📦', '🏡'],
    intro: 'Help the toy make its deliveries. Find the place in each clue or move one square at a time.',
    model: 'Find the object named in the clue first. On this map, forwards is up and backwards is down. Left and right go across.',
    type: 'toy-delivery',
    guided: [
      place('Put the toy to the left of the tree, in the middle row.', 5, [1, 5, 9]),
      place('Put the toy above the flowers, in the top row.', 3, [0, 3, 13]),
      place('Put the toy in the bottom row, just below the fountain.', 12, [1, 12, 14]),
      place('Put the toy near the cottage. Choose the space closest to its door.', 3, [3, 10, 14]),
      place('Put the toy far from the tree. Choose the space farthest away from it.', 14, [5, 11, 14]),
      box('Put the toy inside the box.', 'inside', ['outside', 'inside', 'top']),
      box('Put the toy in front of the box.', 'front', ['behind', 'front', 'top']),
      box('Put the toy behind the box.', 'behind', ['top', 'outside', 'behind']),
      route('follow', [11, 6, 1, 2, 3, 8], { 7: ['💧', 'Pond'] }, 'Go around the pond. Move one square at a time.'),
    ],
    check: [
      { ...place('Put the toy between the tree and the flowers.', 7, [4, 7, 11]), markers: { 6: garden[6], 8: garden[8] } },
      box('Put the toy on top of the box.', 'top', ['front', 'top', 'behind']),
      box('Put the toy outside the box, beside it.', 'outside', ['inside', 'top', 'outside']),
      route('follow', [11, 6, 7, 8, 3], { 2: ['🏡', 'Cottage'] }),
      route('describe', [3, 2, 1, 6, 11], { 7: ['🌳', 'Tree'] }),
    ],
    retry: [
      place('Put the toy to the right of the flowers, in the middle row.', 9, [4, 5, 9]),
      place('Put the toy close to the fountain, just below it.', 12, [0, 12, 14]),
      box('Put the toy behind the box.', 'behind', ['inside', 'behind', 'front']),
      route('follow', [13, 8, 3, 2], { 7: ['💧', 'Pond'] }),
      route('describe', [1, 2, 3, 8, 13], { 7: ['🌳', 'Tree'] }),
    ],
  },
  {
    id: 'M14-L075', title: 'Turn the Robot', short: 'Make whole, half and quarter turns', art: ['🤖', '🧭', '🔄'],
    intro: 'Spin the robot on the spot. Watch where its arrow points after each quarter turn.',
    model: 'Turn the arrow from up to right. That is one quarter turn. Two quarter turns make a half turn, three make a three-quarter turn, and four make a whole turn. Clockwise goes the same way as a clock’s hands. Anticlockwise goes the other way.',
    type: 'robot-turns',
    guided: [turn('up', 1, 'clockwise'), turn('right', 2, 'anticlockwise'), turn('down', 3, 'clockwise'), turn('left', 4, 'anticlockwise')],
    check: [turn('up', 1, 'anticlockwise'), turn('up', 2, 'clockwise'), turn('up', 3, 'anticlockwise'), turn('up', 4, 'clockwise')],
    retry: [turn('up', 1, 'clockwise'), turn('up', 2, 'anticlockwise'), turn('up', 3, 'clockwise'), turn('up', 4, 'anticlockwise')],
  },
];
