import test from 'node:test';
import assert from 'node:assert/strict';
import { studio, treasure, speech } from '../src/curriculum/grade-1-maths/ten-studio.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createStarCard } from '../src/features/lesson/activities/star-card.js';
import { createTreasure } from '../src/features/lesson/activities/treasure.js';

test('Only a correct prediction unlocks the spaces, and each gem counts once', () => {
  for (const task of [...treasure.guided, ...treasure.check, ...treasure.retry]) {
    const events = [];
    const game = createTreasure({
      lesson: () => treasure, state: {}, task: () => task, report() {}, choices: () => '',
      error: () => events.push('retry'), finishRound: () => events.push('done'),
    });
    game.reset();
    const missing = 10 - task.start;
    assert.ok(task.options.includes(missing));
    game.answer(task.options.find(n => n !== missing));
    assert.doesNotMatch(game.board(), /data-gap/);
    game.answer(missing);
    const drop = i => game.drop({ action: 'gem' }, 'gap-' + i);
    drop(0);
    for (let i = 9; i > task.start; i--) {
      drop(i);
      drop(i);
    }
    assert.deepEqual(events, ['retry']);
    drop(task.start);
    assert.deepEqual(events, ['retry','done']);
  }
});

test('All eleven numerals have models, guided turns, mixed recall and new pictures on retry', () => {
  const values = Array.from({ length: 11 }, (_, i) => i);
  assert.deepEqual(studio.teaching.map(t => t.scene), values);
  assert.deepEqual(studio.guided.map(t => t.count), values);
  assert.notDeepEqual(studio.check.map(t => t.count), values);
  studio.check.forEach(({count, treat}, i) => {
    assert.equal(studio.retry[i].count, count);
    assert.notEqual(studio.retry[i].treat, treat);
  });
  for (const line of [...Object.values(speech), ...studio.teaching.map(t => t.spoken)]) {
    assert.ok(gradeOneMaths.narration[line]?.cedar && gradeOneMaths.narration[line]?.marin);
  }
});

test('Make ten builds from nine, eight and six, then checks gems and a real-life egg box', () => {
  assert.deepEqual(treasure.guided.map(t=>t.start),[9,8,6]);
  assert.deepEqual(treasure.check.filter(t=>!t.eggs).map(t=>t.start),[7,9]);
  assert.ok(treasure.check.some(t=>t.eggs));
  treasure.check.forEach((t,i)=>assert.notDeepEqual(t,treasure.retry[i]));
});

test('Counting help fades after a correct guess and the gate opens only on the tenth gem', () => {
  const state = {stage:'guided',roundDone:false};
  const game = createTreasure({lesson:()=>treasure,task:()=>treasure.guided[2],state,
    choices:()=>'',error(){},report(){},finishRound(){state.roundDone=true;}});
  game.reset();
  assert.doesNotMatch(game.board(),/gem-gap|unlocked/);
  game.answer(6);
  assert.equal(game.board().match(/gem-gap/g).length,4);
  game.answer(4);
  for (const n of [6,7,8,9]) {
    assert.doesNotMatch(game.board(),/gem-gap|unlocked/);
    assert.ok(game.board().includes(n+' gems · '+(10-n)+' more to go'));
    game.handle({dataset:{action:'gem'}});
  }
  assert.match(game.board(),/gem-gate unlocked/);
});

test('each writing turn follows its pencil example, with 1 before 0 in ten', () => {
  assert.ok(studio.practiseEachStep && studio.saveMissions);
  assert.deepEqual(studio.writingBreaks,[7,10]);
  for (const {count} of studio.guided) {
    const strokes = [...String(count)].flatMap(n => gradeOneMaths.visuals.digitStrokes[n]);
    const cues = studio.pencilCues[count];
    assert.equal(studio.teaching[count].scene,count);
    assert.deepEqual([...new Set(cues.map(([line])=>line))],strokes.map((_,i)=>i));
    strokes.forEach((stroke,i)=>assert.equal(cues.findLast(([line])=>line===i)[1],stroke.length-1));
  }
});

test('the star card needs an exact count and allows correcting an extra star', () => {
  const events=[];
  const task=studio.check.at(-1);
  assert.equal(task.activityType,'star-card');
  const game=createStarCard({task:()=>task,state:{},report(){},error:()=>events.push('miss'),finishRound:()=>events.push('done')});
  game.reset();
  const tap=action=>game.handle({dataset:{action}});
  tap('check-stars');
  game.drop({action:'add-star'},'stars');
  for(let i=0;i<task.count;i++) tap('add-star');
  tap('check-stars');
  tap('remove-star');
  tap('check-stars');
  assert.deepEqual(events,['miss','miss','done']);
});
