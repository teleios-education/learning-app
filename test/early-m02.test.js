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
  assert.match(activity.board(), /class="loaded"><i class="parcel-icon">📦<\/i><\/span><\/div><\/div>/);
  assert.match(activity.prompt(), /Tap Check/);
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

test('Meet zero counts only ducks still in the pond during practice', () => {
  const {activity,tap,events} = setup(createZero,zero,zero.guided[1]);
  for (const n of [2,1,0]) {
    assert.ok(activity.board().includes('aria-current="step">'+n+'</b>'));
    tap('transfer');
  }
  assert.deepEqual(events,['done']);
  const check = setup(createZero,zero,zero.check[1]);
  check.tap('transfer');
  assert.doesNotMatch(check.activity.board(),/zero-count/);
});

test('zero questions let children choose before giving a clue and switch containers on retry', () => {
  for (const rounds of [zero.check,zero.retry]) {
    const compare = setup(createZero,zero,rounds[0]);
    assert.doesNotMatch(compare.activity.prompt(),/empty/);
    const wrong = rounds[0].groups.findIndex(n=>n>0);
    compare.activity.handle({dataset:{group:String(wrong)}});
    assert.match(compare.activity.board(),/count-these/);
    const {activity,events} = setup(createZero,zero,rounds[3]);
    assert.doesNotMatch(activity.board(),/zero-focus/);
    activity.answer(2);
    assert.match(activity.board(),/zero-focus/);
    assert.equal(activity.board().includes('look-basket'), rounds===zero.check);
    activity.answer(0);
    assert.deepEqual(events,['retry','done']);
  }
});

test('guided packing keeps the full row and all previous parcels through nine', () => {
  const { activity, tap, events } = setup(createParcelRows, parcels, parcels.guided[0]);
  for (let i=0;i<5;i++) tap('add-piece');
  for (const n of [6,7,8,9]) {
    assert.match(activity.prompt(),new RegExp('Make '+n));
    tap('undo-piece');
    assert.equal(activity.board().match(/parcel-icon/g).length,n-1);
    tap('add-piece');
    tap('check-frame');
  }
  assert.deepEqual(events,['done']);
  assert.deepEqual(parcels.check.filter(t=>!t.shift).map(t=>t.count).sort(),[6,7,8,9]);
});

test('wrong amounts highlight the next space or the parcel Undo will remove', () => {
  const {activity,tap} = setup(createParcelRows,parcels,parcels.check[0]);
  tap('check-frame');
  assert.match(activity.board(),/button data-spot="true" id="slot-1-0"/);
  tap('add-piece');
  tap('add-piece');
  tap('check-frame');
  assert.match(activity.board(),/span data-spot="true" class="loaded"/);
  tap('undo-piece');
  assert.doesNotMatch(activity.board(),/data-spot/);
});
