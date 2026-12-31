import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { socks, patrol } from '../src/curriculum/grade-1-maths/sock-pairs.js';

async function play(page,lesson,snap) {
  const click=s=>page.click(s);
  assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
  for(const [i,t] of lesson.teaching.entries()) {
    if(i) await click('[data-action="teach-next"]');
    if([5,'pack','compare'].includes(t.scene)) await snap('teach-'+t.scene);
  }
  await click('[data-action="guided"]');
  for(const t of [...lesson.guided,...lesson.check,lesson.retry[0]]) {
    const miss=t===lesson.check[0];
    if(t.pairs) {
      for(let i=0;i<t.pairs;i++) await click('#pack-'+i);
      if(miss) {
        assert.equal(await page.locator('#pack-5 strong').textContent(),'?');
        await snap('packed');
        await click('#total-10');
      }
      await click('#total-'+(t.from+2*t.pairs));
    } else {
      assert.equal(await page.locator('[data-piece]').count(),t.n);
      if(miss) await snap('buttons');
      for(let i=0;i+1<t.n;i+=2) {
        if(i===0) await page.dragAndDrop('#piece-0','#piece-1');
        else {
          await page.press('#piece-'+i,'Enter');
          if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#piece-'+(i+1));
          else await click('#piece-'+(i+1));
        }
      }
      if(t.n%2) await click('#piece-'+(t.n-1));
      assert.equal(await page.locator('.partner-duo').count(),Math.floor(t.n/2));
      if(miss) {
        await snap('leftover');
        await click('#pick-Even');
      }
      await click(t.n%2?'#pick-Odd':'#pick-Even');
    }
    await click('#continue');
  }
  await page.locator('[data-action="next"]').waitFor();
}
export async function checkPatrol(page,snap=async()=>{}) {
  await play(page,patrol,snap);
}
export async function checkSockPairs(page,snap=async()=>{}) {
  await play(page,socks,snap);
  await page.click('[data-action="next"]');
  await checkPatrol(page,snap);
  await checkProgress(page, 'M04', 6);
}
