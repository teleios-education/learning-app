import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { groupChecks,storyClues } from '../src/curriculum/grade-1-maths/group-checks.js';

export async function checkGroupChecks(page,snap=async()=>{}){
  const tap=key=>page.click('#gcq-'+key);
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
  await learn(groupChecks);
  for(const t of [...groupChecks.guided,...groupChecks.check,groupChecks.retry[0]]){
    const each=t.kind==='each';
    const target=each?t.size:t.groups;
    if(t.start){
      const amount=t.start*(each?t.groups:t.size);
      if(t.total===8)await number(amount-1);
      await number(amount);
      await number(Math.abs(t.total-amount));
    }
    await snap('plan'+t.total+t.kind);
    if(t.start>target)await tap('minus');
    else {
      await page.dragAndDrop('#gcq-plus','[data-basket="plan"]');
      for(let i=(t.start||0)+1;i<target;i++)await page.press('#gcq-plus','Enter');
    }
    await tap('check');
    await number(target);
    await number(t.total);
    await snap('done'+t.total);
    await page.click('#continue');
  }
  await page.click('[data-action="next"]');
  await learn(storyClues);
  for(const t of [...storyClues.guided,...storyClues.check,storyClues.retry[1]]){
    await snap('ask'+t.total+t.kind);
    if(t.total===10 && t.kind==='each')await tap('all');
    await tap(t.kind);
    await page.dragAndDrop('#gcq-make','[data-basket="story"]');
    for(let i=1;i<(t.kind==='each'?t.size:t.groups);i++)await tap('make');
    await snap('find'+t.total+t.kind);
    await number(t.kind==='each'?t.size:t.kind==='groups'?t.groups:t.total);
    await page.click('#continue');
  }
  await checkProgress(page, 'M07', 10);
}
