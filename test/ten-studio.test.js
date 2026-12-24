import test from 'node:test';
import assert from 'node:assert/strict';
import { studio, treasure, speech } from '../src/curriculum/grade-1-maths/ten-studio.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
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
