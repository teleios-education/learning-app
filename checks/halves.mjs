import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { halfWhole,halfwayHelpers } from '../src/curriculum/grade-1-maths/halves.js';

export async function checkHalves(page,snap=async()=>{}){
  const tap=key=>page.click('#hf-'+key);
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
  async function solve(t){
    if(t.kind==='cut'){
      if(t.fold){
        await tap('fold');
        await snap('fold-'+t.shape);
        await tap('open');
      }
      {
        await snap('cuts-'+t.shape);
        if(t.shape==='paper')await tap('cut-0');
        await tap('cut-'+t.position);
      }
      await tap('side-'+(t.position%2));
      await snap('piece-'+t.shape);
      await tap('join');
    }else if(t.kind==='share'){
      await page.dragAndDrop('#hf-give','#hf-plate-0');
      await tap('undo');
      for(let i=0;i<t.count;i++)await page.press('#hf-plate-'+(i%2),'Enter');
      await snap('share'+t.count);
      await number(t.count/2);
      if(t.symbol){
        await snap('notation');
        await tap('num-2');
        await tap('num-1');
      }
      await number(t.count);
    }else{
      await snap('flag'+t.length);
      if(t.length===8)await tap('mark-2');
      if(t.length===6)await tap('mark-3');
      else await page.dragAndDrop('#hf-flag','#hf-mark-'+t.length/2);
      await snap('marked'+t.length);
      await number(t.length/2);
      await snap('split'+t.length);
      await tap('join');
    }
    await page.click('#continue');
  }
  await learn(halfWhole);
  for(const t of [...halfWhole.guided,...halfWhole.check,halfWhole.retry[0]])await solve(t);
  await page.click('[data-action="next"]');
  await learn(halfwayHelpers);
  for(const t of [...halfwayHelpers.guided,...halfwayHelpers.check,halfwayHelpers.retry[2]])await solve(t);
  await checkProgress(page, 'M07', 12);
}
