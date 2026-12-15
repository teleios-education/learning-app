import assert from 'node:assert/strict';
import { seedTestLearner } from './account-preview.mjs';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { gradeTwoMaths } from '../src/curriculum/grade-2-maths/index.js';
import { placeDigits } from '../src/features/lesson/activities/place-blocks.js';

export async function checkGradeTwoMaths(browser, url) {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(7500);
    await page.goto(url);
    assert.equal(await page.title(), 'Teleios Learning');
    await seedTestLearner(page, 'grade-1-maths', [gradeOneMaths.lessons[0].id]);
    const click = selector => page.locator(selector).click();
    const choose = number => click(`#answer-${number}`);
    const feedback = () => page.locator('.feedback').textContent();
    const heading = () => page.locator('#activity-title').textContent();
    const chooseGrade = async grade => {
      await click('#open-courses');
      await page.locator('#course-list').getByRole('link', { name: `Grade ${grade} Maths`, exact: true }).click();
      await page.locator('#active-course').filter({ hasText: `Grade ${grade} Maths` }).waitFor();
    };
    const viewportFits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

    await click('#my-lessons');
    await click('[data-link="open-courses"]');
    const current = page.locator('#course-list [aria-current="page"]');
    assert.equal(await current.getAttribute('aria-label'), 'Grade 1 Maths');
    await current.click();
    assert.equal(await page.locator('#course-picker').isVisible(), false);
    assert.equal(await heading(), gradeOneMaths.lessons[1].title);
    await chooseGrade(2);
    assert.equal(await page.locator('#active-course').textContent(), 'Grade 2 Maths');
    assert.ok(await viewportFits(), 'Grade 2 should fit the mobile viewport');
    assert.equal(await page.locator('#unit-progress').textContent(), '0 / 5 done');
    assert.equal(await page.locator('#trail button:disabled').count(), 4);
    await click('#open-units');
    assert.equal(await page.locator('#unit-list button[data-unit]').count(), 16);
    assert.match(await page.locator('#unit-list button[data-unit="M16"]').textContent(), /Data collection, displays and interpretation/);
    await page.locator('#unit-picker').getByRole('button', { name: 'Close' }).click();
    await click('#grown');
    assert.match(await page.locator('#course-guide').textContent(), /199 to 200/);
    await page.locator('#guide').getByRole('button', { name: 'Close' }).click();

    async function write(value) {
      await page.locator('#number-response').fill(String(value));
      await click('#number-entry button');
    }

    async function playRound(task, tryFeedback) {
      const { kind, target, number } = task;
      if (kind === 'stock') {
        for (const [i, digit] of placeDigits(target).entries()) {
          for (let count = 0; count < digit; count++) await click(`#count-block-${i}-0`);
        }
        if (tryFeedback) {
          await choose(task.options.find(option => option !== target));
          assert.match(await feedback(), /each square as one hundred/);
        }
        await choose(target);
      } else if (kind === 'exchange') {
        await click('#add-one-seed');
        await click('#bundle-ones');
        await click('#pack-hundred');
        assert.match(await feedback(), new RegExp(`have ${target + 1} seeds`));
      } else if (kind === 'bridge') {
        for (const value of task.path.slice(1)) await write(value);
      } else if (kind === 'read') {
        await click(`#read-word-${number}`);
      } else if (kind === 'match') {
        await choose(number);
      } else if (kind === 'figure') {
        await write(number);
      } else if (kind === 'word') {
        await write({46: 'forty six', 85: 'eighty-five', 100: 'one hundred'}[number]);
      } else if (kind === 'build') {
        for (const [i, digit] of placeDigits(target).entries()) {
          for (let count = 0; count < digit; count++) await click(`#place-add-${i}`);
        }
        await click('#check-place-build');
        if (task.digits) {
          const [, tens, ones] = placeDigits(target);
          await choose(tens * 10);
          await choose(ones);
          if (!ones) assert.match(await feedback(), /no loose seeds/);
        }
      } else if (kind === 'partition') {
        await click('#trade-ten');
        assert.match(await feedback(), new RegExp(`still ${target}`));
        for (let i = 0; i < task.take; i++) await click('#take-one-seed');
        await choose(target - task.take);
      } else {
        const moveFlag = value => page.locator('#estimate-slider').evaluate((input, number) => {
          input.value = number;
          input.dispatchEvent(new Event('input'));
        }, value);
        await moveFlag(target > 50 ? target + 3 : target - 3);
        await click('#check-position');
        await moveFlag(target);
        await click('#check-position');
        const option = `[data-model-number="${target}"]`;
        await click(option);
        assert.equal(await page.locator(`${option} .filled`).count(), target);
        assert.ok(await viewportFits(), 'Number models should fit the mobile viewport');
        await click(option);
      }
      await click('#continue');
    }

    const firstUnit = gradeTwoMaths.lessons.filter(lesson => lesson.unitId === 'M01');
    for (const [i, entry] of firstUnit.entries()) {
      assert.equal(await heading(), entry.title);
      await page.getByRole('button', { name: 'Let’s play' }).click();
      for (const [index, round] of entry.guided.entries()) await playRound(round, i === 0 && index === 0);
      for (const round of entry.check) await playRound(round);
      assert.equal(await page.locator('#unit-progress').textContent(), `${i + 1} / 5 done`);
      if (i < firstUnit.length - 1) await click('[data-action="next"]');
    }
    assert.match(await page.locator('#instruction').textContent(), /finished Counting and place value.*Number order and counting steps/);
    await page.reload();
    await click('[data-action="next"]');
    await page.getByRole('heading', { name: 'Number Gates', exact: true }).waitFor();
    assert.equal(await page.locator('#unit-progress').textContent(), '0 / 6 done');
    await chooseGrade(1);
    assert.equal(await page.locator('#active-course').textContent(), 'Grade 1 Maths');
    assert.equal(await heading(), gradeOneMaths.lessons[1].title);
    assert.equal(await page.locator('#unit-progress').textContent(), '1 / 5 done');

    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await chooseGrade(2);
    assert.equal(await heading(), 'Number Gates');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
