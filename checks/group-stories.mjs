import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { groupStories, fairPicnic } from '../src/curriculum/grade-1-maths/group-stories.js';

export async function checkGroupStories(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const number = n => click('#answer-'+n);
  async function learn(lesson) {
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(t.text));
      await snap(t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(groupStories);
  for(const {groups,size,kind} of [...groupStories.guided,...groupStories.check,groupStories.retry[0]]) {
    if(kind==='tell') {
      await click('#gs-orange');
      await number(groups);
    }
    if(kind==='tell'||kind==='build') {
      await page.dragAndDrop('#gs-supply','#gs-group-0');
      for(let i=1;i<size;i++) await page.press('#gs-group-0','Enter');
      await click('#gs-copy');
      await snap('copy'+size);
      await click('#gs-check');
    }
    if(kind==='swap') await click('#gs-swap');
    if(kind==='read' && groups*size===15) await number(14);
    await number(groups*size);
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(fairPicnic);
  for(const {total,guests,start} of [...fairPicnic.guided,...fairPicnic.check,fairPicnic.retry[1]]) {
    const each=total/guests;
    if(start) {
      if(total===6) await page.dragAndDrop('#gs-plate-2','#gs-plate-0');
      else {
        await click('#gs-plate-1');
        await click('#gs-plate-3');
      }
    } else {
      if(total===12) await number(3);
      if(total>10) await number(each);
      else if(guests===2) {
        await page.dragAndDrop('#gs-supply','#gs-plate-0');
        await click('#gs-plate-1');
      }
      for(let i=guests===2?1:0;i<each;i++) await click('#gs-round');
    }
    await snap('plates'+guests);
    await click('#gs-plate-1');
    assert.match(await page.textContent('.gs-plate'),/🐰/);
    await number(each);
    await click('#continue');
  }
  await checkProgress(page, 'M07', 6);
}
