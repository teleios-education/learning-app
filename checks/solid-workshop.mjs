import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {solidStudio,printing} from '../src/curriculum/grade-1-maths/solid-workshop.js';
import {solution} from '../src/features/lesson/activities/solid-workshop.js';

export async function checkSolidWorkshop(page,alreadyOpen=false,shot=async()=>{}){
  const act=a=>page.click('[data-action="'+a+'"]');
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'phone overflow');
  const answer=i=>page.click('#answer-'+i);
  if(!alreadyOpen)await act('next');
  for(const l of [solidStudio,printing]){
    if(l===printing)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await fit();
      if(l===solidStudio)await shot(s.scene);
      do{
        await page.click('[data-demo]');
        await fit();
        if(l===printing&&await page.locator('[data-demo="3"]').count())await shot(s.scene);
      }while(!await page.locator('[data-demo="0"]').count());
    }
    await act('teach-replay');
    for(let i=1;i<l.teaching.length;i++)await act('teach-next');
    await act('guided');
    for(const t of [...l.guided,...l.check,l.retry[0]]){
      assert.equal(await page.textContent('#instruction'),t.prompt);
      if(t===l.retry[0])assert.match(await page.textContent('.card-meta'),/Try another/);
      const key=solution(t);
      if(t===l.check[0]){
        await answer((key+1)%4);
        assert.equal(await page.locator('#continue').count(),0);
      }
      if(t.models||t.kind==='sort')await act('turn-shape');
      if(t===l.guided[0]&&l===solidStudio)await shot('sort');
      if(t.kind==='pair'){
        if(t===l.guided[5]){
          await answer(0);await answer(1);await act('check-prints');
          assert.equal(await page.locator('#continue').count(),0);
          await answer(1);await answer(2);
        }else{
          await shot('pair');
          for(const i of key)await answer(i);
        }
        await act('check-prints');
      }else if(t===solidStudio.guided[0])await page.dragAndDrop('.solid-toy','#answer-'+key);
      else if(t===printing.guided[0])await page.press('#answer-'+key,'Enter');
      else{
        if(t.shape==='side')await shot('side');
        await answer(key);
      }
      await fit();
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
  await checkProgress(page, 'M13', 6);
}
