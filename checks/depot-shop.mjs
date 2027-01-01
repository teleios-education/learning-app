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
      if (['deliver','hats','most','side','left'].includes(step.scene)) await snap(step.scene);
    }
    await click('[data-action="guided"]');
  }
  await learn(depot);
  for (const task of [...depot.guided,...depot.check,depot.retry[2],depot.retry[3],depot.retry[5]]) {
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
        if (task===depot.guided[0]) {
          for(let j=5;j<n;j++) await click('#count-'+j);
          await snap('count');
        }
        await choose(n);
      }
    } else if (task.loads) {
      await snap('driver');
      if (task===depot.check[3]) await choose(9);
      await page.dragAndDrop('.driver-load','#answer-'+task.loads[0]);
      for(const n of task.loads.slice(1)) await choose(n);
    } else if (task.top) {
      assert.equal(await page.locator('#answer-0').count(),0);
      await page.dragAndDrop('#partner','#pair-0');
      await snap('pair');
      for(let j=1;j<Math.min(task.top[2],task.bottom[2]);j++) await click('#pair-'+j);
      if (task === depot.check[2]) {
        await snap('compare');
        await choose(1);
      }
      await choose(task.top[2] > task.bottom[2] ? 0 : 1);
    } else {
      if(task===depot.guided[2]) await snap('guided');
      const numbers = [...task.numbers].sort((a,b) => task.reverse ? b-a : a-b);
      if (task === depot.check[5]) {
        await choose(6);
        await snap('reverse');
      }
      await page.dragAndDrop('#answer-' + numbers[0], '[data-basket="next-step"]');
      for (const n of numbers.slice(1)) await choose(n);
      if (task === depot.check[4]) {
        await snap('labels');
        for (const [i,n] of numbers.entries()) {
          const pad = page.locator('[data-write-step]').nth(i);
          await pad.scrollIntoViewIfNeeded();
          let box = await pad.boundingBox();
          const point = ([x,y]) => [box.x+(10+x*.8)*box.width/100, box.y+y*box.height/100];
          if (i===1) {
            for(let attempt=0;attempt<2;attempt++) {
              await page.mouse.move(...point([50,10]));
              await page.mouse.down();
              await page.mouse.move(...point([50,90]),{steps:8});
              await page.mouse.up();
              await click('#check-box-1');
              if (!attempt) for (let j=0;j<n;j++) await click('#star-'+j);
              else await snap('recount');
              await click('#retry-box-1');
              await pad.scrollIntoViewIfNeeded();
              box = await pad.boundingBox();
              assert.equal(await page.locator('[data-write-step="0"]').getAttribute('aria-disabled'),'true');
            }
          }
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
  await checkStickShop(page,snap);
}

export async function checkStickShop(page,snap=async()=>{}) {
  const click=selector=>page.click(selector);
  for (const [i,step] of shop.teaching.entries()) {
    if (i) await click('[data-action="teach-next"]');
    assert.ok((await page.locator('#instruction').innerText()).includes(step.text));
    if (step.scene==='change') {
      for (const n of [11,12,11,10]) {
        await page.locator('.shop-total').filter({hasText:n+' sticks'}).waitFor({timeout:5000});
        assert.equal(await page.locator('.stick-demo .loose-sticks i').count(),n-10);
        if(n===12) await snap('twelve');
      }
    }
    await snap(step.scene);
  }
  await click('[data-action="guided"]');
  for (const t of [...shop.guided,...shop.check,shop.retry[2]]) {
    assert.equal(await page.locator('#bundle-sticks').count(),t.tie ? 1 : 0);
    if (t.tie) {
      await click('#bundle-sticks');
      await click('#one');
      await click('#ten');
    } else {
      if (t.predict) {
        await click('#change-tens');
        await click('#change-ones');
        await click('#check-sticks');
        assert.equal(await page.locator('.bundle-digits').count(),0);
      }
      if (t.picture) {
        await snap('picture');
        await click('#picture-1');
        await click('#picture-2');
      }
      if (t.pack) {
        await snap('pack');
        await page.dragAndDrop('#pack','.stick-basket');
        await snap('basket');
      }
      if (t.takeAway) {
        await click('#left-10');
        assert.equal(await page.locator('#undo-stick').count(),0);
        await click('#left-11');
        await click('#check-sticks');
      }
      const delta=t.count-10-(t.startLoose??0);
      for(let i=0;i<Math.abs(delta);i++) {
        if(t.pack && i===0) await page.dragAndDrop('#add-stick','.stick-basket');
        else await click(delta>0?'#add-stick':'#undo-stick');
      }
      await click('#check-sticks');
    }
    if (t===shop.check[2]) {
      await click('#tens-0');
      assert.equal(await page.locator('#ones-0').count(),0);
    }
    await click('#tens-1');
    assert.equal(await page.locator('[aria-label="Digit in the tens box"]').textContent(),'1');
    if (t===shop.check[2]) {
      await click('#ones-0');
      assert.equal(await page.locator('#continue').count(),0);
      await snap('ones');
    }
    await click('#ones-'+(t.count-10));
    if(t.tie) {
      await click('#no-bundle');
      await click('#no-loose');
      await click('#total-10');
    } else {
      if(t===shop.check[2]) {
        await click('#total-12');
        assert.equal(await page.locator('#continue').count(),0);
        await snap('wrong-total');
      }
      await click('#total-'+t.count);
    }
    assert.equal(await page.locator('.shop-total').textContent(),t.count+' sticks');
    await click('#continue');
  }
  await checkProgress(page,'M02',8);
}
