import { scores, race } from './toy-race.js';
import { rocket, city } from './rocket-city.js';
import { socks, patrol } from './sock-pairs.js';
import { neighbours, bundleMoves } from './neighbours.js';
import { forty, hops } from './forty.js';
import { patterns, hundred } from './number-paths.js';

export const m04 = [
  forty, hops,
  neighbours, bundleMoves,
  socks, patrol,
  rocket, city,
  patterns, hundred,
  scores, race,
  {
    id: 'M04-L046', title: 'Pattern Parade', short: 'Make a repeating pattern', art: ['🎈', '🔺', '🎏'],
    intro: 'Make a banner for the parade. Choose a little group and repeat it.',
    model: 'Red, blue, blue. Red, blue, blue. The fourth bead starts the group again.',
    type: 'pattern-parade',
    teaching: [
      {scene:'beads',title:'What repeats?',text:'Say the colours in the box. Red, blue, blue. Start again. Red, blue, blue. The same little group comes back in the same order.'},
      {scene:'shapes',title:'Where does it start again?',text:'Start at the flag. First comes a triangle. Second comes a triangle. Third comes a square. The fourth shape is a triangle. It starts the group again.'},
      {scene:'repair',title:'Fix the toy banner',text:'Bear, kite. Bear, bear. The last bear is in the wrong place. Change it to a kite. Now both groups say bear, kite.'},
      {scene:'places',title:'Which end comes first?',text:'Count from the flag. From the left, the third toy is a car. From the right, the third toy is a kite. Each time we pick just one toy.'},
      {scene:'hidden',title:'What is hiding?',text:'The group is blue, red, red. The fifth bead is the second bead in the next group. It must be red.'},
    ],
    guided: [
      {kind:'objects',size:2,options:['bear','kite','car']},
      {kind:'shapes',size:3,options:['triangle','square','circle']},
      {kind:'hidden',group:['red','red','blue']},
    ],
    check: [
      {kind:'objects',size:2,options:['shell','star','apple']},
      {kind:'shapes',size:3,options:['diamond','heart','circle']},
      {kind:'position',from:'right',group:['car','bear','kite']},
      {kind:'hidden',group:['red','blue','red']},
    ],
    retry: [
      {kind:'objects',size:2,options:['car','banana','kite']},
      {kind:'shapes',size:3,options:['square','triangle','heart']},
      {kind:'position',from:'left',group:['star','shell','apple']},
      {kind:'hidden',group:['blue','red','blue']},
    ],
  },
];
