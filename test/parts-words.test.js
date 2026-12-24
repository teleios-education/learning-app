import test from 'node:test';
import assert from 'node:assert/strict';
import { parts, seedWords, lines } from '../src/curriculum/grade-1-maths/parts-words.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createNumberParts } from '../src/features/lesson/activities/number-parts.js';

test('Each whole from six to ten needs every distinct pair, including both empty parts', () => {
  const rounds = [...parts.guided, ...parts.check].filter(t => t.mode === 'all');
  assert.deepEqual(rounds.map(t => t.total).sort((a,b) => a-b),[6,7,8,9,10]);
  for (const t of rounds) {
    let done = false;
    const game = createNumberParts({task: () => t, state:{}, report() {}, finishRound() { done = true; }});
    game.reset();
    game.drop({piece:'0'},'1');
    game.drop({piece:'1'},'0');
    for (let i=0;i<t.total;i++) {
      assert.equal(done,false);
      game.drop({piece:'0'},'1');
    }
    assert.ok(done);
    assert.equal(game.board().match(/bond-sum/g).length,t.total+1);
  }
});

test('Both matching directions and memory spelling have distinct checks and matching retries', () => {
  for (const skill of ['read','number','spell']) {
    const words = seedWords.check.filter(c => c.skill === skill).map(c => c.word);
    assert.deepEqual(words, skill === 'spell' ? ['six','seven','nine'] : ['six','seven','eight','nine','ten']);
  }
  seedWords.retry.forEach((card,i) => {
    assert.equal(card.word, seedWords.check[i].word);
    assert.equal(card.skill, seedWords.check[i].skill);
    assert.notEqual(card.icon, seedWords.check[i].icon);
  });
  for (const line of Object.values(lines)) {
    const audio = gradeOneMaths.narration[line];
    assert.ok(audio?.cedar && audio?.marin);
  }
});
