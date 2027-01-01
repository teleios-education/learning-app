import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gradeOneMaths, lessons } from '../src/curriculum/grade-1-maths/index.js';
import { courses, courseFromSearch } from '../src/curriculum/catalogue.js';
import { gradeTwoMaths } from '../src/curriculum/grade-2-maths/index.js';
import { validateCatalogue, validateCourse } from '../src/curriculum/validate.js';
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

test('the 16-unit trail keeps the M01–M16 sequence with tracing before Number Steps', () => {
  assert.deepEqual(units.map(unit => unit.id), Array.from({ length: 16 }, (_, index) => `M${String(index + 1).padStart(2, '0')}`));
  assert.deepEqual(lessons.map(lesson => lesson.id), [
    'M01-L001', 'M01-L002', 'M01-L003', 'M01-L080', 'M01-L040', 'M01-L081', 'M01-L082', 'M01-L083',
    'M02-L004', 'M02-L005', 'M02-L006', 'M02-L084', 'M02-L085', 'M02-L007', 'M02-L041', 'M02-L042',
    'M03-L008', 'M03-L009', 'M03-L086', 'M03-L010', 'M03-L011', 'M03-L043',
    'M04-L087', 'M04-L012', 'M04-L013', 'M04-L088', 'M04-L089', 'M04-L014', 'M04-L015', 'M04-L016', 'M04-L017',
    'M04-L044', 'M04-L045', 'M04-L090', 'M04-L046',
    'M05-L018', 'M05-L019', 'M05-L020', 'M05-L021', 'M05-L094', 'M05-L022', 'M05-L023',
    'M05-L047', 'M05-L048', 'M05-L049',
    'M06-L024', 'M06-L025', 'M06-L026', 'M06-L027', 'M06-L028', 'M06-L029',
    'M06-L050', 'M06-L095', 'M06-L051', 'M06-L052', 'M06-L053',
    'M07-L096', 'M07-L030', 'M07-L097', 'M07-L054', 'M07-L098', 'M07-L031', 'M07-L055', 'M07-L099', 'M07-L100', 'M07-L101', 'M07-L032', 'M07-L056', 'M07-L033', 'M07-L057',
    'M08-L034', 'M08-L035', 'M08-L036', 'M08-L037', 'M08-L038', 'M08-L039',
    'M09-L102', 'M09-L058', 'M09-L103', 'M09-L104', 'M09-L059', 'M09-L105', 'M09-L106', 'M09-L060', 'M10-L061', 'M10-L107', 'M10-L062', 'M10-L063', 'M10-L108', 'M10-L109', 'M10-L064', 'M10-L110',
    'M11-L065', 'M11-L111', 'M11-L066', 'M11-L112', 'M11-L113', 'M11-L067', 'M11-L068', 'M11-L114', 'M12-L069', 'M12-L070', 'M12-L071',
    'M13-L072', 'M13-L115', 'M13-L116', 'M13-L091', 'M13-L073', 'M13-L117', 'M13-L118', 'M14-L119', 'M14-L120', 'M14-L074', 'M14-L121', 'M14-L075', 'M14-L122',
    'M15-L076', 'M15-L077', 'M15-L123', 'M15-L092', 'M15-L124', 'M15-L093', 'M16-L078', 'M16-L125', 'M16-L126', 'M16-L079', 'M16-L127', 'M16-L128',
  ]);
});

