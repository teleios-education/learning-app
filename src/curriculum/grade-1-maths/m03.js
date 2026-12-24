import { teenWords, compareGroups } from './teen-labels.js';
import { teenBus, teenTrail } from './teen-journey.js';
import { firstWords } from './pairs-and-words.js';
import { seedWords } from './parts-words.js';

const gap = (from, count, options) => {
  return { path:[from,null,2*count-from], count, options };
};
const walk = (start,end) => ({ walk:true,start,end });
const order = (options,delivery=false) => ({ options,delivery });
export const adventure = {
  id:'M03-L011', title:'Number Line Adventure', short:'Order to 20', art:['🐇','🥕','🗺️'],
  intro:'Help the rabbit fill the empty stones. Tap the numbers below the path.',
  model:'Arrange the numbers in order from smallest to biggest. Tap a number below to place it on the next stone. When there is just one question mark, pick the number that belongs there.',
  type:'number-order',
  teaching:[
    {scene:'after',title:'One hop forwards',text:'Start at 12. Hop one step to the right. You land on 13. It comes just after 12.'},
    {scene:'before',title:'One hop back',text:'Start at 12 again. Hop one step to the left. You land on 11. It comes just before 12.'},
    {scene:'return',title:'Count back from 20',text:'Each hop back makes the number smaller. Keep going past 10. After 11, say 10, then 9.'},
    {scene:'between',title:'Which number goes between?',text:'Start at 16. Count back one step to 15. One more step takes you to 14. So 15 goes in the middle.'},
    {scene:'sort',title:'Smallest to biggest',text:'Look for 9, 15 and 6 on the line. I reach 6 first, then 9, then 15. That is the order for the stones and the houses.'},
  ],
  guided:[order([12,8,10]),gap(12,13,[11,13,15]),order([11,7,9],true),walk(20,9),gap(13,12,[14,12,10])],
  check:[order([16,20,14]),gap(18,17,[15,17,19]),order([14,2,19,10],true),gap(9,10,[11,8,10]),walk(15,12)],
  retry:[order([20,8,16]),gap(15,14,[16,12,14]),order([18,4,17,9],true),gap(16,17,[19,17,15]),walk(13,9)],
};

const cards = [...firstWords.cards,...seedWords.cards,...teenWords.cards];
const address = (n,skill) => ({...cards[n-1],skill});
const post = (read,figure,rebuild=false) => [
  ...read.map(n=>address(n,'number')),
  ...[7,13,20].map(n=>({...address(n,'spell'),rebuild})),
  address(figure,'figure'),
];
export const mail = {
  id:'M03-L043', title:'Number Mail 1–20', short:'Number Mail 1–20', art:['✉️','📮','✏️'],
  intro:'The post office needs your help. Read the number words and write the right address on each envelope.',
  model:'14 and fourteen name the same number. The digits in 14 are 1 and 4. On the ten-frame, one full frame and four more make fourteen.',
  type:'first-words', mail:true, cards, breaks:[5,10,15],
  speech:{...teenWords.speech,'word-figure':'Read the number word. Write it in digits.',
    'word-number':'Read the envelope. Tap the number that matches.'},
  teaching:[
    {scene:14,title:'The post office needs your help',text:'Read the number words and write the right address on each envelope. 14 and fourteen name the same number. The digits in 14 are 1 and 4. On the ten-frame, one full frame and four more make fourteen.',useIntroVoice:true},
    {scene:12,title:'What are digits?',text:'Digits are the marks we use to write numbers. For twelve, I write 1 and then 2. That makes 12.'},
    {scene:13,title:'Three and thirteen',text:'Three beads make 3. Add ten more. Now there are 13. Look at the end of thirteen. Can you see teen?'},
    {scene:15,title:'Five or fifteen?',text:'Five has just 5 beads. Fifteen has 10 more. Write 1 first and then 5 to make 15.'},
    {scene:7,title:'Write the address',text:'I see 7. I build seven with the letters s, e, v, e, n. I copy it, cover it and write it again.'},
  ],
  guided:cards, check:post([8,3,15,12],19),retry:post([9,4,16,11],18,true),
};

export const m03 = [teenBus,teenTrail,teenWords,compareGroups,adventure,mail];
