import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { zero,box } from '../src/curriculum/grade-1-maths/zero-box.js';

export async function checkZeroBox(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('zero-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(zero);
  for(const [a,b,op] of [...zero.guided,...zero.check,zero.retry[1]]){
    const result=op==='+'?a+b:a-b;
    if(b&&result){
      if(b>=10) await drag('#move-10','[data-basket="tray"]');
      for(let i=0;i<b%10;i++) await click('#move-1');
    }
    await snap('plums-'+a+op+b);
    if(a===17&&op==='−'&&!b) await click('#answer-0');
    await drag('#answer-'+result,'[data-basket="sum"]');
    if(!b||!result){
      await snap('why-'+a+op+b);
      await page.press('#why-'+Number(!result),'Enter');
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(box);
  for(const [kind,a,b] of [...box.guided,...box.check,box.retry[1]]){
    const n=kind==='start'||kind==='flip'?a:b;
    await snap('birds-'+kind+a);
    await drag('#answer-'+n,'[data-basket="blank"]');
    if(kind==='gone'&&a===12) await click('#answer-11');
    await snap('birds-check-'+kind+a);
    const proof=kind==='start'||kind==='flip'?a-b:a;
    if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#answer-'+proof);
    else await click('#answer-'+proof);
    await click('#continue');
  }
  await checkProgress(page, 'M06', 10);
}
