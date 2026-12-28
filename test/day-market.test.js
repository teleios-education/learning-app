import test from 'node:test';
import assert from 'node:assert/strict';
import { dayAdventure, miniMarket } from '../src/curriculum/grade-1-maths/day-market.js';
import { createDayAdventure, createMiniMarket } from '../src/features/lesson/activities/day-market.js';

function setup(factory, round) {
  const state = { roundDone:false, errors:0 };
  const game = factory({
    task: () => round, state, report() {}, error() { state.errors++; },
    finishRound() { state.roundDone = true; },
  });
  game.reset();
  return { game, state, tap: dataset => game.handle({dataset}) };
}

test('the day uses a clock preview and sequences events before naming all four periods', () => {
  const [sequence, ...parts] = dayAdventure.check;
  assert.deepEqual(sequence.order.map(i => sequence.events[i][1]),
    ['Breakfast','Walk after lunch','Supper','Bedtime']);
  assert.deepEqual(parts.map(t => t.right).sort(), [0,1,2,3]);
  const {game,state} = setup(createDayAdventure,sequence);
  assert.match(game.teachingArt('clock'), /Short hand points to 8/);
  game.answer(1);
  game.answer(2);
  assert.equal(state.errors,1);
  for (const i of [3,0,2]) game.drop({answer:String(i)}, 'next');
  assert.ok(state.roundDone);
});

test('each missed period gets a new picture for that same part of the day', () => {
  for (const [i,t] of dayAdventure.check.entries()) {
    const retry = dayAdventure.retry[i];
    assert.equal(t.kind, retry.kind);
    assert.notDeepEqual(t, retry);
    if (t.kind !== 'part') continue;
    assert.equal(retry.right, t.right);
    for (const round of [t,retry]) {
      const {game,state} = setup(createDayAdventure,round);
      game.answer((t.right+1)%4);
      assert.equal(state.roundDone,false);
      game.answer(t.right);
      assert.ok(state.roundDone);
    }
  }
});

test('different exact payments work in each wallet, without carrying coins across currencies', () => {
  for (const code of ['ng','gb','pence']) {
    for (const payment of [[1,1,1,1],[2,1,1],[2,2]]) {
      const {game,state,tap} = setup(createMiniMarket, miniMarket.check[1]);
      tap({code: code === 'ng' ? 'gb' : 'ng'});
      game.answer(2);
      tap({code});
      assert.doesNotMatch(game.board(),/data-remove/);
      if (code !== 'pence') game.answer(5);
      payment.forEach(n => game.answer(n));
      tap({pay:''});
      assert.ok(state.roundDone);
    }
  }
});

test('check 7p and retry 6p in either coin order with no credit for too little or too much', () => {
  for (const round of [miniMarket.check[2],miniMarket.retry[2]]) {
    for (const payment of [[5,round.value-5],[round.value-5,5]]) {
      const {game,state,tap} = setup(createMiniMarket, round);
      tap({code:'ng'});
      assert.doesNotMatch(game.board(), /₦|£/);
      game.answer(1);
      tap({pay:''});
      assert.equal(state.roundDone,false);
      tap({remove:'0'});
      game.answer(5);
      game.answer(5);
      tap({pay:''});
      assert.equal(state.errors,2);
      assert.equal(state.roundDone,false);
      tap({remove:'1'});
      tap({remove:'0'});
      payment.forEach(n => game.drop({coin:String(n)},'counter'));
      assert.equal(state.roundDone,false);
      tap({pay:''});
      assert.ok(state.roundDone);
    }
  }
});
