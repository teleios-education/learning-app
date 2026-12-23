import assert from 'node:assert/strict';
import test from 'node:test';
import { m01 } from '../src/curriculum/grade-1-maths/m01.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { createShellCard } from '../src/features/lesson/activities/shell-card.js';
import { createRuleSort, createSpread } from '../src/features/lesson/activities/first-steps.js';

function setup(factory, task) {
  const events = [];
  const activity = factory({
    task: () => task, state: { stage: 'check' },
    report: () => {}, error: () => events.push('wrong'), finishRound: () => events.push('done'),
  });
  activity.reset();
  return { activity, events };
}

test('both lessons have audio for each teaching step', () => {
  for (const lesson of m01.slice(0, 2)) {
    for (const step of lesson.teaching) assert.ok(m01Narration[step.title + '. ' + step.text]);
  }
});

test('same toys change groups by rule and a missed rule has a fresh set', () => {
  const [sort] = m01;
  assert.deepEqual(sort.check.map(r => r.rule), ['kind', 'colour', 'size']);
  for (const [i, task] of sort.check.entries()) {
    assert.deepEqual(task.toys, sort.check[0].toys);
    assert.equal(task.rule, sort.retry[i].rule);
    assert.notDeepEqual(task.toys, sort.retry[i].toys);
    for (const round of [task, sort.retry[i]]) {
      const { activity: a, events } = setup(createRuleSort, round);
      const keys = round.toys.map(toy => toy[round.rule]);
      a.drop({ toy: 0 }, keys.find(key => key !== keys[0]));
      assert.deepEqual(events, ['wrong']);
      assert.ok(m01Narration[a.prompt()]);
      keys.forEach((key, j) => a.drop({ toy: j }, key));
      for (let group = 0; group < 2; group++) {
        assert.ok(m01Narration[a.prompt()]);
        const key = [...new Set(keys)].find(k => a.prompt().includes(k));
        a.answer(5);
        a.answer(keys.filter(k => k === key).length);
      }
      assert.deepEqual(events, ['wrong', 'wrong', 'wrong', 'done']);
    }
  }
});

test('moving a set preserves its total, repeated touches cannot inflate it', () => {
  for (const round of [m01[1].guided.at(-1), m01[1].check.at(-1), m01[1].retry.at(-1)]) {
    const { activity: a, events } = setup(createSpread, round);
    const mark = i => a.handle({ dataset: { mark: String(i) } });
    mark(0);
    mark(0);
    a.answer(round.count);
    assert.match(a.prompt(), /row/);
    for (let i = 1; i < round.count; i++) mark(i);
    a.answer(round.count);
    assert.ok(m01Narration[a.prompt()]);
    a.answer(round.count - 1);
    mark(0);
    a.answer(round.count);
    assert.deepEqual(events, ['wrong', 'done']);
  }
});

test('make the number on a card using distinct shells and undo extras', () => {
  const match = m01[2];
  for (const stage of [match.guided, match.check, match.retry]) {
    const task = stage.at(-1);
    const { activity, events } = setup(createShellCard, task);
    assert.ok(m01Narration[activity.prompt()]);
    const check = () => activity.handle({ dataset: { action: 'check-shells' } });
    for (let i = 0; i < task.count; i++) activity.drop({ shell: 0 }, 'inside');
    check();
    for (let i = 1; i <= task.count; i++) activity.drop({ shell: i }, 'inside');
    check();
    activity.drop({ shell: task.count }, 'outside');
    check();
    assert.deepEqual(events, ['wrong', 'wrong', 'done']);
  }
});

test('each digit has a demonstration, tracing, independent writing and a matching retry', () => {
  const write = m01[3];
  const digits = [0, 1, 2, 3, 4, 5];
  assert.deepEqual(write.teaching.slice(0, 6).map(t => t.scene), digits);
  assert.deepEqual(write.guided.map(t => t.count), digits);
  assert.deepEqual(write.check.map(t => t.count).sort(), digits);
  for (const [i, task] of write.check.entries()) {
    assert.equal(task.count, write.retry[i].count);
    assert.notEqual(task.treat, write.retry[i].treat);
  }
  for (const prompt of [write.copyPrompt, write.recallPrompt,
    ...m01.slice(2, 4).flatMap(l => l.teaching.map(t => t.spoken))]) {
    assert.ok(m01Narration[prompt].cedar && m01Narration[prompt].marin);
  }
});
