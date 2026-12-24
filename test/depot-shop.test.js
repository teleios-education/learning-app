import test from 'node:test';
import assert from 'node:assert/strict';
import { depot, shop, speech } from '../src/curriculum/grade-1-maths/depot-shop.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createBundleTen } from '../src/features/lesson/activities/bundle-ten.js';

test('Parcel deliveries start with five of each kind and cover six to nine in both directions', () => {
  for (const rounds of [depot.check, depot.retry]) {
    const totals = [];
    for (const items of rounds.filter(Array.isArray)) {
      for (const kind of new Set(items)) {
        assert.equal(items.slice(0,10).filter(item => item === kind).length,5);
        totals.push(items.filter(item => item === kind).length);
      }
    }
    assert.deepEqual(totals.sort(), [6,7,8,9]);
    assert.deepEqual(rounds.filter(t => t.numbers).map(t => !!t.reverse), [false,true]);
  }
});

test('Tie once, then require the correct stick total and both digits on every independent order', () => {
  assert.equal([...shop.guided,...shop.check,...shop.retry].filter(t => t.tie).length,1);
  assert.deepEqual(shop.check.map(t => t.count).sort(),[10,11,12]);
  for (const [i,t] of shop.check.entries()) {
    assert.equal(t.count,shop.retry[i].count);
    assert.notEqual(t.startLoose,shop.retry[i].startLoose);
    const events = [];
    const game = createBundleTen({ task: () => t, state: {stage:'check'}, lesson: () => shop,
      report() {}, error: () => events.push('retry'), finishRound: () => events.push('done') });
    const tap = action => game.handle({dataset:{action}});
    const digit = (place,n) => game.handle({dataset:{place,digit:String(n)}});
    game.reset();
    tap('check-sticks');
    assert.doesNotMatch(game.board(),/data-place/);
    const delta = t.count - 10 - t.startLoose;
    for (let j=0;j<Math.abs(delta);j++) tap(delta > 0 ? 'add-stick' : 'undo-stick');
    tap('check-sticks');
    digit('tens',0);
    digit('ones',0);
    assert.doesNotMatch(game.board(),/data-place="ones"/);
    digit('tens',1);
    digit('ones',(t.count-9)%3);
    assert.deepEqual(events,['retry','retry','retry']);
    digit('ones',t.count-10);
    assert.equal(events.at(-1),'done');
  }
});

test('All depot and shop teaching, practice and review lines have both recordings', () => {
  for (const prompt of Object.values(speech)) {
    const tracks = gradeOneMaths.narration[prompt];
    assert.ok(tracks.cedar && tracks.marin, prompt);
  }
});