test('M01 teaches tracing from 0 to 5 and M02 repeats tracing through 10', () => {
  const m01 = lessons.find(lesson => lesson.id === 'M01-L080');
  const m02 = lessons.find(lesson => lesson.id === 'M02-L007');
  assert.equal(m01.type, 'trace');
  assert.equal(m02.type, 'trace');
  assert.deepEqual(m02.check.filter(t => t.activityType !== 'star-card').map(t => t.count).sort((a,b) => a-b), m02.guided.map(t => t.count));
  assert.equal(m01.largestChoice, 5);
  assert.deepEqual(m01.guided.map(({ count }) => count), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(m02.guided.map(({ count }) => count), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('Grade 1 checks lead to different retry problems or practice the same numeral', () => {
  for (const lesson of lessons) {
    for (const [index, round] of lesson.check.entries()) {
      const retryIndex = gradeOneMaths.retryOrder[lesson.id]?.[index] ?? index;
      const retry = lesson.retry[retryIndex];
      if (lesson.type === 'trace') assert.equal(retry.count, round.count);
      else {
        assert.notDeepEqual(retry, round, `${lesson.id} check ${index + 1}`);
        assert.ok(!lesson.guided.some(example => JSON.stringify(example) === JSON.stringify(round)),
          `${lesson.id} repeats a practice question in the check`);
      }
    }
  }
});

test('Grade 1 has one catalogue-backed review per workbook unit pair', () => {
  const pairs = units.filter((_, i) => i % 2 === 0).map((unit, i) => [unit.id, units[i * 2 + 1].id]);
  assert.deepEqual(gradeOneMaths.quizzes.map(quiz => quiz.units), pairs);
  for (const quiz of gradeOneMaths.quizzes) {
    assert.equal(quiz.slots.length, 20);
    for (const variants of quiz.slots) {
      assert.ok(variants.length >= 3);
      assert.equal(new Set(variants.map(variant => JSON.stringify(variant))).size, variants.length);
    }
  }
  const sql = readFileSync(new URL('../supabase/migrations/20261210000600_add_grade_1_maths_reviews.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-1-maths', '(G1-Q\d+)'\)/g)].map(match => match[1]),
    gradeOneMaths.quizzes.map(quiz => quiz.id));
});

test('the build validator rejects unknown activities, duplicate IDs and unknown units', () => {
  assert.doesNotThrow(() => validateCourse(gradeOneMaths, activityTypes));
  const unknown = { ...lessons[0], type: 'not-registered' };
  const courseWith = first => ({ ...gradeOneMaths, lessons: [first, ...lessons.slice(1)] });
  assert.throws(() => validateCourse(courseWith(unknown), activityTypes), /unknown activity type/);
  assert.throws(() => validateCourse(courseWith(lessons[1]), activityTypes), /duplicate lesson/);
  assert.throws(() => validateCourse(courseWith({ ...lessons[0], id: 'M17-L001' }), activityTypes), /outside its unit/);
});

test('Grade 2 M01 uses its workbook lesson IDs and has an account catalogue entry for each', () => {
  assert.doesNotThrow(() => validateCatalogue(courses, activityTypes));
  assert.equal(courseFromSearch(''), gradeOneMaths);
  assert.equal(courseFromSearch('?course=grade-2-maths'), gradeTwoMaths);
  assert.equal(courseFromSearch('?course=unknown'), gradeOneMaths);
  const planned = Array.from({ length: 5 }, (_, i) => `G2-M01-L0${i + 1}`);
  assert.deepEqual(gradeTwoMaths.lessons.filter(lesson => lesson.unitId === 'M01').map(lesson => lesson.id), planned);
  const sql = readFileSync(new URL('../supabase/migrations/20261209000100_add_grade_2_maths_m01.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M01-L\d+)'\)/g)].map(match => match[1]), planned);
});

test('Grade 2 M02–M04 use the workbook IDs and match the account catalogue', () => {
  const planned = [6, 6, 7].flatMap((count, i) => Array.from({ length: count }, (_, j) => `G2-M0${i + 2}-L0${j + 1}`));
  const released = gradeTwoMaths.lessons.filter(lesson => ['M02', 'M03', 'M04'].includes(lesson.unitId)).map(lesson => lesson.id);
  assert.deepEqual(released, planned);
  const sql = readFileSync(new URL('../supabase/migrations/20261209000200_add_grade_2_maths_m02_m04.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M\d+-L\d+)'\)/g)].map(match => match[1]), planned);
});

test('Grade 2 M05 and M06 use the workbook IDs and match the account catalogue', () => {
  const units = ['M05', 'M06'];
  const planned = units.flatMap(unit => Array.from({ length: 5 }, (_, i) => `G2-${unit}-L0${i + 1}`));
  const released = gradeTwoMaths.lessons.filter(lesson => units.includes(lesson.unitId)).map(lesson => lesson.id);
  assert.deepEqual(released, planned);
  const review = gradeTwoMaths.quizzes.find(quiz => quiz.id === 'G2-Q03');
  assert.deepEqual(review.units, units);
  const sql = readFileSync(new URL('../supabase/migrations/20261209000400_add_grade_2_maths_m05_m06.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M\d+-L\d+)'\)/g)].map(match => match[1]), planned);
  assert.match(sql, /\('grade-2-maths', 'G2-Q03'\)/);
});

test('Grade 2 fraction lessons and review match the account catalogue', () => {
  const planned = [5, 4].flatMap((count, i) => Array.from({ length: count }, (_, j) => `G2-M0${i + 7}-L0${j + 1}`));
  const units = ['M07', 'M08'];
  assert.deepEqual(gradeTwoMaths.lessons.filter(lesson => units.includes(lesson.unitId)).map(lesson => lesson.id), planned);
  assert.deepEqual(gradeTwoMaths.quizzes.find(quiz => quiz.id === 'G2-Q04').units, units);
  const sql = readFileSync(new URL('../supabase/migrations/20261210000100_add_grade_2_maths_m07_m08.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M\d+-L\d+)'\)/g)].map(match => match[1]), planned);
  assert.match(sql, /\('grade-2-maths', 'G2-Q04'\)/);
});

