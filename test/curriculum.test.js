import assert from 'node:assert/strict';
import test from 'node:test';
import { gradeOneMaths, lessons } from '../src/curriculum/grade-1-maths/index.js';
import { validateCourse } from '../src/curriculum/validate.js';
import { activityTypes } from '../src/features/lesson/activities/index.js';

const { units } = gradeOneMaths;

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

test('the 16-unit trail and the first ten lessons match the Grade 1 workbook sequence', () => {
  assert.deepEqual(units.map(unit => unit.id), Array.from({ length: 16 }, (_, index) => `M${String(index + 1).padStart(2, '0')}`));
  assert.deepEqual(lessons.slice(0, 10).map(lesson => lesson.id), [
    'M01-L001', 'M01-L002', 'M01-L003', 'M01-L040',
    'M02-L004', 'M02-L005', 'M02-L006', 'M02-L007', 'M02-L041', 'M02-L042',
  ]);
  assert.ok(lessons.every(lesson => Number(lesson.id.slice(1, 3)) <= 8));
});

test('the build validator rejects unknown activities, duplicate IDs and unknown units', () => {
  assert.doesNotThrow(() => validateCourse(gradeOneMaths, activityTypes));
  const unknown = { ...lessons[0], type: 'not-registered' };
  const courseWith = first => ({ ...gradeOneMaths, lessons: [first, ...lessons.slice(1)] });
  assert.throws(() => validateCourse(courseWith(unknown), activityTypes), /unknown activity type/);
  assert.throws(() => validateCourse(courseWith(lessons[1]), activityTypes), /duplicate lesson/);
  assert.throws(() => validateCourse(courseWith({ ...lessons[0], id: 'M17-L001' }), activityTypes), /outside its unit/);
});
