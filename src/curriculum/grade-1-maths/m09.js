import { fullOrEmpty, fillLab } from './capacity.js';
import { parcelBalance, weighingChallenge } from './weighing.js';
import { shorterWay, heavyLight } from './paths-weight.js';
import { longShort } from './long-short.js';

const book = size => ({ book:true, size });
const feet = size => ({ unit:'foot lengths', feet:true, objects:[['👣','Mat',size]] });
const overlap = size => ({ overlap:true, size });
const ribbons = (a, b, height) => ({
  unit: 'blocks', compare: 'order-and-double',
  objects: [['🎀', 'Red ribbon', a], ['🎗️', 'Gold ribbon', b], ['🧸', 'Bear', height, 'height']],
});
const spans = (name, size) => ({ unit: 'hand spans', objects: [['🖐️', name, size]], spans: true });
const ruler = (name, size) => ({ unit: 'cm', objects: [['🖍️', name, size]], ruler: true });
const gap = (size, missing) => ({ gap: true, size, missing });
export const m09 = [
  longShort,
  {
    id: 'M09-L058', title: 'Measure the Room', short: 'Measure the Room', art: ['📏', '🧸', '🧱'],
    intro: 'How long is my book?',
    model: 'Line up equal blocks. Make sure they touch without covering each other.',
    type: 'measure-room',
    teaching: [
      {scene:'book',title:'How long is my book?',text:'I line up 3 long blocks along the book. Each block touches the next one. Will I need more or fewer short blocks?'},
      {scene:'units',title:'The book stayed the same',text:'Now 6 short blocks fit along the same book. I need more blocks because each one is shorter.'},
      {scene:'gap',title:'Look for a gap',text:'There is an empty space between two blocks. I need one more block to fill it.'},
      {scene:'overlap',title:'Look at these two blocks',text:'One block covers part of another. That is called an overlap. I slide the blocks apart until just their edges touch.'},
      {scene:'fixed',title:'Ready to count',text:'No gaps. No overlaps. I count 6 blocks from one end to the other.'},
      { scene: 'line', title: 'Start at the same line', text: 'I line up the ribbons on the left. I count 2, 3 and 4 blocks. The red ribbon is shortest. The gold ribbon is longest.' },
      { scene: 'double', title: 'Twice as long', text: 'Two red ribbons fit along one gold ribbon. 2 and 2 make 4. The gold ribbon is twice as long as one red ribbon.' },
      { scene: 'tall', title: 'How tall is Bear?', text: 'I start at the floor. I stack the same blocks up to the top of Bear’s head. Bear is 3 blocks tall.' },
      { scene: 'signs', title: 'Smallest to biggest', text: 'First 2, then 3, then 4. The wide end of the sign faces the bigger number. 2 is less than 4. 4 is greater than 2.' },
      { scene: 'spans', title: 'Measure with your hand', text: 'I stretch my hand wide. From my thumb to my little finger is one hand span. I move my hand along the shelf with no gaps. I count 3 hand spans.' },
      {scene:'feet',title:'How long is the mat?',text:'I start at the edge. I put my heel against my toes each time. The mat is 4 foot lengths long.'},
      { scene: 'ruler', title: 'Start at zero', text: 'I put the end of my crayon at 0. Each space is 1 centimetre. The other end is at 4. My crayon is 4 centimetres long. We write 4 cm.' },
    ],
    guided: [book(3), gap(5,2), overlap(4), ribbons(2,4,3), spans('Shelf',4), feet(3), ruler('Pencil',5)],
    check: [gap(6,1), overlap(5), ribbons(3,6,4), spans('Table',5), feet(5), ruler('Crayon',7), book(4)],
    retry: [gap(7,4), overlap(6), ribbons(4,8,5), spans('Bench',3), feet(4), ruler('Chalk',3), book(2)],
  },
  shorterWay, heavyLight,
  parcelBalance, weighingChallenge, fullOrEmpty, fillLab,
];

export const m09Outline = m09;
