import assert from 'node:assert/strict';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { lessonUnit } from '../src/curriculum/lesson-unit.js';

function activityCount(course, unit) {
  const count = course.lessons.filter(lesson => lessonUnit(lesson) === unit).length;
  assert.ok(count > 0, `Missing activities for ${course.id} ${unit}`);
  return count;
}

// Completed counts come from the test steps, totals from the curriculum.
export async function checkProgress(page, unit, done, course = gradeOneMaths) {
  const total = activityCount(course, unit);
  assert.equal(await page.textContent('#unit-progress'), `${done} / ${total} done`, `${course.id} ${unit} progress`);
}

export async function checkUnitList(page, course, completed) {
  const rows = page.locator('#unit-list > li');
  assert.equal(await rows.count(), course.units.length);
  for (const [index, unit] of course.units.entries()) {
    const row = rows.nth(index);
    const total = activityCount(course, unit.id);
    const done = course.lessons.filter(l => lessonUnit(l) === unit.id && completed.includes(l.id)).length;
    assert.equal(await row.locator('button').getAttribute('data-unit'), unit.id);
    assert.equal(await row.locator('.unit-id').textContent(), String(index + 1));
    assert.equal(await row.locator('small').textContent(), done === total ? 'Complete' : `${done} / ${total} activities done`, unit.id);
  }
}
