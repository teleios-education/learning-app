import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { magic,rocket } from '../src/curriculum/grade-1-maths/magic-rocket.js';

export async function checkMagicRocket(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('magic-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  const answer=n=>click('#answer-'+n);
  const next=()=>click('#continue');
  await learn(magic);
  await answer(4);
  await drag('#move-berry','[data-basket="cup"]');
  for(let i=1;i<8;i++) await click('#move-berry');
  await click('[data-whole="10"]');
  await snap('magic-list');
  await click('[data-action="end-pairs"]');
  await next();
  for(const t of [...magic.guided.slice(1),...magic.check,magic.retry[1]]) {
    if(t.kind==='pairs') {
      for(let i=0;i<=t.whole;i++) {
        if(i===7) await snap('magic-pairs');
        if(i===0) await drag('#answer-'+t.whole,'[data-basket="answer"]');
        else await answer(t.whole-i);
      }
    } else {
      await drag('#add-berry','[data-basket="guess"]');
      if(t.whole===8) await click('#check-berries');
      const count=t.side==='left'?t.left:t.whole-t.left;
      for(let i=1;i<count;i++) await click('#add-berry');
      await snap('magic-hidden');
      await click('#check-berries');
    }
    await next();
  }
  await click('[data-action="next"]');
  await learn(rocket);
  for(const t of [...rocket.guided,...rocket.check,rocket.retry[0]]) {
    const n=Math.min(t.a,t.b);
    if(t.b===7) await answer(3);
    await page.press('#answer-'+Math.max(t.a,t.b),'Enter');
    if(n) {
      await drag('#fuel-jump','[data-basket="launch"]');
      await click('[data-action="undo-flight"]');
      for(let i=0;i<n;i++) await click('#fuel-jump');
      await snap('magic-flight');
      await click('#flight-check');
    }
    await answer(t.a+t.b);
    if(t.swap) {
      await click('[data-switch="'+t.b+'"]');
      await snap('magic-why');
      await click('[data-reason="same"]');
    }
    await next();
  }
  await checkProgress(page, 'M05', 4);
}
