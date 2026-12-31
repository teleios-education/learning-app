import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { makeTen,treasure } from '../src/curriculum/grade-1-maths/make-ten.js';

export async function checkMakeTen(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('ten-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  const answer=n=>click('#answer-'+n);
  await learn(makeTen);
  for(const [a,b] of [...makeTen.guided,...makeTen.check,makeTen.retry[0]]) {
    await snap('ten-eggs');
    if(a===8&&b===6) await answer(3);
    await drag('#answer-'+(10-a),'[data-basket="ten"]');
    await click('#egg-dot');
    await click('[data-action="undo-dot"]');
    for(let i=0;i<a+b-10;i++) await click('#egg-dot');
    await snap('ten-drawing');
    await click('#check-eggs');
    await page.press('#answer-'+(a+b),'Enter');
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(treasure);
  for(const [a,b] of [...treasure.guided,...treasure.check,treasure.retry[0]]) {
    if(a<10) {
      await answer(10-a);
      if(a===9) await answer(2);
      await snap('ten-remaining');
      await answer(a+b-10);
    } else if(b) {
      await drag('.ten-bag','[data-basket="ten"]');
      assert.ok((await page.locator('#instruction').innerText()).includes((b-1)+' gem'));
      await snap('ten-moving');
      for(let i=1;i<b;i++) await click('#place-gem');
    }
    await snap('ten-sum');
    await answer(a+b);
    await click('#continue');
  }
  await checkProgress(page, 'M05', 6);
}
