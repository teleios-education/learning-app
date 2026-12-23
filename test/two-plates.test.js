import test from 'node:test';
import assert from 'node:assert/strict';
import { twoPlates, bondSpeech } from '../src/curriculum/grade-1-maths/two-plates.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { createTwoPlates } from '../src/features/lesson/activities/two-plates.js';

function setup(round) {
  const events = [];
  const state = { roundDone: false };
  const game = createTwoPlates({
    state, lesson: () => twoPlates, task: () => round,
    report() {}, error: () => events.push('wrong'), choices: () => '',
    finishRound() { state.roundDone = true; events.push('done'); },
  });
  game.reset();
  return { game, events, move: piece => game.handle({ dataset: { piece: String(piece) } }),
    save: () => game.handle({ dataset: { action: 'save-parts' } }) };
}

test('every split of four works, including an empty plate, but a duplicate cannot finish', () => {
  for (let right = 0; right <= 4; right++) {
    const { game, events, move, save } = setup(twoPlates.check[0]);
    for (let i = 0; i < right; i++) move(0);
    save();
    assert.doesNotMatch(game.board(), /bond-bar/);
    game.answer(right);
    save();
    assert.equal(game.prompt(), bondSpeech['bond-again']);
    const delta = right === 4 ? -1 : 1;
    move(delta === 1 ? 0 : 1);
    save();
    game.answer(right + delta);
    assert.deepEqual(events, ['done']);
  }
});

test('moving an object back and forth keeps five and earns each split only once', () => {
  const { game, events, move } = setup(twoPlates.guided[0]);
  game.drop({ piece: '0' }, '0');
  for (let i = 0; i < 6; i++) {
    move(i % 2);
    assert.equal((game.board().match(/data-piece=/g) ?? []).length, 5);
  }
  assert.match(game.board(), /2 of 6 ways/);
  assert.deepEqual(events, []);
  move(0);
  move(0);
  for (let i = 0; i < 5; i++) move(1);
  assert.deepEqual(events, ['done']);
});

test('hidden quantities stay hidden until correct, with a different retry', () => {
  for (const t of [twoPlates.guided[2], twoPlates.check[1], twoPlates.retry[1]]) {
    const { game, events } = setup(t);
    game.answer(t.total);
    assert.match(game.board(), /bond-plate covered/);
    game.answer(t.total - t.left);
    assert.doesNotMatch(game.board(), /bond-plate covered/);
    assert.deepEqual(events, ['wrong', 'done']);
  }
  for (const line of Object.values(bondSpeech)) assert.ok(m01Narration[line]?.cedar && m01Narration[line].marin);
});
