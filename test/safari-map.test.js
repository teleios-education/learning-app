import test from 'node:test';
import assert from 'node:assert/strict';
import { shapeSafari, robotMap } from '../src/curriculum/grade-1-maths/safari-map.js';
import { createHomeMap } from '../src/features/lesson/activities/home-map.js';
import { createShapeSafari } from '../src/features/lesson/activities/shape-safari.js';

function setup(round) {
  const state = { roundDone:false, errors:0 };
  const create = round.shape ? createShapeSafari : createHomeMap;
  const game = create({
    task:() => round, state, report() {}, error() { state.errors++; },
    finishRound() { state.roundDone = true; },
  });
  game.reset();
  return { game, state, move:direction => game.handle({dataset:{direction}}) };
}

test('drawing a face still requires identifying the flat shape', () => {
  for (const t of [...shapeSafari.guided,...shapeSafari.check,...shapeSafari.retry]) {
    const {game,state} = setup(t);
    const correct = t.right ?? t.options.indexOf(t.shape);
    assert.ok(correct >= 0);
    if (t.face) {
      game.answer(correct);
      assert.equal(state.roundDone,false);
      game.drop({pencil:''},'paper');
      assert.match(game.board(),/sf-paper[^>]*><svg/);
    }
    game.answer((correct+1)%3);
    assert.equal(state.errors,1);
    assert.equal(state.roundDone,false);
    game.drop({answer:String(correct)},'star');
    assert.ok(state.roundDone);
  }
  shapeSafari.check.forEach((t,i) => {
    assert.equal(shapeSafari.retry[i].shape,t.shape);
    assert.notDeepEqual(shapeSafari.retry[i],t);
  });
});

const rounds = [...robotMap.guided,...robotMap.check,...robotMap.retry];

test('a quarter turn changes the direction without moving the robot', () => {
  for (const t of rounds.filter(t => t.kind === 'turn')) {
    const {game,state,move} = setup(t);
    const direction = t.facing === 'up' ? 'right' : 'down';
    game.drop({robot:''},String(t.goal));
    move('left');
    assert.equal(state.errors,1);
    move(direction);
    assert.equal(state.roundDone,false);
    assert.match(game.board(),new RegExp('data-basket="' + t.origin + '"><span data-robot'));
    move(direction);
    assert.ok(state.roundDone);
  }
});

test('wrong steps and long jumps cannot skip the rest of the route', () => {
  for (const t of rounds.filter(t => t.moves)) {
    const {game,state,move} = setup(t);
    game.drop({robot:''}, String(t.goal));
    for (const direction of t.moves) {
      assert.equal(state.roundDone,false);
      const before = game.board();
      move(direction === 'up' ? 'down' : 'up');
      assert.equal(game.board(),before);
      move(direction);
    }
    assert.equal(state.errors,t.moves.length);
    assert.ok(state.roundDone);
  }
});

test('the repeating unit and the relative position determine the answers', () => {
  for (const t of rounds.filter(t => t.options)) {
    const {game,state} = setup(t);
    const right = t.unit ? t.options.indexOf(t.unit.at(-1)) : t.right;
    if (!t.unit) {
      const expected = t.toy === t.origin-3 ? 'Above' : t.toy === t.origin+3 ? 'Behind' : 'Next to';
      assert.equal(t.options[right],expected);
    }
    game.answer((right+1)%3);
    assert.equal(state.errors,1);
    assert.equal(state.roundDone,false);
    game.answer(right);
    assert.ok(state.roundDone);
  }
});
