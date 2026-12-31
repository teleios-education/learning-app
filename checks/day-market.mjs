import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { dayAdventure, miniMarket } from '../src/curriculum/grade-1-maths/day-market.js';

export async function checkDayMarket(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const add = value => click('#add-coin-' + value);
  const pay = () => click('#pay-coins');
  async function learn(lesson) {
    assert.equal(await page.textContent('#activity-title'), lesson.title);
    for (const [i, step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(step.text));
      await snap(step.scene);
    }
    await click('[data-action="teach-replay"]');
    for (let i=1; i<lesson.teaching.length; i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(dayAdventure);
  for (const t of [...dayAdventure.guided, ...dayAdventure.check, dayAdventure.retry[0], dayAdventure.retry[2]]) {
    if (t.kind === 'sequence') {
      await snap(t.order.join(''));
      await page.dragAndDrop('#answer-' + t.order[0], '[data-basket="next"]');
      if (t === dayAdventure.check[0]) {
        await click('#answer-' + t.order[2]);
        assert.equal(await page.locator('.da-slots .da-tile').count(), 1);
      }
      for (const i of t.order.slice(1)) await page.press('#answer-' + i, 'Enter');
    } else {
      await snap(t.event[1]);
      if (t === dayAdventure.check[2]) await click('#answer-3');
      await click('#answer-' + t.right);
    }
    await next();
  }
  await click('[data-action="next"]');
  await learn(miniMarket);
  await click('#market-ng');
  await add(1);
  await next();
  await add(2);
  await next();
  await add(1);
  await click('#market-gb');
  assert.equal(await page.locator('[data-remove]').count(), 0);
  await page.dragAndDrop('#add-coin-2', '[data-basket="counter"]');
  await add(1);
  await snap('pounds-pay');
  await pay();
  await next();
  await add(5);
  await next();
  await click('#market-ng');
  await add(2);
  await next();
  await add(2);
  await add(2);
  await pay();
  await next();
  assert.equal(await page.locator('#market-ng').count(), 0);
  await add(5);
  await add(5);
  await pay();
  assert.equal(await page.locator('#continue').count(), 0);
  await click('[data-remove="1"]');
  await add(2);
  await snap('7p');
  await pay();
  await next();
  assert.match(await page.textContent('#instruction'), /6 pence/);
  await add(1);
  await add(5);
  await pay();
  await next();
  await checkProgress(page, 'M08', 4);
}
