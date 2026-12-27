import test from 'node:test';
import assert from 'node:assert/strict';
import { matchGroups, doubleTrouble } from '../src/curriculum/grade-1-maths/equal-groups.js';
import { createEqualGroups } from '../src/features/lesson/activities/equal-groups.js';

function setup(round) {
  const state = { roundDone: false, errors: [] };
  const game = createEqualGroups({
    task: () => round, state, report() {},
    finishRound() { state.roundDone = true; },
    error(message) { state.errors.push(message); },
  });
  game.reset();
  return { game, state, tap: dataset => game.handle({dataset}) };
}

test('a move must make every group equal and a wrong move leaves the board intact', () => {
  for (const lesson of [matchGroups,doubleTrouble]) {
    for (const round of [...lesson.guided,...lesson.check,...lesson.retry].filter(r=>['move','explain'].includes(r.kind))) {
      const high = String(round.counts.indexOf(Math.max(...round.counts)));
      const low = String(round.counts.indexOf(Math.min(...round.counts)));
      const {game,state,tap} = setup(round);
      const before = game.board();
      game.drop({group:low},high);
      assert.equal(state.errors.length,1);
      assert.equal(game.board(),before);
      tap({group:high});
      tap({group:low});
      if(round.kind==='explain') {
        tap({pick:'same'});
        assert.equal(state.roundDone,false);
        tap({pick:'different'});
      }
      assert.equal(state.roundDone,true);
    }
  }
});

test('predicting a double and building a matching wing are both required', () => {
  for(const [round] of [doubleTrouble.check,doubleTrouble.retry]) {
    const {state,tap,game} = setup(round);
    const n = round.counts[0];
    tap({pick:String(n)});
    assert.equal(state.errors.length,1);
    tap({pick:String(2*n)});
    for(let i=0;i<=n;i++) game.drop({add:'1'},'1');
    tap({check:'1'});
    assert.equal(state.roundDone,false);
    tap({undo:'1'});
    tap({check:'1'});
    assert.equal(state.roundDone,true);
    const final = game.board();
    game.drop({add:'1'},'1');
    assert.equal(game.board(),final);
  }
});

test('a different number of eggs or an uneven nest cannot pass', () => {
  const {state,tap}=setup(matchGroups.guided[1]);
  for (const group of ['1','1','1','0']) tap({group});
  tap({check:'1'});
  assert.equal(state.roundDone,false);
  tap({undo:'1'});
  tap({undo:'1'});
  tap({group:'0'});
  tap({group:'2'});
  tap({check:'1'});
  assert.equal(state.roundDone,true);
});
