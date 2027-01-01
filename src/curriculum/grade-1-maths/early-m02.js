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

const move = (place, total, returning = false) => ({ place, total, returning });
export const zero = {
  id: 'M02-L004', title: 'The Empty Nest', short: 'Meet zero', art: ['🐦', '🥚', '0'],
  type: 'zero', lines, replayStep: true,
  intro: 'Watch the eggs move.', model: 'No eggs means zero eggs.',
  narration: 'There are 3 eggs in the nest. Watch them move to the basket one at a time.',
  teaching: [
    { scene:'count', title:'Count down from 3', text:'Watch the eggs move to the basket. Count how many are left in the nest.' },
    { scene:'none', title:'Zero means none', text:'All the eggs are in the basket. The nest is empty. We say “zero” and write 0.' },
    { scene:'back', title:'One comes back', text:'Watch one egg go back into the nest. How many eggs are in the nest now?', spoken:lines.back },
  ],
  guided: [move('nest', 1), { ...move('pond', 2), countdown:true }],
  check: [
    { place:'bowl', groups:[1, 0, 3], question:'Which bowl has zero apples?' },
    move('pond', 3), move('pond', 3, true),
    { place:'basket', question:'How many eggs are in the basket?' },
  ],
  retry: [
    { place:'find', groups:[0, 2, 1], question:'Which nest has zero eggs?' },
    move('box', 2), move('box', 2, true),
    { place:'emptyNest', question:'How many eggs are in the nest?' },
  ],
};

const pack = (count, top, bottom = 0) => ({ count, top, bottom,
  instruction: `Pack ${count} parcels for the house. Tap + or drag a parcel from the Add button. Then tap Check.` });
const moveAcross = count => ({ count, top:5, bottom:count-5, shift:true,
  instruction: `You have ${count} parcels. Move one from the top row to the bottom row. Tap it or drag it down.` });
export const parcels = {
  id: 'M02-L005', title: 'Six, Seven, Eight, Nine!', short: 'Build 6–9', art: ['📦', '🏡', '📬'],
  type: 'parcel-rows', lines, replayStep:true, intro: 'Start with five.', model: 'Count on from five to fill both rows.',
  narration:'Each row has 5 spaces. Watch the top row fill up.',
  teaching: [
    {scene:5,title:'A full row of 5',text:'Each row has 5 spaces. Count the parcels as they fill the top row.'},
    {scene:6,title:'Make 6',text:'We have 5 parcels. Put 1 more below. Now we have 6!'},
    {scene:7,title:'Make 7',text:'Start at 5. Count the parcels in the bottom row. Say 6, 7.'},
    {scene:8,title:'Make 8',text:'Keep the 5 on top. Count on as you add 3 more. Say 6, 7, 8.',spoken:lines.eight},
    {scene:9,title:'Make 9',text:'Start at 5. Count on to 9. There is just 1 space left!',spoken:lines.nine},
    {scene:'move',title:'Still 7?',text:'Watch one parcel move down. Did we add a parcel or take one away?'},
  ],
  guided: [{...pack(6,0),buildTo:9}, moveAcross(7)],
  check: [pack(6,5),pack(8,5),moveAcross(8),pack(7,5),pack(9,5)],
  retry: [pack(6,4),pack(8,4,2),moveAcross(7),pack(7,4,1),pack(9,4,3)],
};
