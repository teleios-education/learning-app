import { checkTwoPlates } from './two-plates.mjs';
import { checkPairsAndWords } from './pairs-and-words.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { checkGradeTwoMaths } from './grade-2-maths.mjs';
import { checkGradeTwoUnits } from './grade-2-units.mjs';
import { seedTestLearner, serveAccountPreview } from './account-preview.mjs';
import { checkAccountDialog } from './account-dialog.mjs';
import { checkGuestAccess } from './guest-access.mjs';
import { checkGradeOneReviews } from './grade-1-reviews.mjs';
import { checkGradeOneNarration } from './grade-1-narration.mjs';

const urlOverride = process.env.LEARNING_APP_BROWSER_URL;
if (urlOverride && !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(urlOverride).hostname)) {
  throw new Error('Use a disposable local account preview for browser checks.');
}
const preview = urlOverride ? null : await serveAccountPreview();
const url = urlOverride || preview.url;
let browser;

try {
  browser = await chromium.launch({ executablePath: process.env.LEARNING_APP_CHROMIUM });
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(7500);
  await page.goto(url);

  await checkAccountDialog(browser, url);
  await checkGuestAccess(page, url);
  await checkGradeOneNarration(browser, url);
  console.log('Passed Cedar and Marin selection, Grade 1 lessons and reviews, and offline audio.');
  await seedTestLearner(page, 'grade-1-maths', [gradeOneMaths.lessons[0].id]);
  assert.equal(await page.locator('#activity-title').textContent(), gradeOneMaths.lessons[1].title);
  assert.match(await page.locator('#unit-progress').textContent(), /^1 \/ 8 done$/);

  await page.getByRole('button', { name: 'All units' }).click();
  assert.equal(await page.locator('#unit-list > li').count(), 16);
  assert.equal(await page.locator('#unit-list button[data-unit]').count(), 16);
  assert.match(await page.locator('#unit-list > li').last().textContent(), /16.*0 \/ 2 activities done/);
  assert.equal(await page.locator('[data-quiz], #quiz').count(), 0);
  await page.locator('#unit-picker').getByRole('button', { name: 'Close' }).click();

  await seedTestLearner(page, 'grade-1-maths', ['M01-L001', 'M01-L002']);
  const exampleNext = () => page.click('[data-action="teach-next"]');
  assert.equal(await page.locator('.example-treasure span').count(), 4);
  assert.equal(await page.locator('.match-cards .matched').textContent(), '4');
  await exampleNext();
  assert.equal(await page.locator('.dot-square i').count(), 4);
  assert.match(await page.locator('.word-card').textContent(), /4four/);
  await exampleNext();
  assert.equal(await page.locator('.shell-demo .shell-catch .collect-shell').count(), 3);
  await page.click('[data-action="guided"]');
  await page.click('#open-chest');
  assert.equal(await page.locator('[data-answer]').count(), 2);
  await page.click('#answer-2');
  await page.click('#continue');
  async function buildSet(count) {
    assert.equal(await page.locator('.shell-number').textContent(), String(count));
    if (count === 2) {
      await page.dragAndDrop('#shell-0', '[data-basket=inside]');
      assert.equal(await page.locator('.shell-catch button').count(), 1);
      await page.dragAndDrop('#shell-0', '[data-basket=outside]');
      assert.equal(await page.locator('.shell-catch button').count(), 0);
    }
    await page.press('#shell-0', 'Enter');
    if (count === 5) {
      await page.click('#check-shells');
      assert.equal(await page.locator('#continue').count(), 0);
    }
    for (let i = 1; i < count; i++) await page.click('#shell-' + i);
    if (count === 2) {
      await page.click('#shell-2');
      await page.click('#check-shells');
      assert.equal(await page.locator('#continue').count(), 0);
      await page.click('#shell-2');
    }
    assert.equal(await page.locator('.shell-catch button').count(), count);
    await page.click('#check-shells');
    await page.click('#continue');
  }
  await buildSet(2);
  for (const n of [4, 1, 2, 3]) {
    assert.equal(await page.locator('.treasure-bay .token').count(), n);
    if (n === 4) {
      await page.click('#answer-1');
      assert.equal(await page.locator('#continue').count(), 0);
    }
    await page.click('#count-0');
    await page.click('#answer-' + n);
    await page.click('#continue');
  }
  await buildSet(5);
  assert.match(await page.locator('#count-0').getAttribute('aria-label'), /kite/);
  await page.click('#answer-4');
  await page.click('#continue');
  await buildSet(3);
  assert.ok(await page.locator('.card.complete').isVisible());

  // Simulate completions from a learner who finished the previous version of M01 and M02.
  const originalIds = gradeOneMaths.lessons.map(lesson => lesson.id).filter(id => Number(id.slice(-3)) <= 7);
  await seedTestLearner(page, 'grade-1-maths', originalIds);
  assert.equal(await page.locator('#activity-title').textContent(), 'Write Numbers 0–5');
  const play = () => page.getByRole('button', { name: 'Let’s play' }).click();
  const next = () => page.locator('#continue').click();
  const choose = n => page.locator(`#answer-${n}`).click();
  for (const digit of [0, 1, 2, 3, 4, 5]) {
    assert.equal(await page.locator('.star-page .filled').count(), digit);
    assert.equal(await page.locator('.digit-model').getAttribute('aria-label'), `How to write ${digit}`);
    assert.deepEqual(await page.locator('.pencil-line').evaluateAll(lines => lines.map(line => line.getAttribute('points'))),
      gradeOneMaths.visuals.digitStrokes[digit].map(points => points.join(' ')));
    await page.click('[data-action="repeat-digit"]');
    assert.equal(await page.locator('[data-action="guided"]').count(), 0);
    await exampleNext();
  }
  assert.equal(await page.locator('.digit-gallery svg').count(), 6);
  await play();
  const firstTracing = gradeOneMaths.lessons.find(lesson => lesson.id === 'M01-L080');
  async function drawDigit(n, tracing = false) {
    const pad = page.locator('#trace-pad');
    await pad.scrollIntoViewIfNeeded();
    const box = await pad.boundingBox();
    const point = ([x, y]) => [box.x + (90 + x * 1.8) * box.width / 360, box.y + y * box.height / 100];
    for (const [i, stroke] of gradeOneMaths.visuals.digitStrokes[n].entries()) {
      await page.mouse.move(...point(stroke[0]));
      await page.mouse.down();
      for (const position of stroke.slice(1)) await page.mouse.move(...point(position), { steps: 4 });
      await page.mouse.up();
      if (tracing && n === 5 && i === 0) assert.match(await page.locator('#trace-status').textContent(), /draw the dash/);
    }
  }
  for (const { count } of firstTracing.guided) {
    await choose(count);
    await page.click('[data-action="show-digit"]');
    assert.ok(await page.locator('.digit-preview').isVisible());
    assert.equal(await page.locator('.pencil-line').count(), gradeOneMaths.visuals.digitStrokes[count].length);
    await page.click('[data-action="show-digit"]');
    await drawDigit(count, true);
    await page.waitForSelector('.copy-model');
    assert.ok(await page.isDisabled('#check-digit'));
    if (count === 1) {
      await page.getByRole('button', { name: 'Use paper instead' }).click();
      await page.getByRole('button', { name: 'I wrote it on paper' }).click();
    } else {
      await drawDigit(count);
      await page.click('#check-digit');
    }
    await next();
  }
  for (const [i, { count, treat }] of [...firstTracing.check, firstTracing.retry.find(t => t.count === 4)].entries()) {
    assert.equal(await page.locator('.treat-plate span').count(), count);
    assert.equal((await page.locator('.treat-plate').textContent()).trim(), treat.repeat(count));
    assert.equal(await page.locator('.copy-model').count(), 0);
    if (count === 4 && i < firstTracing.check.length) {
      await drawDigit(1);
      await page.click('#check-digit');
      assert.equal(await page.locator('#continue').count(), 0);
      await page.click('#clear-trace');
    }
    await drawDigit(count);
    await page.click('#check-digit');
    assert.equal(await page.locator('#trace-pad').getAttribute('aria-disabled'), 'true');
    await next();
  }
  await page.reload();
  assert.ok(await page.locator('.card.complete').isVisible());
  await page.locator('[data-action="next"]').click();
  assert.equal(await page.locator('#activity-title').textContent(), 'Number Steps');
  assert.equal(await page.locator('#unit-progress').textContent(), '4 / 8 done');
  const numericOrder = async numbers => {
    for (const n of numbers) await choose(n);
  };
  const finishWritingWithPaper = async () => {
    await page.locator('#paper-steps').click();
    await page.locator('#check-writing').click();
    await page.locator('#confirm-writing').click();
    assert.ok(await page.locator('.play-board #continue').isVisible());
    await next();
  };
  await page.reload();
  await page.getByText('Count up', { exact: true }).waitFor();
  const stepNumbers = () => page.locator('.star-stairs b').allTextContents();
  assert.deepEqual(await stepNumbers(), ['0', '1', '2', '3', '4', '5']);
  await exampleNext();
  assert.equal(await page.locator('.star-copy b').count(), 6);
  await exampleNext();
  assert.deepEqual(await stepNumbers(), ['5', '4', '3', '2', '1', '0']);
  await exampleNext();
  assert.equal(await page.locator('.star-stairs .next-step b').textContent(), '4');
  await page.click('[data-action="teach-replay"]');
  for (let i = 0; i < 3; i++) await exampleNext();
  const buildStars = async count => {
    for (let i = 0; i < count; i++) await page.click('#add-star');
    await page.click('#check-stars');
  };
  await play();
  assert.match(await page.locator('#instruction').textContent(), /^Arrange the numbers in order from smallest to biggest/);
  await page.dragAndDrop('#answer-2', '[data-basket="next-step"]');
  await choose(4);
  assert.equal(await page.locator('[data-write-step]').count(), 2);
  await finishWritingWithPaper();
  await page.press('#add-star', 'Enter');
  await page.click('#check-stars');
  await finishWritingWithPaper();
  await choose(5);
  assert.equal(await page.locator('.star-stairs .next-step b').textContent(), '?');
  await numericOrder([0, 1, 2, 3, 4, 5]);
  const pads = page.locator('[data-write-step]');
  const ink = i => pads.nth(i).evaluate(canvas => canvas.toDataURL());
  const checkBox = i => page.locator(`#check-box-${i}`);
  const drawStrokes = async (i, strokes) => {
    const pad = pads.nth(i);
    await pad.scrollIntoViewIfNeeded();
    const bounds = await pad.boundingBox();
    const point = ([x, y]) => [bounds.x + (10 + x * 0.8) * bounds.width / 100, bounds.y + y * bounds.height / 100];
    for (const stroke of strokes) {
      await page.mouse.move(...point(stroke[0]));
      await page.mouse.down();
      for (const position of stroke.slice(1)) await page.mouse.move(...point(position), { steps: 4 });
      await page.mouse.up();
    }
  };
  const drawNumber = (i, digit = i) => drawStrokes(i, gradeOneMaths.visuals.digitStrokes[digit]);
  const blank = await ink(0);
  assert.ok(await checkBox(0).isDisabled());
  await drawStrokes(0, [[[20, 20], [80, 80]], [[80, 20], [20, 80]]]);
  await checkBox(0).click();
  assert.match(await page.locator('.feedback').textContent(), /one clear number/);
  assert.equal(await page.locator('.writing-confirmed').count(), 0);
  await page.getByRole('button', { name: 'Try group 1 again', exact: true }).click();
  assert.equal(await ink(0), blank);
  await drawNumber(0);
  await checkBox(0).click();
  assert.equal(await page.locator('[data-reference]:visible').textContent(), '0');
  assert.equal(await checkBox(0).count(), 0);
  assert.equal(await page.locator('.writing-confirmed').count(), 1);
  const confirmedInk = await ink(0);
  assert.notEqual(confirmedInk, blank);
  assert.equal(await pads.nth(0).getAttribute('aria-disabled'), 'true');
  await drawNumber(0, 3);
  assert.equal(await ink(0), confirmedInk);
  await drawNumber(1, 3);
  await checkBox(1).click();
  assert.match(await page.locator('.feedback').textContent(), /Count the group again/);
  assert.equal(await page.locator('.writing-confirmed').count(), 1);
  await page.getByRole('button', { name: 'Try group 2 again', exact: true }).click();
  await drawNumber(1);
  await drawNumber(2);
  await page.locator('#clear-steps').click();
  assert.equal(await ink(0), confirmedInk);
  assert.equal(await ink(1), blank);
  assert.equal(await ink(2), blank);
  assert.ok(await checkBox(2).isDisabled());
  assert.equal(await page.locator('.writing-confirmed').count(), 1);
  for (const i of [1, 2, 3, 4, 5]) {
    if (i === 4) {
      await drawStrokes(i, [
        [[52, 7], [50, 15], [41, 26], [34, 37], [28, 49], [29, 51], [48, 50], [65, 51], [83, 51]],
        [[52, 6], [53, 20], [53, 43], [54, 59], [54, 72]],
      ]);
    } else if (i === 5) {
      await drawStrokes(i, [
        [[45, 14], [46, 22], [46, 40], [53, 42], [57, 45], [59, 51], [59, 61], [54, 67], [46, 70], [32, 71]],
        [[54, 16], [70, 16], [78, 16]],
      ]);
    } else await drawNumber(i);
    await checkBox(i).click();
    assert.equal(await page.locator('.writing-confirmed').count(), i + 1);
    if (i < 5) assert.equal(await page.locator('#continue').count(), 0);
  }
  assert.equal(await page.locator('.writing-confirmed').count(), 6);
  assert.equal(await ink(0), confirmedInk);
  assert.ok(await page.locator('.play-board #continue').isVisible());
  assert.equal(await page.locator('#clear-steps').count(), 0);
  await next();
  assert.deepEqual(await stepNumbers(), ['5', '4', '?', '2', '1', '0']);
  await buildStars(4);
  assert.equal(await pads.count(), 0);
  await page.click('#remove-star');
  await page.click('#check-stars');
  assert.equal(await pads.count(), 1);
  await drawNumber(0, 3);
  await checkBox(0).click();
  assert.equal(await page.locator('.next-step b').textContent(), '3');
  await next();
  await numericOrder([0, 1, 2, 3, 4, 5]);
  assert.equal(await pads.count(), 0, 'Retry ordering without rewriting checked numbers');
  await next();
  assert.deepEqual(await stepNumbers(), ['3', '?', '1']);
  await buildStars(2);
  assert.equal(await pads.count(), 0);
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());

  await page.click('[data-action="next"]');
  await checkPairsAndWords(page);
  await page.click('[data-action="next"]');
  await checkTwoPlates(page);
  await page.click('[data-action="next"]');
  assert.equal(await page.locator('#activity-title').textContent(), 'The Empty Nest');
  for (const n of [2, 1, 0]) {
    assert.equal(await page.locator('.nest .still-egg').count(), n);
    assert.equal(await page.locator('.egg-basket .still-egg').count(), 2 - n);
    if (n) await exampleNext();
  }
  await play();
  await page.dragAndDrop('#egg-0', '[data-basket="egg-storage"]');
  assert.equal(await page.locator('.egg-basket .still-egg').count(), 1);
  await page.click('#egg-0');
  assert.equal(await page.locator('.egg-basket .still-egg').count(), 2);
  assert.equal(await page.locator('.nest .egg').count(), 0);
  await choose(0);
  await next();
  await choose(1);
  assert.equal(await page.locator('#continue').count(), 0);
  await choose(0);
  await next();
  await choose(1);
  await next();
  for (const amount of [3, 1]) {
    assert.equal(await page.locator('.nest .egg').count(), amount);
    for (let i = 0; i < amount; i++) await page.click('#egg-0');
    assert.equal(await page.locator('.egg-basket .still-egg').count(), amount);
    await choose(0);
    await next();
  }
  assert.ok(await page.locator('.card.complete').isVisible());

  await page.reload();
  await page.locator('#resume-lesson').click();
  assert.equal(await page.locator('#activity-title').textContent(), 'Parcel Sorting Depot');
  assert.equal(await page.locator('#unit-progress').textContent(), '4 / 6 done');
  await play();
  const sortParcels = async parcels => {
    for (const [i, parcel] of parcels.entries()) {
      await page.locator(`#toy-${i}`).click();
      await page.locator(`#basket-${parcel}`).click();
    }
    for (const parcel of new Set(parcels)) {
      const amount = parcels.filter(item => item === parcel).length;
      for (let i = 0; i < amount; i++) await page.locator(`#count-${i}`).click();
      await choose(amount);
    }
    await next();
  };
  const depot = gradeOneMaths.lessons.find(lesson => lesson.id === 'M02-L041');
  for (const stage of ['guided', 'check']) {
    for (const task of depot[stage]) {
      if (Array.isArray(task)) await sortParcels(task);
      else {
        assert.match(await page.locator('#instruction').textContent(), /^Arrange the house numbers in order from smallest to biggest/);
        await numericOrder([...task.numbers].sort((a, b) => a - b));
        await finishWritingWithPaper();
      }
    }
  }
  await page.locator('[data-action="next"]').click();
  assert.equal(await page.locator('#activity-title').textContent(), 'Bundle of Ten');
  assert.match(await page.locator('.model').textContent(), /One bundle holds 10 sticks/);
  await play();
  for (const [round, count] of [10, 11, 10, 12, 12].entries()) {
    assert.equal(await page.locator('#bundle-sticks').count(), round === 0 ? 1 : 0);
    if (round === 0) await page.locator('#bundle-sticks').click();
    const start = round >= 4 ? 11 : 10;
    if (start === count) {
      assert.equal(await page.locator('.bundle-tally').count(), 0);
      assert.equal(await page.locator('#check-sticks').count(), 0);
    } else {
      assert.equal(await page.locator('.bundle-digits').count(), 0);
      assert.deepEqual(await page.locator('.bundle-tally span').allTextContents(), [`Make ${count}`, `You have ${start}`]);
      assert.equal(await page.locator('.bundle-actions .primary').getAttribute('id'), start < count ? 'add-stick' : 'undo-stick');
      if (start > count) await page.locator('#undo-stick').click();
      for (let i = start; i < count + Number(round === 1); i++) await page.locator('#add-stick').click();
      await page.locator('#check-sticks').click();
    }
    if (round === 1) {
      assert.match(await page.locator('.feedback').textContent(), /You have 12 sticks. Remove 1 to make 11/);
      assert.equal(await page.locator('.bundle-digits').count(), 0);
      await page.locator('#undo-stick').click();
      assert.match(await page.locator('#instruction').textContent(), /That’s enough! Tap “Check my sticks”/);
      await page.locator('#check-sticks').click();
      await page.locator('#tens-0').click();
      assert.match(await page.locator('.feedback').textContent(), /How many bundles can you see/);
      assert.equal(await page.locator('#continue').count(), 0);
    }
    assert.match(await page.locator('#instruction').textContent(), /Count the tied bundles/);
    assert.equal(await page.locator('#ones-0').count(), 0);
    await page.locator('#tens-1').click();
    assert.equal(await page.locator('#tens-1').count(), 0);
    assert.equal(await page.locator('[aria-label="Digit in the tens box"]').textContent(), '1');
    assert.match(await page.locator('#instruction').textContent(), /Tap .* in the Ones box/);
    if (round === 0) assert.match(await page.locator('#instruction').textContent(), /There are no loose sticks. Tap 0/);
    if (round === 1 || round === 3) {
      await page.locator('#ones-0').click();
      assert.match(await page.locator('.feedback').textContent(), /Count only the loose sticks in Ones/);
      assert.equal(await page.locator('#continue').count(), 0);
    }
    await page.locator(`#ones-${count - 10}`).click();
    assert.equal(await page.locator('[aria-label="Digit in the ones box"]').textContent(), String(count - 10));
    assert.match(await page.locator('.feedback').textContent(), new RegExp(`10 sticks in the bundle and ${count - 10} loose sticks? make ${count} sticks`));
    await next();
    if (round === 3) {
      assert.match(await page.locator('.feedback').textContent(), /Try one more like the question you missed/);
      assert.equal(await page.locator('.pill').innerText(), 'Try another');
      assert.equal(await page.locator('#unit-progress').textContent(), '5 / 6 done');
    }
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '6 / 6 done');
  assert.equal(await page.locator('.card.complete [data-action="next"]').textContent(), 'Start M03');
  assert.equal(await page.locator('[data-quiz], #quiz').count(), 0);
  await page.reload();
  await page.locator('[data-action="next"]').click();
  assert.equal(await page.locator('#activity-title').textContent(), gradeOneMaths.lessons.find(lesson => lesson.id === 'M03-L008').title);

  const orderLesson = gradeOneMaths.lessons.findIndex(({ id }) => id === 'M03-L011');
  const beforeOrdering = gradeOneMaths.lessons.slice(0, orderLesson).map(({ id }) => id);
  await seedTestLearner(page, 'grade-1-maths', beforeOrdering);
  assert.equal(await page.locator('#activity-title').textContent(), 'Number Line Adventure');
  await play();
  assert.equal(await page.locator('#instruction').textContent(),
    'Arrange the numbers in order from smallest to biggest. Tap a number below to place it on the next stone');
  const stones = async () => (await page.locator('.path-stones .path-stone').allTextContents())
    .map(text => text.replace(/\s/g, ''));
  assert.deepEqual(await stones(), ['?', '?', '?']);
  await choose(12);
  assert.match(await page.locator('.feedback').textContent(), /number buttons below the stones/);
  await choose(8);
  assert.equal(await page.locator('#answer-8').count(), 0);
  assert.deepEqual(await stones(), ['8', '?', '?']);
  await choose(10);
  await choose(12);
  assert.deepEqual(await stones(), ['8', '10', '🐇12']);
  await next();
  assert.match(await page.locator('#instruction').textContent(), /stone with the question mark/);
  await choose(13);
  assert.equal(await page.locator('.path-stones .missing-stone').count(), 0);
  assert.match(await page.locator('.path-stones .landed').textContent(), /13/);
  await next();
  assert.equal(await page.locator('#instruction').textContent(),
    'Arrange the house numbers in order from smallest to biggest. Tap a number below to send the robot to that house.');
  await choose(12);
  assert.match(await page.locator('.feedback').textContent(), /house numbers below/);
  await choose(8);
  assert.match(await page.locator('.delivery-number-path .landed').textContent(), /🤖[\s\S]*8/);
  assert.match(await page.locator('.feedback').textContent(), /Parcel delivered to house 8/);
  for (const number of [10, 12]) await choose(number);
  assert.match(await page.locator('.feedback').textContent(), /All parcels delivered/);

  const cityLesson = gradeOneMaths.lessons.findIndex(({ id }) => id === 'M04-L016');
  const beforeCity = gradeOneMaths.lessons.slice(0, cityLesson).map(({ id }) => id);
  await seedTestLearner(page, 'grade-1-maths', beforeCity);
  assert.equal(await page.locator('#activity-title').textContent(), 'Build a Number City');
  await play();
  const buildCityNumber = async count => {
    for (let i = 0; i < Math.floor(count / 10); i++) await page.locator('#add-tower').click();
    for (let i = 0; i < count % 10; i++) await page.locator('#add-house').click();
    await page.locator('#check-city').click();
  };
  const city = gradeOneMaths.lessons[cityLesson];
  for (const { count, pencilOrder } of [...city.guided, ...city.check]) {
    if (pencilOrder) {
      assert.match(await page.locator('#instruction').textContent(), new RegExp(`needs ${count} pencils`));
      assert.equal(await page.locator('#add-tower').textContent(), 'Add a pack');
      if (count === 43) {
        await page.locator('#check-city').click();
        assert.match(await page.locator('.feedback').textContent(), /You packed 0 pencils/);
      }
    }
    await buildCityNumber(count);
    if (pencilOrder) {
      assert.equal(await page.locator('.pencil-pack').count(), Math.floor(count / 10));
      assert.match(await page.locator('.feedback').textContent(), /Order filled/);
    }
    await next();
  }

  // A learner who finished the previous M03 and M04 should resume at the new lessons.
  const earlierMaths = gradeOneMaths.lessons.filter(({ id }) =>
    id < 'M05' && (Number(id.slice(-3)) <= 17 || /^M0[12]-/.test(id))).map(({ id }) => id);
  await seedTestLearner(page, 'grade-1-maths', earlierMaths);
  assert.equal(await page.locator('#activity-title').textContent(), 'Number Mail 1–20');
  assert.equal(await page.locator('#unit-progress').textContent(), '4 / 5 done');
  const writeNumber = async value => {
    const field = page.locator('#number-response');
    await field.fill(String(value));
    await field.press('Enter');
  };
  const writeAndContinue = async value => { await writeNumber(value); await next(); };
  await play();
  await page.getByText('Number word guide', { exact: true }).click();
  assert.equal(await page.locator('.number-writing-guide dd').count(), 20);
  await choose(14);
  await next();
  await writeAndContinue(15);
  await writeAndContinue('five');
  await writeAndContinue(' Seven ');
  await writeAndContinue('thirteen');
  await writeAndContinue('twenty');
  await choose(8);
  await next();
  await writeAndContinue(19);
  assert.equal(await page.locator('#unit-progress').textContent(), '5 / 5 done');

  const openUnit = async id => {
    await page.getByRole('button', { name: 'All units' }).click();
    await page.locator(`[data-unit="${id}"]`).click();
  };
  await openUnit('M04');
  assert.equal(await page.locator('#activity-title').textContent(), 'Hundred Bridge');
  assert.equal(await page.locator('#unit-progress').textContent(), '6 / 9 done');
  await play();
  assert.equal(await page.locator('.hundred-chart span').count(), 100);
  for (const number of [24, 68, 100]) await writeAndContinue(number);
  assert.equal(await page.locator('.bridge-bundles span').count(), 9);
  await page.locator('#add-piece').click();
  assert.equal(await page.locator('.bridge-bundles span').count(), 10);
  await next();
  for (const number of [100, 101]) await writeNumber(number);
  await next();
  for (const number of [36, 70, 99, 100]) {
    await page.locator('.dictation-clue details').evaluate(el => el.hasAttribute('open'))
      .then(async open => { if (!open) await page.getByText('Read the number clue').click(); });
    await writeAndContinue(number);
  }
  for (const path of [[98, 99, 100, 101, 102], [101, 100, 99, 98, 97]]) {
    for (const number of path) await writeNumber(number);
    await next();
  }
  await page.locator('[data-action="next"]').click();
  assert.equal(await page.locator('#activity-title').textContent(), 'Which Way Does the Sign Face?');
  await play();
  const orderTeams = async () => {
    assert.match(await page.locator('#instruction').textContent(), /^Arrange the teams in order from the fewest points to the most/);
    for (const index of [1, 2, 0]) await page.locator(`#team-${index}`).click();
    await next();
  };
  const compare = async label => {
    await page.getByRole('button', { name: label, exact: true }).click();
    await next();
  };
  await orderTeams();
  await compare('is equal to');
  await compare('is greater than');
  await orderTeams();
  await compare('is less than');
  await compare('is greater than');
  await compare('is equal to');
  await page.locator('[data-action="next"]').click();
  assert.equal(await page.locator('#activity-title').textContent(), 'Pattern Parade');
  await play();
  const buildParade = async (core, ordinal) => {
    for (const piece of [...core, ...core]) await page.locator(`#parade-${piece}`).click();
    await page.locator('#check-parade').click();
    assert.match(await page.locator('#instruction').textContent(), /fourth/);
    await page.locator(`#parade-${ordinal}`).click();
    await next();
  };
  await buildParade(['triangle', 'triangle', 'square'], 'triangle');
  await buildParade(['bear', 'kite'], 'kite');
  await buildParade(['square', 'circle', 'triangle'], 'square');
  assert.equal(await page.locator('#unit-progress').textContent(), '9 / 9 done');
  assert.equal(await page.locator('.card.complete [data-action="next"]').textContent(), 'Start M05');
  await page.reload();
  await page.locator('[data-action="next"]').click();
  assert.match(await page.locator('#unit-code').textContent(), /M05/);

  await openUnit('M04');
  await page.locator('#my-lessons').click();
  await page.getByRole('button', { name: /Count in twos/ }).click();
  await play();
  for (const index of [0, 1, 2]) await page.locator(`#group-${index}`).click();
  await choose(6);
  await next();
  await page.getByRole('button', { name: 'Odd', exact: true }).click();
  assert.match(await page.locator('.feedback').textContent(), /left over/);
  await next();
  assert.match(await page.locator('#instruction').textContent(), /Start at 6/);
  for (const index of [0, 1, 2]) await page.locator(`#group-${index}`).click();
  await choose(12);
  await next();
  await page.getByRole('button', { name: 'Odd', exact: true }).click();
  await next();
  await page.getByRole('button', { name: 'Even', exact: true }).click();
  await next();
  assert.equal(await page.locator('#unit-progress').textContent(), '9 / 9 done');

  const beforeParade = gradeOneMaths.lessons.filter(({ id }) => id < 'M05').map(({ id }) => id);
  await seedTestLearner(page, 'grade-1-maths', beforeParade);
  await openUnit('M05');
  await play();
  for (const total of [3, 4, 4, 5]) {
    await page.locator('#step-addition').click();
    if ((await page.locator('.pill').innerText()) === 'Your turn · 1 of 2') {
      await choose(3);
      await choose(3);
    }
    if (total === 5) await page.locator('#hint').click();
    await choose(total);
    await next();
  }
  assert.equal(await page.locator('.pill').innerText(), 'Try another');
  assert.equal(await page.locator('.sum-equation').textContent(), '1 + 1 = ?');
  await page.locator('#step-addition').click();
  await choose(1);
  await choose(2);
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());

  const originalOperations = gradeOneMaths.lessons.filter(({ id }) =>
    id < 'M05' || (id < 'M07' && Number(id.slice(-3)) <= 29)).map(({ id }) => id);
  await seedTestLearner(page, 'grade-1-maths', originalOperations);
  assert.equal(await page.locator('#activity-title').textContent(), 'Three Snack Trays');
  assert.equal(await page.locator('#unit-progress').textContent(), '6 / 9 done');

  const roundsFor = id => {
    const lesson = gradeOneMaths.lessons.find(entry => entry.id === id);
    return [...lesson.guided, ...lesson.check];
  };
  const startNext = async title => {
    await page.locator('[data-action="next"]').click();
    assert.equal(await page.locator('#activity-title').textContent(), title);
    await play();
  };
  await play();
  for (const trays of roundsFor('M05-L047')) {
    for (const _ of trays) await page.locator('#join-tray').click();
    await choose(trays.reduce((sum, count) => sum + count, 0));
    await next();
  }
  const tile = symbol => page.locator(`[data-equation-tile="${symbol}"]`).click();
  await startNext('Number Sentence Builder');
  await tile('−');
  assert.match(await page.locator('.feedback').textContent(), /try the next tile again/);
  for (const round of roundsFor('M05-L048')) {
    if (round.reason) await page.locator('#verify-equation-0').click();
    else {
      const { left, operation, right } = round;
      const answer = operation === '+' ? left + right : left - right;
      const tokens = [left, operation, right, '=', answer];
      for (const blank of round.blanks) await tile(tokens[blank]);
    }
    await next();
  }

  await startNext('Tens and Ones Market');
  for (const [left, right] of roundsFor('M05-L049')) {
    const total = left + right;
    await choose(total % 10);
    await choose(Math.floor(total / 10));
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '9 / 9 done');
  await openUnit('M06');
  assert.equal(await page.locator('#activity-title').textContent(), 'Fact Family Keys');
  assert.equal(await page.locator('#unit-progress').textContent(), '6 / 10 done');
  await play();
  for (const { family: [first, second], reason } of roundsFor('M06-L050')) {
    const total = first + second;
    for (const value of [second, total, first, total, first, second, second, first]) await tile(value);
    if (reason) await page.locator('#verify-equation-0').click();
    await next();
  }

  await startNext('Zero Keeps It Still');
  for (const [first, extra, operation] of roundsFor('M06-L051')) {
    const addition = operation === '+';
    const control = addition ? '#step-addition' : '#subtraction-step';
    const bundle = addition ? '#add-ten' : '#subtract-ten';
    if (extra >= 10) await page.locator(bundle).click();
    for (let i = 0; i < extra % 10; i++) await page.locator(control).click();
    const answer = addition ? first + extra : first - extra;
    if (answer === 0) assert.equal(await page.locator('#answer--1').count(), 0);
    await choose(answer);
    await next();
  }

  await startNext('The Box on Either Side');
  for (const { left, operation, right, missing, reversed } of roundsFor('M06-L052')) {
    if (reversed) assert.equal(await page.locator('.sum-equation').textContent(), `${left - right} = □ − ${right}`);
    await tile(missing === 'left' ? left : right);
    assert.match(await page.locator('#instruction').textContent(), /Work out the result/);
    await page.locator('#verify-equation-0').click();
    await next();
  }

  await startNext('Check the Shop Count');
  for (const { before, after } of roundsFor('M06-L053')) {
    await page.locator(after > before ? '#stock-add' : '#stock-remove').click();
    await choose(Math.abs(after - before));
    await page.locator('#stock-check-0').click();
    assert.match(await page.locator('#instruction').textContent(), /know exactly how many boxes/);
    await page.locator('#stock-check-0').click();
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '10 / 10 done');
  assert.equal(await page.locator('.card.complete [data-action="next"]').textContent(), 'Start M07');
  await page.reload();
  await page.locator('[data-action="next"]').click();
  assert.match(await page.locator('#unit-code').textContent(), /M07/);

  const completedLessons = gradeOneMaths.lessons.filter(({ id }) =>
    id < 'M07' || (/^M07-/.test(id) && Number(id.slice(-3)) <= 33)).map(({ id }) => id);
  await seedTestLearner(page, 'grade-1-maths', completedLessons);
  assert.equal(await page.locator('#activity-title').textContent(), 'Rows of Muffins');
  assert.match(await page.locator('#trail [aria-current="step"]').textContent(), /Make rows with the same number/);
  assert.match(await page.locator('#instruction').textContent(), /Each line is a row/);
  assert.equal(await page.locator('#unit-progress').textContent(), '4 / 8 done');
  await play();
  for (const { rows, size } of roundsFor('M07-L054')) {
    for (let i = 0; i < rows; i++) await choose(size);
    await choose(rows * size);
    assert.equal(await page.locator('#instruction').textContent(), 'Which number sentence adds up all the rows?');
    await page.locator('#array-reason-0').click();
    await next();
  }
  const share = async ({ count, guests }) => {
    for (let i = 0; i < count; i++) await page.locator(`#give-${i % guests}`).click();
    await choose(count / guests);
  };
  await startNext('Pack the Party Bags');
  for (const round of roundsFor('M07-L055')) {
    if (round.kind === 'collection') await share(round);
    else {
      for (let i = 0; i < round.count / round.size; i++) await choose(round.size);
      await choose(round.count / round.size);
    }
    await next();
  }
  const fractions = async (id, parts) => {
    for (const round of roundsFor(id)) {
      if (round.kind === 'collection') await share(round);
      else if (round.kind === 'strip') await choose(round.length / parts);
      else if (round.kind === 'rebuild') {
        for (let i = 0; i < parts; i++) await page.locator('#rebuild-fraction').click();
      } else if (round.kind === 'notation') {
        await choose(0);
        assert.match(await page.locator('.feedback').textContent(), /numerator/);
        await choose(1);
        assert.match(await page.locator('.feedback').textContent(), /denominator/);
      } else {
        if (round.fold) await page.locator('#fold-fraction').click();
        await choose(round.correct);
      }
      await next();
    }
  };
  await startNext('Halfway Helpers');
  await fractions('M07-L056', 2);
  await startNext('Four Equal Pieces');
  await fractions('M07-L057', 4);
  assert.equal(await page.locator('#unit-progress').textContent(), '8 / 8 done');

  await startNext('Measure the Dragon’s Tail');
  for (const { kind, sizes, distance } of roundsFor('M08-L034')) {
    if (kind === 'measure') {
      for (let i = 0; i < sizes[0]; i++) await page.locator('#lay-block').click();
      await choose(sizes[0]);
    } else if (kind === 'order') {
      assert.match(await page.locator('#instruction').textContent(), /^Arrange the bridges in order from shortest to longest/);
      for (const size of [...sizes].sort((a, b) => a - b)) await choose(sizes.indexOf(size));
    } else {
      const expected = kind === 'river' ? distance : kind === 'longer' ? Math.max(...sizes) : Math.min(...sizes);
      await choose(sizes.indexOf(expected));
    }
    await next();
  }
  await startNext('Heavy, Light, Full');
  for (const { kind, objects } of roundsFor('M08-L035')) {
    const sizes = objects.map(object => object[2]);
    const choice = sizes.indexOf(kind === 'heavier' || kind === 'holds more' ? Math.max(...sizes) : Math.min(...sizes));
    await page.locator(`#guess-${1 - choice}`).click();
    await page.locator('#test-measure').click();
    await choose(choice);
    await next();
  }
  await startNext('My Day Adventure');
  for (const { kind, order, right } of roundsFor('M08-L036')) {
    if (kind === 'sequence') assert.match(await page.locator('#instruction').textContent(), /^Arrange the events in order from first to last/);
    for (const number of kind === 'sequence' ? order : [right]) await choose(number);
    await next();
  }
  await startNext('Home Mini-Market');
  for (const { kind, value } of roundsFor('M08-L037')) {
    await page.locator(kind === 'pay' ? '#market-gb' : '#market-ng').click();
    if (kind === 'coin') await choose(value);
    else {
      for (let remaining = value; remaining > 0;) {
        const coin = Math.min(remaining, 2);
        await page.locator(`#add-coin-${coin}`).click();
        remaining -= coin;
      }
      await page.locator('#pay-coins').click();
    }
    await next();
  }
  await startNext('Shape Safari at Home');
  for (const { kind, shape, options, right } of roundsFor('M08-L038')) {
    await choose(kind === 'find-example' ? right : options.indexOf(shape));
    await next();
  }
  await startNext('Robot’s Home Map');
  for (const { kind, shape, right, moves } of roundsFor('M08-L039')) {
    if (kind === 'pattern') await page.locator(`#tile-${shape}`).click();
    else if (kind === 'position') await choose(right);
    else for (const move of moves) await page.locator(`#robot-${move}`).click();
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '6 / 6 done');
  assert.match(await page.locator('#instruction').textContent(), /Next up: Measuring length, weight and how much fits/);
  await startNext('Measure the Room');
  for (const { objects, compare, ruler } of roundsFor('M09-L058')) {
    const sizes = objects.map(object => object[2]);
    for (const size of sizes) {
      if (!ruler) for (let i = 0; i < size; i++) await page.locator('#lay-room-unit').click();
      await choose(size);
    }
    if (compare?.startsWith('order')) {
      assert.match(await page.locator('#instruction').textContent(), /^Arrange the objects in order from the smallest measurement to the biggest/);
      for (const size of [...sizes].sort((a, b) => a - b)) await page.locator(`#room-object-${sizes.indexOf(size)}`).click();
      await page.locator(sizes[0] < sizes[1] ? '#room-less' : '#room-more').click();
    }
    if (compare?.endsWith('double')) await page.locator(`#room-object-${sizes.indexOf(sizes[0] * 2)}`).click();
    if (compare === 'shortest') await page.locator(`#room-object-${sizes.indexOf(Math.min(...sizes))}`).click();
    await next();
  }
  await startNext('Parcel Balance');
  for (const { objects, compare } of roundsFor('M09-L059')) {
    await page.locator('#lab-object-0').click();
    const sizes = objects.map(object => object[2]);
    for (const size of sizes) {
      for (let i = 0; i < size; i++) await page.locator('#lab-add').click();
      await page.locator('#lab-add').click();
      assert.match(await page.locator('.lab-scale').textContent(), /Weights side is lower/);
      await page.locator('#lab-remove').click();
      await choose(size);
    }
    const expected = compare === 'heavier' ? Math.max(...sizes) : Math.min(...sizes);
    await page.locator(`#lab-object-${sizes.indexOf(expected)}`).click();
    await next();
  }
  await startNext('Fill-to-the-Line Lab');
  for (const { kind, objects, compare, unitSize, full, start } of roundsFor('M09-L060')) {
    if (kind === 'fraction') await choose(start === 0 ? 0 : start === full ? 3 : start === full / 2 ? 2 : 1);
    else if (kind === 'remaining') {
      for (let i = start; i < full; i++) await page.locator('#lab-add').click();
      await choose(full - start);
    } else {
      const sizes = objects.map(object => object[2]);
      for (const size of sizes) {
        for (let i = 0; i < size; i++) await page.locator('#lab-add').click();
        await choose(size * (unitSize ?? 1));
      }
      const expected = compare === 'holds most' ? Math.max(...sizes) : Math.min(...sizes);
      await page.locator(`#lab-object-${sizes.indexOf(expected)}`).click();
    }
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '3 / 3 done');

  await startNext('What Happens When?');
  for (const { kind, order, right } of roundsFor('M10-L061')) {
    for (const answer of kind === 'sequence' ? order : [right]) await choose(answer);
    await next();
  }
  await startNext('Calendar Trail');
  for (const { kind, today, month, year } of roundsFor('M10-L062')) {
    const expected = {
      yesterday: today - 1, tomorrow: today + 1, week: 7,
      'now-month': month, 'next-month': month + 1, year,
    }[kind];
    if (kind === 'tomorrow') assert.match(await page.locator(`#answer-${expected}`).textContent(), /Monday/);
    await choose(expected);
    await next();
  }
  await startNext('Which Takes Longer?');
  for (const { kind, unit, amount, records, question, start, end } of roundsFor('M10-L063')) {
    if (kind === 'unit') await choose(['seconds', 'minutes', 'hours'].indexOf(unit));
    else if (kind === 'hours') await choose(end - start);
    else if (kind === 'timer') {
      const realTimer = page.getByText('Time a real activity', { exact: true });
      if (await realTimer.count()) {
        await realTimer.click();
        await page.locator('#real-timer').click();
        await page.locator('#real-timer').click();
        assert.match(await page.locator('.number-writing-guide').textContent(), /Write down the real time: [0-9]+ seconds/);
      }
      for (let i = 0; i < amount; i++) await page.locator('#tick-timer').click();
      await choose(amount);
    } else {
      const times = records.map(record => record[1]);
      const expected = question === 'earlier' || question === 'quicker' ? Math.min(...times) : Math.max(...times);
      await choose(times.indexOf(expected));
    }
    await next();
  }
  await startNext('Clock Hands Workshop');
  for (const { kind, hour, half, outing } of roundsFor('M10-L064')) {
    if (outing) assert.match(await page.locator('#instruction').textContent(), new RegExp(outing));
    if (kind === 'read') await choose(0);
    else {
      await page.locator(`#clock-position-${half ? 6 : 12}`).click();
      if (half) {
        await page.locator(`#clock-position-${hour}`).click();
        assert.match(await page.locator('.feedback').textContent(), /short hand is halfway/);
        await page.locator('#clock-between').click();
      }
      await page.locator(`#clock-position-${hour}`).click();
      if (outing) assert.match(await page.locator('.feedback').textContent(), /Teddy is ready/);
      if (hour === 12 && half) assert.match(await page.locator('.lesson-clock').getAttribute('aria-label'), /between 12 and 1/);
    }
    await next();
  }
  // Only the missed half-past setting question comes back with a new time.
  if (!(await page.locator('.card.complete').count())) {
    assert.match(await page.locator('.feedback').textContent(), /Try one more like the question you missed/);
    assert.match(await page.locator('#instruction').textContent(), /Show half past 6/);
    await page.locator('#clock-position-6').click();
    await page.locator('#clock-between').click();
    await page.locator('#clock-position-6').click();
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '4 / 4 done');
  assert.match(await page.locator('#instruction').textContent(), /Next up: Nigerian money and kobo/);
  const choosePrinted = async value => {
    await page.locator('[data-answer]').filter({ has: page.getByText(value, { exact: true }) }).click();
  };
  await startNext('Kobo Coin Detective');
  for (const { kind, value, paper, outline } of roundsFor('M11-L065')) {
    if (kind === 'trace') {
      if (paper === 'brown') {
        const pad = page.locator('#coin-outline-pad');
        await pad.scrollIntoViewIfNeeded();
        const box = await pad.boundingBox();
        await page.mouse.move(box.x + 130, box.y + 60);
        await page.mouse.down();
        for (let i = 1; i <= 32; i++) {
          const angle = 2 * Math.PI * i / 32;
          await page.mouse.move(box.x + 90 + 40 * Math.cos(angle), box.y + 60 + 40 * Math.sin(angle));
        }
        await page.mouse.up();
      } else {
        await page.locator('#paper-coin-trace').click();
        await page.locator('#paper-traced').click();
      }
      await choose(outline);
    } else if (kind === 'unit') await choose(value.startsWith('₦') ? 1 : 0);
    else if (kind === 'pair') await choosePrinted(value);
    else await page.getByRole('button', { name: value, exact: true }).click();
    await next();
  }
  const payAmount = async (price, values) => {
    for (const value of values) {
      for (; price >= value; price -= value) await page.locator(`#add-money-${value}`).click();
    }
    await page.locator('#check-payment').click();
  };
  await startNext('The Kobo Till');
  for (const { price } of roundsFor('M11-L066')) {
    assert.match(await page.locator('.money-price').textContent(), /The 5k coin is from long ago/);
    await payAmount(price, [10, 5, 1]);
    await choose(price);
    await next();
  }
  await startNext('Little Change Counter');
  for (const { price, paid } of roundsFor('M11-L067')) {
    for (let value = price; value < paid; value++) await page.locator('#step-kobo').click();
    await choose(paid - price);
    await page.locator('#verify-kobo-0').click();
    await next();
  }
  await startNext('Split the Kobo Pot');
  for (const { total, parts } of roundsFor('M11-L068')) {
    const each = total / parts;
    for (let dealt = 0; dealt < each;) {
      const step = each - dealt >= 5 ? 5 : 1;
      await page.locator(`#deal-kobo-${step}`).click();
      dealt += step;
    }
    await choose(each);
    await page.locator('#verify-kobo-0').click();
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '4 / 4 done');

  await startNext('Pounds and Pence Match');
  for (const { kind, value } of roundsFor('M12-L069')) {
    if (kind === 'unit') await choose(value.startsWith('£') ? 1 : 0);
    else await page.getByRole('button', { name: value, exact: true }).click();
    await next();
  }
  await startNext('Note Detective');
  for (const { kind, value } of roundsFor('M12-L070')) {
    if (kind === 'note-price') await choosePrinted(value);
    else await page.getByRole('button', { name: value, exact: true }).click();
    await next();
  }
  await startNext('Two Pretend Shops');
  await page.locator('#wallet-ng').click();
  assert.match(await page.locator('.feedback').textContent(), /The price tag uses British pounds/);
  assert.equal(await page.locator('[data-add-money]').count(), 0);
  for (const { kind, price, code } of roundsFor('M12-L071')) {
    await page.locator(`#wallet-${code}`).click();
    if (kind === 'shop') await payAmount(price, [2, 1]);
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '3 / 3 done');
  assert.match(await page.locator('#instruction').textContent(), /Next up: Flat and solid shapes/);
  await startNext('Shape Match Studio');
  const shapeLabel = shape => shape === 'cuboid' ? 'Other cuboid' : shape[0].toUpperCase() + shape.slice(1);
  await page.locator('#turn-shape').press('Enter');
  assert.equal(await page.locator('#turn-shape').getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Triangle', exact: true }).click();
  assert.match(await page.locator('.feedback').textContent(), /Count the corners/);
  for (const { kind, shape, part } of roundsFor('M13-L072')) {
    if (kind === 'bus-part' && part === 'wheel') {
      assert.match(await page.locator('.geometry-bus').getAttribute('aria-label'), /empty wheel spot/);
      await page.getByRole('button', { name: 'Triangle', exact: true }).click();
      assert.equal(await page.locator('.bus-part-slot .geometry-triangle').count(), 1);
      assert.match(await page.locator('.feedback').textContent(), /does not fit/);
      assert.equal(await page.locator('#continue').count(), 0);
    }
    if (kind === 'square-reason') await page.getByRole('button', { name: 'All four sides are equal' }).click();
    else await page.getByRole('button', { name: shapeLabel(shape), exact: true }).click();
    if (kind === 'bus-part') {
      assert.match(await page.locator('.geometry-bus').getAttribute('aria-label'), new RegExp(`fitted ${part}`));
      assert.equal(await page.locator(`.bus-part-slot .geometry-${shape}`).count(), 1);
    }
    await next();
  }

  await startNext('Box, Ball or Pyramid?');
  await page.locator('#turn-shape').click();
  assert.equal(await page.locator('#turn-shape').getAttribute('aria-pressed'), 'true');
  for (const { kind, shape } of roundsFor('M13-L073')) {
    if (kind === 'cube-reason') await page.getByRole('button', { name: 'All six faces are squares' }).click();
    else await page.getByRole('button', { name: shapeLabel(shape), exact: true }).click();
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '2 / 2 done');
  await startNext('Toy Delivery Route');
  await choose(1);
  assert.match(await page.locator('.feedback').textContent(), /Find the objects in the clue/);
  const directionFor = { '-5': 'forwards', 5: 'backwards', '-1': 'left', 1: 'right' };
  for (const { kind, path, goal, options } of roundsFor('M14-L074')) {
    if (path) {
      for (let i = 1; i < path.length; i++) {
        const direction = directionFor[path[i] - path[i - 1]];
        const expected = kind === 'describe' ? /square with the pin/ : new RegExp(direction);
        assert.match(await page.locator('#instruction').textContent(), expected);
        await page.locator(`#delivery-${direction}`).click();
      }
    } else await choose(kind === 'box' ? options.indexOf(goal) : goal);
    await next();
  }

  await startNext('Turn the Robot');
  const headings = ['up', 'right', 'down', 'left'];
  const turnRound = async ({ start, quarters, direction }, rejectWrongDirection = false) => {
    const signed = quarters * (direction === 'clockwise' ? 1 : -1);
    const facing = headings[(headings.indexOf(start) + signed + 4) % 4];
    await choose(headings.indexOf(facing));
    if (rejectWrongDirection) {
      for (let i = 0; i < quarters; i++) await page.locator('#turn-anticlockwise').click();
      assert.equal(await page.locator('.turn-dial').getAttribute('aria-label'), `The robot faces ${facing}`);
      await page.locator('#check-turn').click();
      assert.match(await page.locator('.feedback').textContent(), /number of quarter turns and the direction/);
      assert.equal(await page.locator('#continue').count(), 0);
      await page.locator('#reset-turn').click();
    }
    for (let i = 0; i < quarters; i++) await page.locator(`#turn-${direction}`).click();
    assert.equal(await page.locator('.turn-dial').getAttribute('aria-label'), `The robot faces ${facing}`);
    await page.locator('#check-turn').click();
    await next();
  };
  const turnLesson = gradeOneMaths.lessons.find(lesson => lesson.id === 'M14-L075');
  for (const round of turnLesson.guided) await turnRound(round);
  for (const round of turnLesson.check) await turnRound(round, round.quarters === 4);
  assert.match(await page.locator('.feedback').textContent(), /Try one more like the question you missed/);
  await turnRound(turnLesson.retry[3]);

  assert.equal(await page.locator('#unit-progress').textContent(), '2 / 2 done');
  assert.match(await page.locator('#instruction').textContent(), /Next up: Collecting and grouping data/);
  const surveyGroup = (groups, value) => groups.findIndex(([low, high]) => value >= low && value <= high);
  const sortSurvey = async (group, value) => {
    await page.locator(`#survey-group-${group}`).click();
    assert.match(await page.locator('.feedback').textContent(), /Card sorted/);
    assert.match(await page.locator('.survey-group').nth(group).textContent(), new RegExp(String(value)));
  };

  await startNext('Birthday Card Survey');
  for (const [round, { values, groups, target }] of roundsFor('M15-L076').entries()) {
    for (const [i, age] of values.entries()) {
      if (round === 0 && i === 0) await page.locator('#open-survey-card').click();
      else assert.equal(await page.locator('#open-survey-card').count(), 0);
      assert.match(await page.locator('.survey-current').textContent(), new RegExp(String(age)));
      const group = surveyGroup(groups, age);
      if (round === 0 && i === 0) {
        await page.locator(`#survey-group-${(group + 1) % 3}`).click();
        assert.match(await page.locator('.feedback').textContent(), /includes 6/);
        assert.equal(await page.locator('.survey-card').count(), 0);
      }
      await sortSurvey(group, age);
    }
    await choose(values.filter(age => surveyGroup(groups, age) === target).length);
    await next();
  }

  await startNext('Height Line-Up');
  for (const { heights, groups, target } of roundsFor('M15-L077')) {
    for (const [,, height] of heights) {
      assert.match(await page.locator('.survey-ruler').getAttribute('aria-label'), new RegExp(height + ' centimetre'));
      await choose(height);
      await sortSurvey(surveyGroup(groups, height), height);
    }
    await choose(heights.filter(([,, height]) => surveyGroup(groups, height) === target).length);
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '2 / 2 done');

  await startNext('Choose a Maths Model');
  for (const [round, { kind, a, b }] of roundsFor('M16-L078').entries()) {
    if (round === 0) {
      await page.locator('#model-line').click();
      assert.match(await page.locator('.feedback').textContent(), /last part of the story/);
    }
    await page.locator(`#model-${kind}`).click();
    const solution = { join: a + b, compare: a - b, line: a - b, rows: a * b, frame: b - a, share: a / b };
    await choose(solution[kind]);
    if (round === 0) {
      await page.locator('#model-reason-1').click();
      assert.match(await page.locator('.feedback').textContent(), /stands for/);
    }
    await page.locator('#model-reason-0').click();
    await next();
  }

  await startNext('Plan a Toy Picnic');
  const unitsFor = { length: 'blocks', weight: 'weights', liquid: 'scoops', time: 'seconds' };
  const finishPicnicRound = async ({ kind, amounts, goal }) => {
    await page.locator(`#picnic-unit-${unitsFor[kind]}`).click();
    for (const amount of amounts) {
      for (let i = 0; i < amount; i++) await page.locator('#picnic-measure').click();
      await choose(amount);
    }
    const records = await page.locator('.measurement-records dd').allTextContents();
    assert.deepEqual(records, amounts.map(amount => `${amount} ${unitsFor[kind]}`));
    const result = kind === 'length' ? goal : kind === 'liquid' ? Math.max(...amounts) : Math.min(...amounts);
    await page.locator(`#picnic-item-${amounts.indexOf(result)}`).click();
    await page.locator('#picnic-reason-0').click();
    await next();
  };
  await page.locator('#picnic-unit-seconds').click();
  assert.match(await page.locator('.feedback').textContent(), /what you need to measure/);
  for (const round of roundsFor('M16-L079')) await finishPicnicRound(round);

  assert.equal(await page.locator('#unit-progress').textContent(), '2 / 2 done');
  assert.equal(await page.locator('#activity-title').textContent(), 'You’re a Number Explorer!');
  await page.reload();
  assert.match(await page.locator('#instruction').textContent(), /You finished all 16 units/);
  await page.getByRole('button', { name: 'Choose a unit' }).click();
  assert.equal(await page.locator('#unit-list > li').count(), 16);
  assert.equal(await page.locator('#unit-list small').filter({ hasText: /^Complete$/ }).count(), 16);

  // A learner can finish M16 early while first-unit activities still need practice.
  const finalLessonIds = gradeOneMaths.lessons.slice(-2).map(lesson => lesson.id);
  await seedTestLearner(page, 'grade-1-maths', finalLessonIds);
  assert.equal(await page.locator('.card.complete').count(), 0);
  assert.match(await page.locator('#unit-code').textContent(), /M01/);
  await page.getByRole('button', { name: 'All units' }).click();
  assert.match(await page.locator('[data-unit="M16"]').textContent(), /Complete/);
  assert.deepEqual(errors, []);
  console.log('Passed mobile checks for all 16 units, saved progress and course completion.');
  await checkGradeOneReviews(browser, url);
  console.log('Passed all eight Grade 1 Unit Reviews, changed questions, and synced best scores.');
  await checkGradeTwoMaths(browser, url);
  console.log('Passed Grade 2 M01, grade switching, separate progress and offline navigation.');
  await checkGradeTwoUnits(browser, url);
  console.log('Passed Grade 2 M02–M16, resumed tracing and review scores.');
} finally {
  await browser?.close();
  await preview?.close();
}
