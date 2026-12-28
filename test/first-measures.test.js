import test from 'node:test';
import assert from 'node:assert/strict';
import { dragonTail, heavyLightFull } from '../src/curriculum/grade-1-maths/first-measures.js';
import { createLength, createWeightCapacity } from '../src/features/lesson/activities/first-measures.js';

function setup(factory, round) {
  const state = { roundDone: false, errors: 0 };
  const game = factory({
    task: () => round, state, report() {}, nearbyChoices: () => '',
    error() { state.errors++; },
    finishRound() { state.roundDone = true; },
  });
  game.reset();
  return { game, state, tap: fm => game.handle({ dataset: { fm } }) };
}

test('align first and keep correct positions when the child chooses a longer strip too soon', () => {
  const { game, state, tap } = setup(createLength, dragonTail.check[1]);
  game.answer(1);
  assert.equal(state.roundDone, false);
  tap('align');
  game.answer(0);
  assert.equal(state.errors, 1);
  game.answer(1);
  assert.ok(state.roundDone);

  const strip = setup(createLength, dragonTail.check[2]);
  assert.deepEqual(dragonTail.check[2].sizes, [3,5,4]);
  for (const i of [0,1,2]) strip.game.answer(i);
  assert.equal(strip.state.errors, 1);
  assert.equal(strip.state.roundDone, false);
  strip.game.answer(1);
  assert.ok(strip.state.roundDone);
});

test('placing blocks alone cannot complete a measurement', () => {
  const { game, state, tap } = setup(createLength, dragonTail.check[0]);
  game.answer(6);
  assert.equal(state.roundDone, false);
  for (let i = 0; i < 7; i++) tap('lay-block');
  assert.equal(game.board().match(/<i>/g).length, 6);
  game.answer(5);
  assert.equal(state.errors, 1);
  game.answer(6);
  assert.ok(state.roundDone);
});

test('wrong guesses are free, but children must compare the tested objects correctly', () => {
  for (const round of [...heavyLightFull.guided, ...heavyLightFull.check, ...heavyLightFull.retry]) {
    const { game, state, tap } = setup(createWeightCapacity, round);
    const sizes = round.objects.map(o => o[2]);
    const greater = ['heavier','holds more'].includes(round.kind);
    const right = sizes.indexOf(greater ? Math.max(...sizes) : Math.min(...sizes));
    game.handle({ dataset: { guess: String(1 - right) } });
    game.answer(right);
    assert.equal(state.roundDone, false);
    if (round.kind.startsWith('holds')) {
      game.drop({ fm: 'pour' }, '1');
      assert.doesNotMatch(game.board(), /class="water"/);
      for (let i = 0; i < sizes[0] + sizes[1] - 1; i++) tap('pour');
      game.answer(right);
      assert.equal(state.roundDone, false);
      tap('pour');
    } else tap('weigh');
    assert.equal(state.errors, 0);
    game.answer(1 - right);
    assert.equal(state.errors, 1);
    assert.equal(state.roundDone, false);
    game.answer(right);
    assert.ok(state.roundDone);
  }
});

test('every check has a new example testing the same skill', () => {
  for (const lesson of [dragonTail, heavyLightFull]) {
    lesson.check.forEach((question, i) => {
      assert.equal(question.kind, lesson.retry[i].kind);
      assert.notDeepEqual(question, lesson.retry[i]);
    });
  }
});
