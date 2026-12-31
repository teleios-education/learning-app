import assert from 'node:assert/strict';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { lessonUnit } from '../src/curriculum/lesson-unit.js';
import { seedTestLearner } from './account-preview.mjs';

export async function checkGradeOneReviews(browser, url) {
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true });
  const page = await context.newPage();
  const dialog = page.locator('#review-dialog');
  const content = dialog.locator('#review-content');
  const exact = (name, container = dialog) => container.getByRole('button', { name, exact: true });
  const startButtons = dialog.locator('.review-option .primary');
  const open = () => exact('Unit reviews', page).click();
  const back = () => exact('All reviews').click();
  const close = () => dialog.locator('#review-close').click();
  const courseId = gradeOneMaths.id;
  const { lessons, quizzes } = gradeOneMaths;
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  async function answer(question, wrong) {
    if (question.editGraph) {
      const check = exact('Check my graph');
      assert.ok(await check.isDisabled());
      const {items,counts} = question.recordFigure;
      await exact('Add a dot for '+items[0]).click();
      await exact('Remove a dot for '+items[0]).click();
      assert.ok(await check.isDisabled());
      for (const [i,n] of counts.entries()) {
        const delta = n-question.editGraph[i];
        for(let j=0;j<Math.abs(delta);j++) await exact((delta>0?'Add':'Remove')+' a dot for '+items[i]).click();
      }
      await check.click();
    } else if (question.triangle!==undefined) {
      assert.ok(await exact('Check my line').isDisabled());
      for (const dot of question.answer.split(' and ').reverse()) await exact(dot).click();
      await exact('Check my line').click();
    } else if (question.hunt) {
      await exact('↶ Left').click();
      await exact('Undo').click();
      for (const move of question.hunt.short) await exact({L:'↶ Left',R:'Right ↷',F:'Step'}[move]).click();
      await exact('Check my path').click();
    } else if (question.payment) {
      const {code,target,values} = question.payment;
      const label = n => code==='ng'?'₦'+n:n+'k';
      await exact(label(values[0])).click();
      await exact('Undo').click();
      assert.ok(await exact('Check my payment').isDisabled());
      let remaining=target;
      for (const n of [...values].reverse()) {
        while (remaining>=n) {
          await exact(label(n)).click();
          remaining-=n;
        }
      }
      await exact('Check my payment').click();
    } else if (question.basket) {
      const buttons = content.locator('.review-shop button');
      for (const {value} of question.basket.items.slice(2)) await buttons.filter({hasText:value+'k'}).click();
      await exact('Check my basket').click();
    } else if (question.fill) {
      assert.ok(await exact('Take out a cup').isDisabled());
      await exact('Add a cup').click();
      await exact('Take out a cup').click();
      for (let n=0; n<question.answer; n++) await exact('Add a cup').click();
      await exact('Check my jug').click();
    } else if (question.setClock) {
      const {hour,half} = question.scene.dial;
      for (let i=0; i<Math.min(hour,12-hour); i++) await exact(hour>6?'−1 hour':'+1 hour').click();
      if (half) await exact('+30 minutes').click();
      await exact('Check my clock').click();
    } else if (question.picnicShare) {
      const { total, children } = question.picnicShare;
      const plates = content.locator('.review-picnic button');
      await plates.first().click();
      await exact('Undo').click();
      assert.ok(await exact('Check my plates').isDisabled());
      for (let i=0; i<total; i++) await plates.nth(i%children).click();
      await exact('Check my plates').click();
    } else if (question.transfer) {
      await exact('Move a pear').click();
      await exact('Undo').click();
      for (let n=0; n<question.answer; n++) await exact('Move a pear').click();
      await exact('Check my tray').click();
    } else if (question.cards) {
      const [a,b] = question.answer.split(' and ');
      await exact(b).click();
      await exact(a).click();
      await exact('Check my pair').click();
    } else if (question.letters) {
      for (const letter of question.answer) {
        await exact(letter).and(content.locator('button:enabled')).first().click();
      }
      await exact('Check my word').click();
    } else if (question.numbers) {
      await exact(String(question.numbers[0])).click();
      await exact('Undo').click();
      for (const n of question.answer.split(', ')) await exact(n).click();
      await exact('Check my order').click();
    } else if (question.options) {
      const value = wrong ? question.options.find(option => option !== question.answer) : question.answer;
      await exact(String(value)).click();
    } else {
      await dialog.locator('#review-answer').fill(String(wrong ? '10000' : question.answer));
      await exact('Check my answer').click();
    }
  }

  async function finish(quiz, wrongFirst = false, best = quiz.slots.length) {
    const variants = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), `teleios:recent-quiz:${courseId}:${quiz.id}`);
    const total = quiz.slots.length;
    assert.equal(variants.length, total);
    for (const [i, index] of variants.entries()) {
      const question = quiz.slots[i][index];
      if (quiz.rounds) assert.ok(await content.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "No horizontal scrolling");
      await content.getByText(`Question ${i + 1} of ${total}`, { exact: true }).waitFor();
      assert.equal(await content.getByRole('button', {name:'Hear it'}).count(),0);
      assert.equal(await content.locator('.narration-controls:visible').count(),0);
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
    await content.getByText(`You scored ${wrongFirst ? total - 1 : total} out of ${total}`, { exact: true }).waitFor();
    assert.equal(await content.getByText(`Best score: ${best} / ${total}`, { exact: true }).count(), 1);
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
      if (quiz.rounds) {
        await finish(quiz, true, 19);
        await exact('Practise 1 question').click();
        await content.getByText('Question 1 of 1').waitFor();
        await dialog.locator('.review-tiles button').first().click();
        await exact('Continue').click();
        await content.getByText('Best score: 19 / 20').waitFor();
        await page.reload();
        await open();
        await content.getByText('Best score: 19 / 20').waitFor();
        await startButtons.nth(i).click();
      }
      const first = await finish(quiz);
      if (quiz.rounds) {
        await exact('Try new questions').click();
        const retry = await finish(quiz, true);
        assert.ok(retry.every((index, j) => index !== first[j]), 'Each slot changes on retry');
      }
      await back();
    }
    await close();
    await page.reload();
    await open();
    assert.equal(await dialog.getByText(/^Best score: 20 \/ 20$/).count(), 8);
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
      assert.equal(await other.getByText(/^Best score: 20 \/ 20$/).count(), 8);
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
