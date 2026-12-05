import assert from 'node:assert/strict';
import test from 'node:test';
import { lessons, units } from '../src/lessons.js';
import { unitQuizzes } from '../src/quizzes.js';

test('Maths lessons have unique IDs, follow unit order and include all activity stages', () => {
  const ids = new Set();
  const unitPositions = new Map(units.map(({ id }, index) => [id, index]));
  let previousUnit = -1;

  for (const lesson of lessons) {
    assert.match(lesson.id, /^M\d{2}-L\d{3}$/);
    assert.ok(!ids.has(lesson.id), `Duplicate lesson ID: ${lesson.id}`);
    ids.add(lesson.id);
    const unit = unitPositions.get(lesson.id.split('-')[0]);
    assert.ok(Number.isInteger(unit) && unit >= previousUnit, `Invalid unit order: ${lesson.id}`);
    previousUnit = unit;
    for (const stage of ['guided', 'check', 'retry']) {
      assert.ok(Array.isArray(lesson[stage]) && lesson[stage].length > 0,
        `${lesson.id} needs ${stage} activities`);
    }
  }
});

test('every released pair of units has one quiz in trail order', () => {
  const released = new Set(lessons.map(lesson => lesson.id.split('-')[0]));
  const pairedUnits = units.filter(unit => released.has(unit.id)).map(unit => unit.id);
  if (pairedUnits.length % 2 === 1) pairedUnits.pop();

  assert.deepEqual(unitQuizzes.flatMap(quiz => quiz.units), pairedUnits);
  for (const quiz of unitQuizzes) {
    assert.equal(quiz.units.length, 2);
    assert.equal(quiz.id, quiz.units.join('-'));
  }
});
