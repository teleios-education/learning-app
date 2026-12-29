import test from 'node:test';
import assert from 'node:assert/strict';
import { m12 } from '../src/curriculum/grade-1-maths/m12.js';
import { coinStyles, noteValues } from '../src/features/lesson/activities/money-models.js';

test('M12 introduces each British coin and note before checking it', () => {
  for (const [i, values] of [Object.keys(coinStyles.gb),noteValues].entries()) {
    const taught = m12[i].teaching.flatMap(t => t.scene.cards.map(card=>card.value));
    assert.deepEqual(m12[i].check.map(q=>q.value), values);
    for (const value of values) assert.ok(taught.includes(value));
  }
});

test('M12 asks for one match and keeps the same unit on a fresh retry', () => {
  for (const lesson of m12) {
    for (const q of [...lesson.guided,...lesson.check,...lesson.retry]) {
      assert.equal(new Set(q.choices).size,3);
      assert.ok(q.choices.includes(q.value));
      assert.ok(q.speech.includes(q.name));
    }
    const unit = q => q.value.replace(/[0-9]/g,'');
    assert.deepEqual(lesson.retry.map(unit),lesson.check.map(unit));
  }
});
