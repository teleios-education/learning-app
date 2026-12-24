import { speech } from './pairs-and-words.js';
import { lines } from './parts-words.js';

const cards = ['eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty']
  .map((word,i) => ({word, n:i+11}));
const dictation = [12,14,18];
export const clips = {
  bundle: 'A bundle has ten sticks. Five more sticks make fifteen. The label says fifteen. See how five changes to fifteen.',
  build: 'Build fifteen. I put the letters in order. F, I, F, T, E, E, N. I copy the word. Then I cover it and try again.',
  'word-number': lines['word-number'],
  'pair-even': 'One carrot for each rabbit. Three rabbits and three carrots make three pairs. No one is left out. The groups are equal.',
  'pair-plus': 'One more rabbit joins. Four rabbits and three carrots. One rabbit has no carrot. There is one more rabbit than carrots.',
  'pair-two': 'Another rabbit joins. Five rabbits and three carrots. Two rabbits have no carrot. There are two more rabbits than carrots. There are fewer carrots.',
  'pair-enough': 'Give them two more carrots. Now all five rabbits have a carrot. Five and five are equal.',
  'pair-rabbits': 'Give each rabbit one carrot. Tap a carrot or drag it to a rabbit. Make as many pairs as you can.',
  'pair-plates': 'Set the table. Put one cup with each plate. Tap a cup or drag it to a plate. Make as many pairs as you can.',
  'pair-beds': 'Put one doll on each bed. Tap a doll or drag it to a bed. Make as many pairs as you can.',
  'pair-coins': 'Match the coins in the two treasure chests. Tap a silver coin or drag it to a gold coin.',
  'pair-gap': 'How many are left without a partner? Count the pink spaces. Choose a number.',
  'pair-fix': 'Make the groups equal. Add or take away until everyone has a partner. Then tap Check.',
  review15: 'Which word matches 15?',
};
for (const {n,word} of cards) {
  const opening = {13:'Three and thirteen.',15:'Five and fifteen.',18:'Eight and eighteen.'}[n] ?? '';
  const count = n === 20 ? 'Two bundles make twenty.' : 'Ten and '+(n-10)+' more make '+word+'.';
  clips['word-'+word] = (opening+' '+count+' '+word.toUpperCase().split('').join(', ')+'. Choose the matching number.').trim();
  if (dictation.includes(n)) clips['word-say-'+word] = word[0].toUpperCase()+word.slice(1)+'. Write the word '+word+'.';
}
export const labelNarration = Object.fromEntries(Object.entries(clips).filter(([id])=>id!=='word-number').map(([id,line])=>[line,{
  cedar:'g1-m03-journey-label-'+id+'.m4a',marin:'g1-m03-journey-marin-label-'+id+'.m4a',
}]));

const prompts = {...speech,...clips};
function teach(scene) {
  const spoken = prompts[scene];
  const end = spoken.indexOf('.');
  return {scene, spoken, title:spoken.slice(0,end), text:spoken.slice(end+2)};
}

const checks = [
  ...cards.map(card=>({...card,skill:'number'})),
  ...dictation.map(n=>({...cards[n-11],skill:'spell'})),
];
export const teenWords = {
  id:'M03-L086', type:'first-words', short:'Words for 11–20', title:'Words for 11–20',
  art:['✏️','15'], intro:clips.bundle, model:clips.build, narration:clips.bundle,
  speech:prompts, cards, sticks:true, breaks:[12,15,19],
  teaching:[teach('bundle'),teach('build')], guided:cards, check:checks,
  retry:checks.map(card=>({...card,retry:true})),
};

const sets = {
  dolls:['🪆','Dolls','🥤','Cups','cup'],
  rabbits:['🐰','Rabbits','🥕','Carrots','carrot'],
  plates:['🍽️','Plates','🥤','Cups','cup'],
  beds:['🛏️','Beds','🪆','Dolls','doll'],
  coins:['🟡','Gold coins','⚪','Silver coins','silver coin'],
};
function pair(kind,places,items,question='more') {
  const [place,group,item,name,single] = sets[kind];
  return {place,group,item,name,single,places,items,question,instruction:clips['pair-'+kind]};
}
export const compareGroups = {
  id:'M03-L010', type:'compare-pairs', short:'More, Fewer or Equal?', title:'More, Fewer or Equal?',
  art:['🐰','🥕'], intro:clips['pair-even'], model:clips['pair-two'], narration:clips['pair-even'],
  speech:prompts, countDifference:true,
  teaching:['pair-even','pair-plus','pair-two','pair-enough','pair-extra'].map(teach),
  examples:[pair('rabbits',3,3),pair('rabbits',4,3),pair('rabbits',5,3),pair('rabbits',5,5),pair('dolls',3,4)],
  guided:[pair('rabbits',5,3),pair('plates',4,5,'fewer'),pair('coins',4,4)],
  check:[pair('plates',9,6),pair('coins',5,7,'fewer'),pair('beds',6,6)],
  retry:[pair('beds',8,7),pair('plates',6,8,'fewer'),pair('coins',7,7)],
};
