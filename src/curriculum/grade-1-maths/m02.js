function mixedParcels(first, firstCount, second, secondCount) {
  const parcels = [];
  for (let i = 0; i < Math.max(firstCount, secondCount); i++) {
    if (i < firstCount) parcels.push(first);
    if (i < secondCount) parcels.push(second);
  }
  return parcels;
}

export const m02 = [
  {
    id: 'M02-L004', title: 'The Empty Nest', short: 'Meet zero', art: ['🐦', '🪺', '0'],
    intro: 'The bird is looking for a nest with no eggs. Can you find one?',
    model: 'When there are no eggs left, we say there are zero eggs. This is how we write zero: 0.',
    type: 'zero',
    teaching: [
      { scene: 2, title: 'Two eggs in the nest', text: 'Look inside the nest. Count the eggs with me. One, two. There are 2 eggs in the nest.' },
      { scene: 1, title: 'One egg left', text: 'I move one egg to the basket. Look back at the nest. Only 1 egg is still there.' },
      { scene: 0, title: 'Zero means none', text: 'I move the last egg to the basket. Both eggs are in the basket now. The nest is empty. We write 0 for no eggs.', useIntroVoice: true },
    ],
    guided: [{ start: 2, count: 0 }],
    check: [{ start: 0, count: 0 }, { start: 1, count: 1 }, { start: 3, count: 0 }],
    retry: [{ start: 2, count: 2 }, { start: 2, count: 0 }, { start: 1, count: 0 }],
  },
  {
    id: 'M02-L005', title: 'Six, Seven, Eight, Nine!', short: 'Build 6–9', art: ['📦', '🏡', '📬'],
    intro: 'The houses need their parcels. How many shall we pack?',
    model: 'The top row already has five parcels. Count on from five as you add more: six, seven, eight, nine.',
    type: 'frame',
    guided: [{ start: 5, count: 6 }, { start: 5, count: 7 }],
    check: [{ start: 5, count: 8 }, { start: 5, count: 9 }],
    retry: [{ start: 6, count: 9 }, { start: 7, count: 8 }],
    piece: '📦', pieceName: 'parcel', piecePlural: 'parcels',
  },
  {
    id: 'M02-L006', title: 'Ten-Treasure Frame', short: 'Make ten', art: ['⭐', '💎', '10'],
    intro: 'Fill every space with a gem to unlock the treasure gate.',
    model: 'There are five spaces in each row. When both rows are full, you have ten!',
    type: 'frame',
    guided: [{ start: 9, count: 10 }],
    check: [{ start: 6, count: 10 }, { start: 8, count: 10 }],
    retry: [{ start: 7, count: 10 }, { start: 5, count: 10 }],
    piece: '💎', pieceName: 'gem', piecePlural: 'gems',
  },
  {
    id: 'M02-L007', title: 'Number Shape Studio', short: 'Write 0–10', art: ['✏️', '🔢', '🎨'],
    intro: 'Count the stars, find their number, and trace it with your finger or mouse.',
    model: 'Start at the green dot and follow the line. You can also copy the number onto paper.',
    type: 'trace',
    guided: [0, 1, 2, 3, 4, 5].map(count => ({ count })),
    check: [6, 7, 8, 9, 10].map(count => ({ count })),
    retry: [6, 7, 8, 9, 10].map(count => ({ count })),
  },
  {
    id: 'M02-L041', title: 'Parcel Sorting Depot', short: 'Sort and order 6–9', art: ['📦', '🏠', '🏷️'],
    intro: 'Sort the parcels by their picture, count each group and put the house numbers in order.',
    model: 'Six parcels are five and one more. Start with the first five, then count on. Label the groups from the fewest parcels to the most.',
    type: 'parcel-depot',
    guided: [mixedParcels('apple', 6, 'star', 7), { numbers: [7, 6] }],
    check: [
      mixedParcels('shell', 7, 'bear', 9), mixedParcels('kite', 8, 'car', 6),
      { numbers: [8, 6, 9, 7] },
    ],
    retry: [
      mixedParcels('star', 6, 'car', 8), mixedParcels('apple', 9, 'bear', 7),
      { numbers: [7, 9, 6, 8] },
    ],
  },
  {
    id: 'M02-L042', title: 'Bundle of Ten', short: 'Trade and build 10–12', art: ['🪵', '🔟', '🏪'],
    intro: 'Let’s pack sticks for the shop. First, tie 10 sticks together.',
    model: 'One bundle holds 10 sticks. Add one loose stick to make 11 sticks.',
    narration: 'Pack sticks for the shop. Trade ten loose sticks for one bundle of ten. The left space is for bundles of ten. The right space is for loose ones. One bundle and no loose sticks makes 10.',
    type: 'bundle-ten',
    guided: [{ count: 10, tie: true }, { count: 11 }],
    check: [{ count: 10 }, { count: 12 }],
    retry: [{ count: 12, startLoose: 1 }, { count: 10, startLoose: 1 }],
  },
];
