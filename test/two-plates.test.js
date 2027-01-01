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
    assert.match(game.prompt(), /Make 4 another way/);
    const delta = right === 4 ? -1 : 1;
    move(delta === 1 ? 0 : 1);
    save();
    game.answer(right + delta);
    assert.deepEqual(events, ['done']);
  }
});

test('moving an object back and forth keeps five and earns each split only once', () => {
  const { game, events, move } = setup(twoPlates.guided[3]);
  game.drop({ piece: '0' }, '0');
  for (let i = 0; i < 6; i++) {
    move(i % 2);
    assert.equal((game.board().match(/data-piece=/g) ?? []).length, 5);
  }
  assert.match(game.board(), /2 of 6 ways/);
  assert.deepEqual(events, []);
  for (let i = 0; i < 5; i++) move(0);
  assert.deepEqual(events, ['done']);
});

test('hidden quantities stay hidden until correct, with a different retry', () => {
  for (const t of [twoPlates.guided[1], twoPlates.check[1], twoPlates.retry[1]]) {
    const { game, events } = setup(t);
    game.answer(t.total);
    assert.match(game.board(), /plate-attempt/);
    assert.match(game.board(), t.kind==='seat' ? /plate-bus/ : /bond-plate covered/);
    game.answer(t.total - t.left);
    assert.doesNotMatch(game.board(), /bond-plate covered/);
    assert.deepEqual(events, ['wrong', 'done']);
  }
  for (const line of Object.values(bondSpeech)) assert.ok(m01Narration[line]?.cedar && m01Narration[line].marin);
});

test('four marks must use both plates and can be fixed without starting over', () => {
  const {game, events}=setup(twoPlates.guided[2]);
  const press=dataset=>game.handle({dataset});
  for(let i=0;i<4;i++) press({pad:'1'});
  press({action:'check-dots'});
  assert.deepEqual(events,[]);
  press({action:'undo-dot'});
  press({pad:'0'});
  press({action:'check-dots'});
  assert.deepEqual(events,['done']);
  assert.match(game.board(),/<b>1<\/b> and <b>3<\/b> make 4/);
});

test('wrong bus guesses show missing or extra dots before revealing the empty seats', () => {
  const {game}=setup(twoPlates.check[1]);
  game.answer(1);
  assert.match(game.board(),/class="gap"/);
  game.answer(3);
  assert.match(game.board(),/class="extra"/);
  assert.doesNotMatch(game.board(),/2 empty seats/);
  game.answer(2);
  assert.match(game.board(),/2 empty seats/);
  assert.doesNotMatch(game.board(),/plate-attempt/);
});
