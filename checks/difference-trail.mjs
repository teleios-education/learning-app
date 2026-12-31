import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { difference,trail } from '../src/curriculum/grade-1-maths/difference-trail.js';

export async function checkDifferenceTrail(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('gap-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  const answer=n=>click('#answer-'+n);
  await learn(difference);
  for(const t of [...difference.guided,...difference.check,difference.retry[0]]) {
    await page.dragAndDrop('#pair-0 span:first-child','[data-basket="partner-0"]');
    await page.press('#pair-1','Enter');
    if(Math.min(t.a,t.b)>2) await click('[data-action="pair-rest"]');
    for(const q of t.questions) {
      if(t.a===9&&q==='more') await answer(16);
      await snap('gap-'+t.scene+'-'+q);
      await answer(q==='total'?t.a+t.b:Math.abs(t.a-t.b));
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(trail);
  for(const [a,b] of [...trail.guided,...trail.check,trail.retry[1]]) {
    if(a>10&&a-b<10) {
      await snap('gap-first');
      await drag('#answer-'+(a-10),'[data-basket="result"]');
      if(a===14) {
        await answer(6);
        assert.match(await page.locator('#activity').innerText(),/You already moved 4/);
      }
      await snap('gap-second');
      await answer(b-(a-10));
    } else {
      await drag('#rock-'+(a-1),'[data-basket="bank"]');
      await snap('gap-moving-'+a);
      for(let i=1;i<b;i++) {
        const selector='#rock-'+(a-1-i);
        if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap(selector);
        else await click(selector);
      }
    }
    await snap('gap-total-'+a);
    await answer(a-b);
    await click('#continue');
  }
  await checkProgress(page, 'M06', 4);
}
