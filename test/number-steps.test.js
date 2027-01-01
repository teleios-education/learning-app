import test from 'node:test';
import assert from 'node:assert/strict';
import { m01 } from '../src/curriculum/grade-1-maths/m01.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { createNumberSteps } from '../src/features/lesson/activities/number-steps.js';
import { digitStrokes } from '../src/curriculum/grade-1-maths/visuals.js';

const lesson = m01.find(l => l.id === 'M01-L040');
test('Number Steps includes zero and retains recordings for unchanged writing prompts', () => {
  for (const stage of [lesson.guided, lesson.check, lesson.retry]) {
    assert.deepEqual([...stage[0].numbers].sort(), [0, 1, 2, 3, 4, 5]);
  }
  for (const prompt of [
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

test('guided steps ask about each gap, with the right stars shown', () => {
  const events = [];
  const game = createNumberSteps({
    lesson: () => lesson, state: {stage:'guided'}, task: () => lesson.guided[0],
    visuals:{digitStrokes}, report(){}, error:text=>events.push(text),
  });
  game.reset();
  assert.match(game.prompt(),/between 1 and 3/);
  game.answer(4);
  assert.match(events[0],/after 1/);
  game.drop({answer:'2'},'next-step');
  assert.match(game.prompt(),/between 3 and 5/);
  game.answer(4);
  assert.equal(game.prompt(),lesson.writingPrompt);
});

test('the postman needs both house numbers in order and gets a different retry', () => {
  for (const [task,first,last] of [[lesson.check[2],2,4],[lesson.retry[2],3,5]]) {
    const results=[];
    const game = createNumberSteps({
      lesson:()=>lesson, task:()=>task, state:{stage:'check'}, visuals:{digitStrokes},
      report(){}, error:()=>results.push('wrong'),finishRound:()=>results.push('done'),
    });
    game.reset();
    game.answer(last);
    game.drop({answer:String(first)},'next-step');
    assert.deepEqual(results,['wrong']);
    game.answer(last);
    assert.deepEqual(results,['wrong','done']);
    assert.doesNotMatch(game.board(),/data-write-step/);
  }
});
