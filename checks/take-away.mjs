import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { pond,backward } from '../src/curriculum/grade-1-maths/take-away.js';

export async function checkTakeAway(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('sub-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(pond);
  for(const [a,b] of [...pond.guided,...pond.check,pond.retry[0]]) {
    if(b) await drag('#duck-0','[data-basket="grass"]');
    if(a===9) await snap('sub-moving');
    for(let i=1;i<b;i++) await click('#duck-'+i);
    if(a===7&&b===2) {
      await click('[data-place="grass"]');
      await click('[data-place="water"]');
    }
    await snap('sub-left-'+a+'-'+b);
    if(a===9) await click('#answer-3');
    await drag('#answer-'+(a-b),'[data-basket="left"]');
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(backward);
  for(const [a,b] of [...backward.guided,...backward.check,backward.retry[0]]) {
    await drag('#pad-'+a,'#pad-'+(a-1));
    if(a===10) {
      await click('[data-action="land"]');
      await snap('sub-too-few');
    }
    for(let i=1;i<b;i++) {
      if(i===1) await page.press('#step-back','Enter');
      else if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#pad-'+(a-i-1));
      else await click('#pad-'+(a-i-1));
    }
    if(a===10) {
      await click('#step-back');
      await click('[data-action="land"]');
      await click('[data-action="undo-jump"]');
    }
    await snap('sub-rocket-'+a);
    await click('[data-action="land"]');
    await click('#continue');
  }
  await checkProgress(page, 'M06', 2);
}
