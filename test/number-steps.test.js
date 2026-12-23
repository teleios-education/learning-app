import test from 'node:test';
import assert from 'node:assert/strict';
import { m01 } from '../src/curriculum/grade-1-maths/m01.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { createNumberSteps } from '../src/features/lesson/activities/number-steps.js';
import { digitStrokes } from '../src/curriculum/grade-1-maths/visuals.js';

const lesson = m01.find(l => l.id === 'M01-L040');
test('Number Steps includes zero and has both recordings for each new prompt', () => {
  for (const stage of [lesson.guided, lesson.check, lesson.retry]) {
    assert.deepEqual([...stage[0].numbers].sort(), [0, 1, 2, 3, 4, 5]);
  }
  for (const prompt of [...lesson.teaching.map(step => step.spoken), lesson.buildPrompt,
    lesson.labelPrompt, lesson.writingPrompt]) {
    assert.ok(m01Narration[prompt].cedar && m01Narration[prompt].marin);
  }
});

test('missing steps need the right number of stars, and a retry skips checked writing', () => {
  for (const [stage, count] of [[lesson.guided, 1], [lesson.check, 3], [lesson.retry, 2]]) {
    const events = [];
    const game = createNumberSteps({
      lesson: () => lesson, state: { alternate: stage === lesson.retry },
      task: () => stage[1], visuals: { digitStrokes },
      report() {}, error: () => events.push('wrong'), finishRound: () => events.push('done'),
    });
    game.reset();
    const press = action => game.handle({ dataset: { action } });
    press('check-stars');
    for (let i = 0; i <= count; i++) press('add-star');
    press('check-stars');
    assert.deepEqual(events, ['wrong', 'wrong']);
    press('remove-star');
    press('check-stars');
    if (stage === lesson.retry) assert.equal(events.at(-1), 'done');
    else assert.equal(game.prompt(), lesson.labelPrompt);
  }
});
