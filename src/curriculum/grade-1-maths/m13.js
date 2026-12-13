const flat = (shape, angle, scale, variant = 0) => ({ shape, angle, scale, variant });
const solid = (shape, variant, object) => ({ shape, variant, object });
const busPart = (shape, part) => ({ kind: 'bus-part', shape, part });

export const m13 = [
  {
    id: 'M13-L072', title: 'Shape Match Studio', short: 'Match and name flat shapes', art: ['🟢', '🟨', '🔺'],
    intro: 'Turn, match and name shapes. Look closely at their sides and corners.',
    model: 'A circle has a round edge. A triangle has three straight sides. A square has four equal sides and four square corners. A square is a kind of rectangle.',
    type: 'shape-studio',
    guided: [
      { kind: 'match', ...flat('circle', 0, .8), object: 'Round end of a tin' },
      { kind: 'match', ...flat('square', 35, .9), object: 'Face of a cube' },
      { kind: 'match', ...flat('rectangle', 90, 1, 1), object: 'Face of a long box' },
      { kind: 'match', ...flat('triangle', -30, 1, 1) },
      { kind: 'square-reason', ...flat('square', 45, 1) },
      busPart('circle', 'wheel'),
    ],
    check: [
      flat('rectangle', 69, .9), flat('triangle', 98, 1, 1), flat('circle', 0, .65), flat('square', 27, .85),
      { kind: 'square-reason', ...flat('square', 32, .95) },
      busPart('square', 'window'),
    ],
    retry: [
      flat('square', -36, .76), flat('circle', 0, .96), flat('triangle', -55, .82), flat('rectangle', -42, 1, 1),
      { kind: 'square-reason', ...flat('square', -20, .84) },
      busPart('rectangle', 'window'),
    ],
  },
  {
    id: 'M13-L073', title: 'Box, Ball or Pyramid?', short: 'Sort and name solid shapes', art: ['🎲', '⚽', '📦'],
    intro: 'Sort shapes you could pick up, like boxes and balls. Turn each shape to see another side.',
    model: 'A flat side of a solid shape is called a face. A cube has six square faces. A cube and a long box are both cuboids. A tin is a cylinder. A ball is a sphere. A pyramid’s side faces meet at a point.',
    type: 'shape-studio',
    guided: [
      solid('cube', 0, 'Dice'), solid('cuboid', 0, 'Cereal box'), solid('cylinder', 0, 'Food tin'),
      solid('sphere', 1, 'Orange'), solid('pyramid', 0, 'Pointed building model'), solid('pyramid', 1, 'Pointed roof model'),
      { kind: 'cube-reason', ...solid('cube', 1) },
    ],
    check: [
      solid('pyramid', 1), solid('cuboid', 1), solid('sphere', 0), solid('cube', 1), solid('cylinder', 1),
      { kind: 'cube-reason', ...solid('cube', 1), angle: 18 },
    ],
    retry: [
      solid('cylinder', 0), solid('cube', 0), solid('cuboid', 0), solid('pyramid', 0), solid('sphere', 1),
      { kind: 'cube-reason', ...solid('cube', 0) },
    ],
  },
];
