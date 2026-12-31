import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { mystery,detectives } from '../src/curriculum/grade-1-maths/mystery-stories.js';

export async function checkMysteryStories(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('box-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(mystery);
  for(const t of [...mystery.guided,...mystery.check,mystery.retry[0]]){
    const missing=t.whole-t.shown;
    await snap('box-'+t.form+'-'+t.whole);
    if(t.whole===11) {
      await click('#answer-3');
      assert.equal(await page.locator('.cover-cup').count(),1);
    }
    await drag('#answer-'+missing,'[data-basket="box"]');
    await snap('box-open-'+t.whole);
    await page.press('#answer-'+t.whole,'Enter');
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(detectives);
  for(const t of [...detectives.guided,...detectives.check,detectives.retry[1]]){
    await snap('box-story-'+t.kind+t.a);
    if(t.a===9&&t.kind==='left') await click('#reason-join');
    await click('#reason-'+t.kind);
    const add=t.kind==='join';
    if(t.a===9&&!add) await click('#detective-plus');
    await snap('box-sign-'+t.kind+t.a);
    await drag('#detective-'+(add?'plus':'minus'),'[data-basket="clue"]');
    await snap('box-result-'+t.kind+t.a);
    const answer='#answer-'+(add?t.a+t.b:t.a-t.b);
    if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap(answer);
    else await click(answer);
    await click('#continue');
  }
  await checkProgress(page, 'M06', 6);
}
