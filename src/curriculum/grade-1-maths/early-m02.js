export const lines = {
  'egg': 'One egg. There is one egg in the nest. The basket is empty. It has no eggs.',
  'none': 'Zero means none. I move the egg into the basket. Look inside the nest. No eggs are left. We say zero and write 0.',
  'back': 'One comes back. I put the egg back in the nest. The nest is not empty now. It has one egg.',
  'out': 'Move the egg from the nest to the basket. Tap the egg or drag it to the basket.',
  'in': 'Put one egg back in the nest. Tap the egg in the basket or drag it to the nest.',
  'nest': 'How many eggs are in the nest? Choose the number.',
  'bowl': 'Which bowl has zero apples? Choose the empty bowl.',
  'find': 'Which nest has zero eggs? Choose the empty nest.',
  'ducks': 'Move all the ducks out of the pond. Tap each duck or drag it to the grass.',
  'pond': 'How many ducks are in the pond? Choose the number.',
  'return': 'Bring one duck back. Tap a duck on the grass or drag it to the pond.',
  'balls': 'Empty the box. Tap each ball or drag it to the mat.',
  'box': 'How many balls are in the box? Choose the number.',
  'replace': 'Put one ball back. Tap a ball on the mat or drag it to the box.',
  'six': 'Start with five. There are five children in the top row. One more sits below. Five and one make six.',
  'seven': 'Make seven. Another child sits down. Count on from five. Six, seven. Five and two make seven.',
  'change': 'Still seven. One child moves down. Now four sit at the top and three sit below. Nobody left. Four and three make seven too.',
  'eight': 'Make eight. Five parcels are on top. Three more are below. Count on from five. Six, seven, eight.',
  'nine': 'Make nine. Add one more parcel. Five and four make nine. One space is still empty.',
  'first': 'Make a row of five parcels. Tap each empty space in the top row or drag a parcel there.',
  'pack': 'Pack the number of parcels on the house. Tap an empty space or drag a parcel there. Then tap Check.',
  'shift': 'Show the same number another way. Tap a parcel to move it to the other row. Then tap Check.',
  'total': 'How many parcels are there now? Count both rows and choose the number.',
  'review-zero': 'Three eggs hatch. All the chicks leave. How many chicks stay?',
  'review-five': 'A full row has 5 seats. Three more seats are beside it. How many seats are there?',
};

export const earlyNarration = Object.fromEntries(Object.entries(lines).map(([id, text]) => [text, {
  cedar: `g1-m02-early-${id}.m4a`, marin: `g1-m02-early-marin-${id}.m4a`,
}]));

function teach(key, scene) {
  const spoken = lines[key];
  const end = spoken.indexOf('.');
  return { scene, spoken, title: spoken.slice(0, end), text: spoken.slice(end + 2) };
}

const move = (place, total, returning = false) => ({ place, total, returning });
export const zero = {
  id: 'M02-L004', title: 'The Empty Nest', short: 'Meet zero', art: ['🐦', '🥚', '0'],
  type: 'zero', lines, narration: lines.egg, intro: 'Look inside the nest.', model: 'No eggs means zero eggs.',
  teaching: [teach('egg', 1), teach('none', 0), teach('back', 1)],
  guided: [move('nest', 1)],
  check: [{ place: 'bowl', groups: [1, 0, 3] }, move('pond', 3), move('pond', 3, true)],
  retry: [{ place: 'find', groups: [0, 2, 1] }, move('box', 2), move('box', 2, true)],
};

const pack = (count, top, bottom = 0) => ({ count, top, bottom });
const moveAcross = (count, top) => ({ count, top, bottom: count - top, shift: true });
export const parcels = {
  id: 'M02-L005', title: 'Six, Seven, Eight, Nine!', short: 'Build 6–9', art: ['📦', '🏡', '📬'],
  type: 'parcel-rows', lines, narration: lines.six, intro: 'Start with five.', model: 'Count on from five to fill both rows.',
  teaching: [teach('six', [5, 1, 'seats']), teach('seven', [5, 2, 'seats']),
    teach('change', [4, 3, 'seats']), teach('eight', [5, 3]), teach('nine', [5, 4])],
  guided: [pack(7, 0), moveAcross(7, 5)],
  check: [pack(6, 5), pack(8, 5), moveAcross(8, 5), pack(9, 5)],
  retry: [pack(6, 4), pack(8, 4, 2), moveAcross(7, 5), pack(9, 4, 3)],
};
