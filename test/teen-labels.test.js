import test from 'node:test';
import assert from 'node:assert/strict';
import { teenWords, compareGroups } from '../src/curriculum/grade-1-maths/teen-labels.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createComparePairs } from '../src/features/lesson/activities/compare-pairs.js';

test('Each label is taught before reading, with separate dictation and recorded examples', () => {
  assert.deepEqual(teenWords.guided.map(t=>t.n),[11,12,13,14,15,16,17,18,19,20]);
  assert.deepEqual(teenWords.check.filter(t=>t.skill==='number').map(t=>t.word),teenWords.cards.map(t=>t.word));
  const spell = teenWords.check.filter(t=>t.skill==='spell');
  assert.deepEqual(spell.map(t=>t.word),['twelve','fourteen','eighteen']);
  for (const prompt of [
    ...[...teenWords.teaching,...compareGroups.teaching].map(t=>t.spoken),
    ...spell.map(t=>teenWords.speech['word-say-'+t.word]),
    ...['gap','fix','fewer-q','more-q'].map(key=>compareGroups.speech['pair-'+key]),
  ]) assert.deepEqual(Object.keys(gradeOneMaths.narration[prompt]).sort(),['cedar','marin']);
});

test('Plates can be paired in any order, with the difference and equal groups checked separately', () => {
  const state = {};
  const game = createComparePairs({lesson:()=>compareGroups,task:()=>compareGroups.check[0],state,
    report(){},error(){},finishRound(){state.roundDone=true;}});
  const act = action=>game.handle({dataset:{action}});
  game.reset();
  for (let i=0;i<6;i++) game.drop({serve:i},8-i);
  game.handle({dataset:{compare:0}});
  game.handle({dataset:{gap:2}});
  assert.equal(game.prompt(),compareGroups.speech['pair-gap']);
  game.handle({dataset:{gap:3}});
  act('more');
  act('check-pairs');
  assert.ok(!state.roundDone);
  act('more');
  act('more');
  act('check-pairs');
  assert.ok(state.roundDone);
});
