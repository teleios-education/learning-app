import assert from 'node:assert/strict';
import {teddy,sides} from '../src/curriculum/grade-1-maths/toy-positions.js';
import {accepts} from '../src/features/lesson/activities/toy-positions.js';

export async function checkToyPositions(page,alreadyOpen=false,shot=async()=>{}){
  const act=a=>page.click('[data-action="'+a+'"]');
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'phone overflow');
  if(!alreadyOpen)await act('next');
  for(const l of [teddy,sides]){
    if(l===sides)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await fit();
      await shot('demo-'+s.scene);
      do{
        await page.click('[data-toy-step]');
        await fit();
      }while(!await page.locator('[data-toy-step="0"]').count());
      await shot('after-'+s.scene);
    }
    await act('teach-replay');
    for(let i=1;i<l.teaching.length;i++)await act('teach-next');
    await act('guided');
    for(const t of [...l.guided,...l.check,l.retry[0]]){
      assert.equal(await page.textContent('#instruction'),t.prompt);
      if(t===l.retry[0])assert.match(await page.textContent('.card-meta'),/Try another/);
      const n=await page.locator('[data-answer]').count();
      const keys=Array.from({length:n},(_,i)=>i);
      const key=keys.find(i=>accepts(t,i));
      assert.notEqual(key,undefined);
      if(t===l.check[0]){
        await page.click('#answer-'+keys.find(i=>i!==key));
        assert.equal(await page.locator('#continue').count(),0);
        await act('hint');
      }
      await fit();
      if(l.check.includes(t))await shot(t.kind);
      const target='#answer-'+key;
      if(t===l.guided[0])await page.dragAndDrop('#toy-source',target);
      else if(t===l.guided[1]){
        await page.click('#toy-source');
        await page.press(target,'Enter');
      }else await page.click(target);
      await fit();
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
  assert.equal(await page.textContent('#unit-progress'),'2 / 6 done');
}
