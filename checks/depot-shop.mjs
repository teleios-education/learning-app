import { checkProgress } from './unit-progress.mjs';
import { digitStrokes } from '../src/curriculum/grade-1-maths/visuals.js';
import assert from 'node:assert/strict';
import { depot, shop } from '../src/curriculum/grade-1-maths/depot-shop.js';

export async function checkDepotShop(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const choose = n => click('#answer-' + n);
  async function learn(lesson) {
    for (const [i,step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      assert.ok((await page.locator('#instruction').innerText()).includes(step.text));
      if (['lids','most','side','left'].includes(step.scene)) await snap(step.scene);
    }
    await click('[data-action="guided"]');
  }
  await learn(depot);
  for (const task of [...depot.guided,...depot.check,depot.retry[2],depot.retry[4]]) {
    if (Array.isArray(task)) {
      if (task === depot.check[0]) await snap('deliver');
      if (task === depot.guided[0]) await page.dragAndDrop('#toy-10','#basket-star');
      for (let i=10;i<task.length;i++) {
        if (i === 10) await page.dragAndDrop('#toy-10','#basket-' + task[i]);
        else {
          await click('#toy-' + i);
          await page.press('#basket-' + task[i], 'Enter');
        }
      }
      for (const key of new Set(task)) {
        const n = task.filter(t => t === key).length;
        assert.equal(await page.locator('.depot-count .token').count(),n);
        await click('#count-0');
        await choose(n);
      }
    } else if (task.top) {
      if (task === depot.check[2]) {
        await snap('compare');
        await choose(1);
      }
      await choose(task.top[2] > task.bottom[2] ? 0 : 1);
    } else {
      const numbers = [...task.numbers].sort((a,b) => task.reverse ? b-a : a-b);
      if (task === depot.check[4]) {
        await choose(6);
        await snap('reverse');
      }
      await page.dragAndDrop('#answer-' + numbers[0], '[data-basket="next-step"]');
      for (const n of numbers.slice(1)) await choose(n);
      if (task === depot.check[3]) {
        await snap('labels');
        for (const [i,n] of numbers.entries()) {
          const pad = page.locator('[data-write-step]').nth(i);
          await pad.scrollIntoViewIfNeeded();
          const box = await pad.boundingBox();
          const point = ([x,y]) => [box.x+(10+x*.8)*box.width/100, box.y+y*box.height/100];
          for (const stroke of digitStrokes[n]) {
            await page.mouse.move(...point(stroke[0]));
            await page.mouse.down();
            for (const xy of stroke.slice(1)) await page.mouse.move(...point(xy), { steps: 3 });
            await page.mouse.up();
          }
          await click('#check-box-' + i);
          assert.equal(await pad.getAttribute('aria-disabled'), 'true');
        }
      } else if (!task.reverse) {
        await click('#paper-steps');
        await click('#check-writing');
        await click('#confirm-writing');
      }
    }
    await next();
  }
  await click('[data-action="next"]');
  await learn(shop);
  for (const t of [...shop.guided,...shop.check,shop.retry[2]]) {
    assert.equal(await page.locator('#bundle-sticks').count(),t.tie ? 1 : 0);
    if (t.tie) await click('#bundle-sticks');
    else {
      if (t === shop.check[0]) await snap('shop');
      const delta = t.count - 10 - (t.startLoose ?? 0);
      if (t === shop.guided[1]) {
        await click('#check-sticks');
        assert.equal(await page.locator('.bundle-digits').count(),0);
      }
      for (let i=0;i<Math.abs(delta);i++) await click(delta > 0 ? '#add-stick' : '#undo-stick');
      await click('#check-sticks');
    }
    if (t === shop.check[2]) {
      await click('#tens-0');
      assert.equal(await page.locator('#ones-0').count(),0);
    }
    await click('#tens-1');
    assert.equal(await page.locator('[aria-label="Digit in the tens box"]').textContent(),'1');
    if (t === shop.check[2]) {
      await click('#ones-0');
      assert.equal(await page.locator('#continue').count(),0);
      await snap('ones');
    }
    await click('#ones-' + (t.count - 10));
    assert.equal(await page.locator('.shop-total').textContent(), t.count + ' sticks');
    await next();
  }
  await checkProgress(page, 'M02', 8);
}
