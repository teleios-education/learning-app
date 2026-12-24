import test from 'node:test';
import assert from 'node:assert/strict';
import { zero, parcels } from '../src/curriculum/grade-1-maths/early-m02.js';
import { createZero } from '../src/features/lesson/activities/empty-nest.js';
import { createParcelRows } from '../src/features/lesson/activities/parcel-rows.js';

function setup(factory, lesson, task) {
  const events = [];
  const activity = factory({
    task: () => task, lesson: () => lesson, state: {}, report() {},
    finishRound: () => events.push('done'), error: () => events.push('retry'),
    choices: () => '',
  });
  activity.reset();
  return { activity, events, tap: action => activity.handle({ dataset: { action } }) };
}

test('Zero needs an empty pond, and one returning duck changes the answer', () => {
  const { activity, events, tap } = setup(createZero, zero, zero.check[1]);
  activity.answer(0);
  for (let i = 0; i < 3; i++) tap('transfer');
  activity.answer(1);
  activity.answer(0);
  assert.deepEqual(events, ['retry', 'done']);
  const back = setup(createZero, zero, zero.check[2]);
  back.tap('transfer');
  back.tap('transfer');
  back.activity.answer(0);
  back.activity.answer(1);
  assert.deepEqual(back.events, ['retry', 'done']);
});

test('Moving a parcel preserves the total and undo restores the starting rows', () => {
  const { activity, events, tap } = setup(createParcelRows, parcels, parcels.check[2]);
  const start = activity.board();
  const move = () => activity.drop({ row: '0', slot: '2' }, 'slot-1-4');
  move();
  assert.match(activity.board(), /id="slot-1-4"/);
  tap('undo-piece');
  assert.equal(activity.board(), start);
  tap('check-frame');
  move();
  tap('check-frame');
  activity.answer(7);
  activity.answer(8);
  assert.deepEqual(events, ['retry', 'retry', 'done']);
});

test('Each parcel order and retry accepts exactly the requested total', () => {
  for (const task of [...parcels.check, ...parcels.retry].filter(t => !t.shift)) {
    const { tap, events } = setup(createParcelRows, parcels, task);
    tap('check-frame');
    for (let i = task.top + task.bottom; i < task.count; i++) tap('add-piece');
    tap('add-piece');
    tap('check-frame');
    tap('undo-piece');
    tap('check-frame');
    assert.deepEqual(events, ['retry', 'retry', 'done']);
  }
});
