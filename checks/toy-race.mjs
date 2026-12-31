import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { scores,race } from '../src/curriculum/grade-1-maths/toy-race.js';

export async function checkToyRace(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('race-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(scores);
  for(const t of [...scores.guided,...scores.check,scores.retry[1]]) {
    if(t.teams) {
      const sorted=t.teams.map((n,i)=>i).sort((a,b)=>t.teams[a]-t.teams[b]);
      await snap('race-teams');
      await drag('#team-'+sorted[0],'[data-basket="place"]');
      await click('#team-'+sorted[2]);
      await page.press('#team-'+sorted[1],'Enter');
    } else {
      const [a,b]=t.pair;
      const choice=1+Math.sign(a-b);
      if(t===scores.check[1]) {
        await click('#compare-2');
        assert.equal(await page.locator('[data-mode="words"]').count(),3);
        await snap('race-words');
      }
      await click('#compare-'+choice);
      if(t===scores.check[1]) {
        await click('#compare-2');
        await snap('race-signs');
      }
      await drag('#compare-'+choice,'[data-basket="compare"]');
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(race);
  for(const t of [...race.guided,...race.check,race.retry[0],race.retry[2]]) {
    assert.equal(await page.locator('button.race-cell').count(),10);
    if(t.amount) {
      await drag('.race-tools span','#runner-1');
      if(t.amount===3) {
        await click('#check-awards');
        assert.equal(await page.locator('.awarded').count(),1);
      }
      for(const i of [4,7,9].slice(0,t.amount-1)) await click('#runner-'+i);
      await snap('race-stars');
    } else {
      const i=t.from==='right'?10-t.place:t.place-1;
      if(t===race.check[0]) {
        await click('#runner-2');
        await click('#check-awards');
        await snap('race-side');
        await drag('.race-tools span','#runner-'+i);
      } else if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#runner-'+i);
      else await page.press('#runner-'+i,'Enter');
      assert.equal(await page.locator('.awarded').count(),1);
    }
    await click('#check-awards');
    await click('#continue');
  }
  await checkProgress(page, 'M04', 12);
}