test('Grade 2 money lessons and review match the account catalogue', () => {
  const units = ['M09', 'M10'];
  const planned = units.flatMap(unit => Array.from({ length: 4 }, (_, i) => `G2-${unit}-L0${i + 1}`));
  assert.deepEqual(gradeTwoMaths.lessons.filter(lesson => units.includes(lesson.unitId)).map(lesson => lesson.id), planned);
  assert.deepEqual(gradeTwoMaths.quizzes.find(quiz => quiz.id === 'G2-Q05').units, units);
  const sql = readFileSync(new URL('../supabase/migrations/20261210000200_add_grade_2_maths_m09_m10.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M\d+-L\d+)'\)/g)].map(match => match[1]), planned);
  assert.match(sql, /\('grade-2-maths', 'G2-Q05'\)/);
});

test('Grade 2 measurement lessons and review match the account catalogue', () => {
  const units = ['M11', 'M12'];
  const planned = units.flatMap(unit => Array.from({ length: 5 }, (_, i) => `G2-${unit}-L0${i + 1}`));
  assert.deepEqual(gradeTwoMaths.lessons.filter(lesson => units.includes(lesson.unitId)).map(lesson => lesson.id), planned);
  assert.deepEqual(gradeTwoMaths.quizzes.find(quiz => quiz.id === 'G2-Q06').units, units);
  const sql = readFileSync(new URL('../supabase/migrations/20261210000300_add_grade_2_maths_m11_m12.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M\d+-L\d+)'\)/g)].map(match => match[1]), planned);
  assert.match(sql, /\('grade-2-maths', 'G2-Q06'\)/);
});

test('Grade 2 time and shapes lessons and review match the account catalogue', () => {
  const units = ['M13', 'M14'];
  const planned = [6, 7].flatMap((count, i) => Array.from({ length: count }, (_, j) => `G2-${units[i]}-L0${j + 1}`));
  assert.deepEqual(gradeTwoMaths.lessons.filter(lesson => units.includes(lesson.unitId)).map(lesson => lesson.id), planned);
  assert.deepEqual(gradeTwoMaths.quizzes.find(quiz => quiz.id === 'G2-Q07').units, units);
  const sql = readFileSync(new URL('../supabase/migrations/20261210000400_add_grade_2_maths_m13_m14.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M\d+-L\d+)'\)/g)].map(match => match[1]), planned);
  assert.match(sql, /\('grade-2-maths', 'G2-Q07'\)/);
});

test('Grade 2 final lessons and review match the account catalogue', () => {
  const units = ['M15', 'M16'];
  const planned = [4, 6].flatMap((count, i) => Array.from({ length: count }, (_, j) => `G2-${units[i]}-L0${j + 1}`));
  assert.deepEqual(gradeTwoMaths.lessons.filter(lesson => units.includes(lesson.unitId)).map(lesson => lesson.id), planned);
  assert.deepEqual(gradeTwoMaths.quizzes.find(quiz => quiz.id === 'G2-Q08').units, units);
  assert.equal(gradeTwoMaths.units.length, 16);
  assert.ok(gradeTwoMaths.units.every(unit => gradeTwoMaths.lessons.some(lesson => lesson.unitId === unit.id)));
  const sql = readFileSync(new URL('../supabase/migrations/20261210000500_add_grade_2_maths_m15_m16.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/\('grade-2-maths', '(G2-M\d+-L\d+)'\)/g)].map(match => match[1]), planned);
  assert.match(sql, /\('grade-2-maths', 'G2-Q08'\)/);
});

test('M07 keeps larger table practice out of core rounds and retries', () => {
  const groups = lessons.filter(entry => entry.id.startsWith('M07-')).slice(2,10);
  for (const lesson of groups) {
    for (const round of [...lesson.guided, ...lesson.check, ...lesson.retry]) {
      const total = round.total ?? round.groups * round.size;
      assert.ok(total > 0 && total <= 20, lesson.title + ' total ' + total);
    }
  }
});

test('M07 shows all workbook titles while only released activities count for unlocks', () => {
  const { outline } = units.find(unit => unit.id === 'M07');
  assert.deepEqual(outline.map(entry => entry.title), [
    'Do They Match?', 'Double Trouble', 'Count the Groups', 'Rows of Muffins',
    'Tell a Story in Groups', 'Fair Share Picnic', 'Pack the Party Bags',
    'How Many Each? How Many Bags?', 'Put the Groups Back Together',
    'What Do We Need to Find?', 'Half of a whole', 'Halfway Helpers',
    'Quarter Quest', 'Four Equal Pieces',
  ]);
  assert.deepEqual(outline.filter(entry => entry.planned).map(entry => entry.id),
    []);
  assert.deepEqual(outline.filter(entry => !entry.planned).map(entry => entry.id),
    lessons.filter(entry => entry.id.startsWith('M07-')).map(entry => entry.id));
});
