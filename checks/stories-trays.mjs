import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { stories,snackTrays } from '../src/curriculum/grade-1-maths/stories-trays.js';

export async function checkStoriesTrays(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('shop-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  const answer=n=>click('#answer-'+n);
  await learn(stories);
  for(const t of [...stories.guided,...stories.check,stories.retry[1]]) {
    if(t.kind==='picture') {
      await snap('shop-rabbits');
      await click('[data-place="garden"]');
    } else if(t.kind==='match') {
      await snap('shop-match');
      await click('[data-picture="'+t.a+'"]');
      await click('[data-why="1"]');
    } else {
      await click('[data-toy="cars"]');
      for(let i=0;i<t.a;i++) await click('#story-dot-0');
      if(t.a===6) await click('[data-action="check-story"]');
      for(let i=0;i<t.b;i++) await click('#story-dot-1');
      await snap('shop-drawings');
      await click('[data-action="check-story"]');
    }
    await snap('shop-sign');
    await drag('[data-symbol="+"]','[data-basket="story"]');
    await answer(t.a+t.b);
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(snackTrays);
  for(const t of [...snackTrays.guided,...snackTrays.check,snackTrays.retry[1]]) {
    if(t.includes(0)) await click('#fruit-'+t.indexOf(0));
    else if(t.length===3) {
      if(t[0]===7) {
        await click('#fruit-0');
        await click('#fruit-1');
      }
      await drag('#fruit-2','[data-basket="pair"]');
      await page.press('#fruit-0','Enter');
      if(t[0]+t[2]!==10) await answer(t[0]+t[2]);
    }
    await snap('shop-trays-'+t[0]);
    const answerId='#answer-'+t.reduce((a,b)=>a+b);
    if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap(answerId);
    else await click(answerId);
    await click('#continue');
  }
  await checkProgress(page, 'M05', 8);
}
