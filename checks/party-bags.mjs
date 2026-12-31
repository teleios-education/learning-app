import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { partyBags, divisionStories } from '../src/curriculum/grade-1-maths/party-bags.js';

export async function checkPartyBags(page,snap=async()=>{}) {
  const click=key=>page.click('#pb-'+key);
  const number=n=>page.click('#answer-'+n);
  async function learn(lesson){
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(const [i,t] of lesson.teaching.entries()){
      if(i)await page.click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(t.text));
      await snap(t.scene);
    }
    await page.click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++)await page.click('[data-action="teach-next"]');
    await page.click('[data-action="guided"]');
  }
  await learn(partyBags);
  for(const t of [...partyBags.guided,...partyBags.check,partyBags.retry[0]]){
    const count=t.total/t.size;
    if(t.kind==='predict')await click('fewer');
    if(t.kind!=='ring'){
      await page.dragAndDrop('#pb-add','#pb-target');
      for(let i=1;i<t.size;i++)await page.press('#pb-add','Enter');
      await snap('pack'+t.size);
      await click('close');
      for(let i=1;i<count;i++)await click('copy');
    }
    if(t.kind==='ring'||t.item==='roll'){
      await snap('ring'+t.size);
      for(let i=0;i<count;i++)await click('dot-'+t.size);
    }
    await snap('full'+count);
    if(t.total===15)await number(2);
    await number(count);
    await click('bags');
    await number(t.size);
    await page.click('#continue');
  }
  await page.click('[data-action="next"]');
  await learn(divisionStories);
  for(const t of [...divisionStories.guided,...divisionStories.check,divisionStories.retry[1]]){
    await snap('choose'+t.total+'by'+t.size);
    if(t.total===15&&t.kind==='bags')await click('share');
    await click(t.kind);
    await number(t.total/t.size);
    await click(t.kind==='share'?'each':'full');
    await page.click('#continue');
  }
  await checkProgress(page, 'M07', 8);
}
