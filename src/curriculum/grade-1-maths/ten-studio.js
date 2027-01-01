import { firstPencilCues, numberExample } from './number-practice.js';

export const speech = {
  spaces: 'Count the spaces. There are five spaces on top and five below. That makes ten spaces.',
  gaps: 'How many more? I see six gems. I count the empty spaces. One, two, three, four. I need four more gems.',
  nearly: 'Is it full? I put in three gems. Look! One space is still empty. Nine is one less than ten.',
  full: 'Ten opens the gate. I put in the last gem. Six gems and four more make ten. We write ten like this.',
  predict: 'How many more gems will fill the box? Count the empty spaces. Choose a number.',
  fill: 'Fill the box. Tap each empty space or drag a gem into it.',
  carton: 'How many more eggs will fill the box? Choose a number.',
  eggs: 'Fill the box. Tap each empty space or drag an egg into it.',
  watch6: 'Write six. I count six stars. Start at the green dot. Curve down to the left. Curl round to make a loop at the bottom.',
  watch7: 'Write seven. I count seven stars. Go across the top to the right. Slant down to the left.',
  watch8: 'Write eight. I count eight stars. Start in the middle. Make a loop at the top. Come back to the middle and make a loop below.',
  watch9: 'Write nine. I count nine stars. Make a loop at the top. Come down the right side and curl to the left.',
  watch10: 'Write ten. Both rows are full. Ten needs two digits. Write one on the left. Then write zero on the right.',
  trace10: 'Trace ten. Start with the one on the left. Then trace the zero on the right.',
  recall: 'Count the pictures. Write how many you see. Then tap Check.',
  pair: 'Count the pictures. Write the first digit in the left box. Then tap Check.',
  right: 'Now write the next digit in the right box. Then tap Check.',
  review: 'A box holds 10 eggs. It has 6. How many more will fit?',
};

export const studioNarration = Object.fromEntries(Object.entries(speech).map(([id, text]) => [text, {
  cedar: `g1-m02-early-${id}.m4a`, marin: `g1-m02-early-marin-${id}.m4a`,
}]));

function teach(key, scene) {
  const spoken = speech[key];
  const end = spoken.search(/[.?]/);
  return { scene, spoken, title: spoken.slice(0, end + Number(spoken[end] === '?')), text: spoken.slice(end + 2) };
}

export const treasure = {
  id: 'M02-L006', title: 'Ten-Treasure Frame', short: 'Make ten', art: ['⭐', '💎', '10'],
  type: 'treasure', speech, replayStep:true, intro: 'Fill the box to open the gate.', model: speech.full,
  narration: 'We have 9 gems. Watch one more gem fill the last space.',
  teaching: [
    {scene:'last',title:'One more than 9',text:'We have 9 gems. Watch one more gem fill the last space.'},
    {scene:'ten',title:'Meet ten',text:'Both rows are full! We write ten with a 1 and then a 0.',spoken:speech.spaces},
    {scene:'count',title:'How many more?',text:'We have 6 gems. Count the empty spaces with me.',spoken:speech.gaps},
    {scene:'unlock',title:'Open the treasure gate',text:'Add 4 more gems. Count on from 6 as each gem lands.',spoken:speech.full},
  ],
  guided: [{ start:9, options:[2,1,9] }, { start:8, options:[8,2,3] }, { start:6, options:[4,6,3] }],
  check: [{ start:7, options:[2,7,3] }, { start:9, options:[1,9,2] }, { start:6, eggs:true, options:[3,5,4] }],
  retry: [{ start:5, eggs:true, options:[5,4,6] }, { start:9, eggs:true, options:[9,2,1] }, { start:8, eggs:true, options:[3,2,8] }],
};

const sequence = Array.from({ length: 11 }, (_, i) => i);
const mixed = [4, 8, 1, 6, 0, 9, 3, 10, 5, 2, 7];
const collections = icons => mixed.map((count, i) => ({ count, treat: icons[i % icons.length] }));
export const studio = {
  id: 'M02-L007', title: 'Number Shape Studio', short: 'Write 0–10', art: ['✏️', '🔢', '🎨'],
  type: 'trace', speech, intro: 'Watch how to write each number.', model: speech.watch10,
  narration: numberExample(0, 'watch-0').spoken,
  practiseEachStep: true, saveMissions: true, resumeLabel: 'Continue writing',
  writingBreaks: [7,10],
  teaching: sequence.map(n => ({
    ...(n < 6 ? numberExample(n, 'watch-' + n) : teach('watch' + n, n)),
    text: n === 0 ? 'No stars means zero.' : n === 1 ? 'One star.' :
      n < 6 ? n + ' stars.' : n === 10 ? 'Ten stars! Watch the 1 and then the 0.' :
      'Count the stars. Watch the pencil write ' + n + '.',
  })),
  pencilCues: [
    ...firstPencilCues,
    [[0,4,'Curve down to the left.'],[0,13,'Make a loop at the bottom.']],
    [[0,1,'Go across the top.'],[0,2,'Slide down to the left.']],
    [[0,8,'Start in the middle. Make the top loop.'],[0,16,'Make the bottom loop.']],
    [[0,9,'Make a loop at the top.'],[0,13,'Go down and curl to the left.']],
    [[0,2,'Write 1 on the left.'],[1,12,'Write 0 on the right.']],
  ],
  strokesHelp: sequence.map(n => n < 6 ? numberExample(n, 'watch-' + n).text : teach('watch' + n, n).text),
  recallPrompt: speech.recall, guided: sequence.map(count => ({ count })),
  check: [...collections(['🍎','⭐','🐠']), {activityType:'star-card', count:8, treat:'⭐'}],
  retry: [...collections(['🍓','🌼','🦋']), {activityType:'star-card', count:8, treat:'🌟'}],
};
