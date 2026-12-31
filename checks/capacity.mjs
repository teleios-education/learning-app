import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { fullOrEmpty, fillLab } from '../src/curriculum/grade-1-maths/capacity.js';

export async function checkCapacity(page,learn){
  const answer=n=>page.click('#answer-'+n);
  async function pour(n){
    if(n>0)await page.dragAndDrop('#answer-90','[data-basket="water"]');
    for(let i=1;i<n;i++)await answer(90);
    for(let i=0;i>n;i--)await page.locator('#answer-91').press('Enter');
  }
  await learn(fullOrEmpty);
  for(const t of [...fullOrEmpty.guided,...fullOrEmpty.check,fullOrEmpty.retry[0]]){
    if(t.kind==='level'){
      const index=t.amounts.findIndex(n=>({'empty':n===0,'full':n===t.full,'nearly full':n===t.full-1,'nearly empty':n>0&&n<1})[t.name]);
      if(t===fullOrEmpty.check[0])await answer(0);
      await answer(index);
    }else{
      const guided=fullOrEmpty.guided.includes(t);
      if(guided)await answer(t.full/t.part+1);
      await pour(t.full/t.part-t.start);
      await answer(92);
      if(guided)await answer(t.part===2?0:1);
      else if(t.part===2)await answer(t.full);
    }
    await page.click('#continue');
  }
  await page.click('[data-action="next"]');
  await learn(fillLab);
  for(const t of [...fillLab.guided,...fillLab.check,fillLab.retry[4]]){
    if(t.kind==='measure'){
      await answer(0);
      for(const size of t.sizes){
        await pour(size);
        await answer(size);
      }
      const sorted=t.sizes.slice().sort((a,b)=>a-b);
      for(const n of sorted)await answer(t.sizes.indexOf(n));
      await answer(sorted.at(-1)-sorted[0]);
    }else if(t.kind==='topUp'){
      await answer(t.start);
      await pour(t.full-t.start);
      await answer(t.full-t.start);
    }else if(t.kind==='glasses'){
      await answer(t.tall===t.wide?2:t.tall>t.wide?0:1);
    }else{
      if(t===fillLab.check[4])await answer(150);
      await answer(t.amount);
    }
    await page.click('#continue');
  }
  await checkProgress(page, 'M09', 8);
}
