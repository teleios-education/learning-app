import assert from 'node:assert/strict';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { lessonUnit } from '../src/curriculum/lesson-unit.js';
import { seedTestLearner } from './account-preview.mjs';

export async function checkGradeOneReviews(browser, url) {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true });
  const page = await context.newPage();
  const dialog = page.locator('#review-dialog');
  const content = dialog.locator('#review-content');
  const exact = (name, container = dialog) => container.getByRole('button', { name, exact: true });
  const startButtons = exact('Start ten-question review');
  const open = () => exact('Unit reviews', page).click();
  const back = () => exact('All reviews').click();
  const close = () => dialog.locator('#review-close').click();
  const courseId = gradeOneMaths.id;
  const { lessons, quizzes } = gradeOneMaths;
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  async function answer(question, wrong) {
    if (question.options) {
      const value = wrong ? question.options.find(option => option !== question.answer) : question.answer;
      await exact(String(value)).click();
    } else {
      await dialog.locator('#review-answer').fill(String(wrong ? '10000' : question.answer));
      await exact('Check my answer').click();
    }
  }

  async function finish(quiz, wrongFirst = false) {
    const variants = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), `teleios:recent-quiz:${courseId}:${quiz.id}`);
    assert.equal(variants.length, 10);
    for (const [i, index] of variants.entries()) {
      const question = quiz.slots[i][index];
      await content.getByText(`Question ${i + 1} of 10`, { exact: true }).waitFor();
      if (question.numeral !== undefined) {
        await exact('I traced it on paper').click();
        await exact('Use paper instead').click();
        await exact('Compare my number').click();
        await exact('My number matches').click();
      } else {
        await answer(question, wrongFirst && i === 0);
        if (question.followUp) await answer(question.followUp, false);
      }
      await exact('Continue').click();
    }
    await content.getByText(`You scored ${wrongFirst ? 9 : 10} out of 10`, { exact: true }).waitFor();
    assert.equal(await content.getByText('Best score: 10 / 10', { exact: true }).count(), 1);
    return variants;
  }

  try {
    page.setDefaultTimeout(7500);
    await page.goto(url);
    await seedTestLearner(page, courseId, lessons.filter(lesson => lessonUnit(lesson) === 'M01').map(lesson => lesson.id));
    await open();
    assert.equal(await startButtons.count(), 0, 'One finished unit does not unlock the pair review');
    await dialog.getByText('Finish Unit 2 to open this review.', { exact: true }).waitFor();
    await close();
    const credentials = await seedTestLearner(page, courseId, lessons.map(lesson => lesson.id));
    await open();
    assert.equal(await startButtons.count(), 8);
    await startButtons.first().click();
    let leaveWarning;
    page.once('dialog', async prompt => {
      leaveWarning = prompt.message();
      await prompt.accept();
    });
    await close();
    assert.match(leaveWarning, /progress on this attempt will be lost/);
    await open();
    assert.equal(await dialog.getByText(/^Best score:/).count(), 0);
    for (const [i, quiz] of quizzes.entries()) {
      await startButtons.nth(i).click();
      const first = await finish(quiz);
      if (i === 0) {
        await exact('Try new questions').click();
        const retry = await finish(quiz, true);
        assert.ok(retry.every((index, j) => index !== first[j]), 'Each slot changes on retry');
      }
      await back();
    }
    await close();
    await page.reload();
    await open();
    assert.equal(await dialog.getByText('Best score: 10 / 10', { exact: true }).count(), 8);
    assert.deepEqual(errors, []);

    const fresh = await browser.newContext();
    try {
      const other = await fresh.newPage();
      await other.goto(url);
      await other.locator('#open-reviews').click();
      await other.locator('#review-content .primary').click();
      await other.locator('#account-username').fill(credentials.username);
      await other.locator('#account-password').fill(credentials.password);
      await other.locator('#account-submit').click();
      await other.locator('#account-dialog').waitFor({ state: 'hidden' });
      await other.locator('#review-dialog').waitFor();
      assert.equal(await other.getByText('Best score: 10 / 10', { exact: true }).count(), 8);
      await other.goto(new URL('?course=grade-2-maths', url).href);
      await other.getByRole('button', { name: 'Account', exact: true }).waitFor();
      await other.locator('#open-reviews').click();
      assert.equal(await other.locator('#review-dialog').getByText(/^Best score:/).count(), 0);
    } finally {
      await fresh.close();
    }
  } finally {
    await context.close();
  }
}
