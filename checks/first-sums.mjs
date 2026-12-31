import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { parade,snackShop } from '../src/curriculum/grade-1-maths/first-sums.js';

export async function checkFirstSums(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('sums-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(parade);
  for (const t of [...parade.guided,...parade.check,parade.retry[1]]) {
    await snap('sums-join');
    await drag('#join-0','[data-basket="join"]');
    await page.press('#join-1','Enter');
    if(t.draw) {
      for(let i=0;i<t.first;i++) await click('#draw-0');
      if(t.scene==='shells') await click('#check-dots');
      for(let i=0;i<t.second;i++) await click('#draw-1');
      await snap('sums-draw');
      await click('#check-dots');
      if(t.scene==='animals') await click('#frogs');
    }
    await drag('#answer-'+(t.first+t.second),'[data-basket="total"]');
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(snackShop);
  for(const t of [...snackShop.guided,...snackShop.check,snackShop.retry[2]]) {
    if(t.second) {
      await drag('#add-one','[data-basket="join"]');
      for(let i=1;i<t.second;i++) await click('#add-one');
      await snap('sums-more');
      await click('#check-more');
      if(t.scene==='riders') {
        if(t.first===5) await click('#riders-0');
        await snap('sums-who');
        await click('#riders-1');
      }
    }
    await snap('sums-total');
    const answer='#answer-'+(t.first+t.second);
    if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap(answer);
    else await click(answer);
    await click('#continue');
  }
  await checkProgress(page, 'M05', 2);
}
