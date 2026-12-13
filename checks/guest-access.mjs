import assert from 'node:assert/strict';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { gradeTwoMaths } from '../src/curriculum/grade-2-maths/index.js';
import { testCredentials } from './account-preview.mjs';

export async function checkGuestAccess(page, url) {
  const gradeTwoUrl = new URL('?course=grade-2-maths', url).href;
  const account = page.locator('#account-dialog');
  const activity = page.locator('#activity');
  const click = selector => page.locator(selector).click();
  const heading = title => page.getByRole('heading', { name: title, exact: true }).waitFor();
  const closeAccount = () => account.getByRole('button', { name: 'Close', exact: true }).click();

  async function checkGuestUnits(course) {
    await click('#open-units');
    assert.equal(await page.locator('#unit-list > li').count(), course.units.length);
    assert.deepEqual(await page.locator('#unit-list [data-unit]').evaluateAll(buttons => buttons.map(button => button.dataset.unit)), ['M01']);
    assert.match(await page.locator('#unit-list > li').nth(1).textContent(), /Sign in to unlock/);
    assert.doesNotMatch(await page.locator('#unit-list').textContent(), /activities done/);
    await page.locator('#unit-picker').getByRole('button', { name: 'Close' }).click();
    assert.equal(await page.locator('#trail button:enabled').count(), 1);
    assert.match(await page.locator('#trail button:disabled').first().textContent(), /Sign in to unlock/);
    assert.equal(await page.locator('#resume-lesson').isVisible(), false);
  }

  await heading(gradeOneMaths.lessons[0].title);
  await checkGuestUnits(gradeOneMaths);
  await click('#open-reviews');
  await heading('Unit reviews');
  assert.match(await page.locator('#review-content').textContent(), /Sign in to unlock unit reviews/);
  assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 0);
  await click('#review-close');
  await page.goto(gradeTwoUrl);
  await heading(gradeTwoMaths.lessons[0].title);
  await checkGuestUnits(gradeTwoMaths);

  // The old release let guests save every activity. Those records must not unlock the new guest trail.
  await page.evaluate(ids => localStorage.setItem('number-explorers:grade-2-maths:guest-lessons', JSON.stringify(ids)),
    gradeTwoMaths.lessons.map(lesson => lesson.id));
  await page.reload();
  await checkGuestUnits(gradeTwoMaths);
  await click('#open-reviews');
  assert.match(await page.locator('#review-content').textContent(), /Sign in to unlock unit reviews/);
  assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 0);
  await click('#review-close');

  await page.goto(url);
  const firstLesson = gradeOneMaths.lessons[0];
  await heading(firstLesson.title);
  await page.getByRole('button', { name: 'Let’s play' }).click();
  for (const stage of ['guided', 'check']) {
    for (const toys of firstLesson[stage]) {
      for (const [i, toy] of toys.entries()) {
        await click(`#toy-${i}`);
        await click(`#basket-${toy}`);
      }
      for (const toy of new Set(toys)) {
        const amount = toys.filter(item => item === toy).length;
        for (let i = 0; i < amount; i++) await click(`#count-${i}`);
        await click(`#answer-${amount}`);
      }
      await click('#continue');
    }
  }
  await activity.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
  assert.match(await page.locator('#instruction').textContent(), /Ask a grown-up/);
  await page.reload();
  assert.equal(await activity.getByRole('button', { name: 'Create an account', exact: true }).isVisible(), true);
  await checkGuestUnits(gradeOneMaths);

  await activity.getByRole('button', { name: 'Sign in', exact: true }).click();
  assert.equal(await account.locator('#account-submit').textContent(), 'Sign in');
  await closeAccount();
  await activity.getByRole('button', { name: 'Create an account', exact: true }).click();
  assert.equal(await account.locator('#account-submit').textContent(), 'Create account');
  assert.ok(await account.locator('#carry-progress').isChecked());
  const credentials = testCredentials();
  async function submitAccount(lesson = gradeOneMaths.lessons[1]) {
    await account.locator('#account-username').fill(credentials.username);
    await account.locator('#account-password').fill(credentials.password);
    await click('#account-submit');
    await heading(lesson.title);
    await account.waitFor({ state: 'hidden' });
  }
  await submitAccount();
  assert.match(await page.locator('#unit-progress').textContent(), /^1 \/ 5 done$/);
  assert.equal(await page.locator('#trail button:enabled').count(), 2);

  const secondLesson = gradeOneMaths.lessons[1];
  await page.getByRole('button', { name: 'Let’s play' }).click();
  for (const { count, pack } of [...secondLesson.guided, ...secondLesson.check]) {
    for (let i = 0; i < count; i++) await click(`#count-${i}`);
    await click(pack ? '#check-picnic' : `#answer-${count}`);
    await click('#continue');
  }
  const trail = page.locator('#trail');
  if (!(await trail.isVisible())) await click('#unit-activities summary');
  await trail.getByRole('button', { name: /Sort toys/ }).click();
  await heading(firstLesson.title);
  await page.reload();
  await heading(firstLesson.title);
  assert.equal(await trail.locator('[aria-current="step"] small').textContent(), 'Done');
  assert.equal(await page.locator('#unit-progress').textContent(), '2 / 5 done');
  await click('#resume-lesson');
  await heading(gradeOneMaths.lessons[2].title);
  console.log('Passed refresh on the first of two completed activities and resume to the third.');

  await click('#open-units');
  assert.equal(await page.locator('#unit-list [data-unit]').count(), gradeOneMaths.units.length);
  await click('#unit-list [data-unit=M02]');
  assert.equal(await page.locator('#unit-code').textContent(), 'GRADE 1 · M02');
  assert.equal(await page.locator('#trail button:enabled').count(), 1);

  const otherTab = await page.context().newPage();
  try {
    await otherTab.goto(gradeTwoUrl);
    await otherTab.getByRole('button', { name: 'Account', exact: true }).waitFor();
    assert.equal(await otherTab.locator('#activity-title').textContent(), gradeTwoMaths.lessons[0].title);
    assert.equal(await otherTab.locator('#unit-progress').textContent(), '0 / 5 done');
    await click('#open-account');
    await click('#sign-out');
    await account.getByText('Signed out.', { exact: true }).waitFor();
    await closeAccount();
    await activity.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
    await checkGuestUnits(gradeOneMaths);
    await otherTab.locator('#unit-progress').filter({ hasText: /^Sign in to unlock more$/ }).waitFor();
    assert.equal(await otherTab.locator('#trail button:enabled').count(), 1);

    await activity.getByRole('button', { name: 'Sign in', exact: true }).click();
    await account.locator('#carry-progress').uncheck();
    await submitAccount(gradeOneMaths.lessons[2]);
    assert.equal(await page.locator('#unit-progress').textContent(), '2 / 5 done');
  } finally {
    await otherTab.close();
  }
  console.log('Passed guest preview, sign-up and sign-in, progress transfer, and sign-out across grades.');
}
