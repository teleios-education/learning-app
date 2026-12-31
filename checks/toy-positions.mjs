import { checkProgress } from './unit-progress.mjs';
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
        if(['count-box','count-gaps'].includes(s.scene))await shot(s.scene+'-'+await page.getAttribute('[data-toy-step]','data-toy-step'));
        await fit();
      }while(!await page.locator('[data-toy-step="0"]').count());
      await shot('after-'+s.scene);
    }
    await act('teach-replay');
    for(let i=1;i<l.teaching.length;i++)await act('teach-next');
    await act('guided');
    for(const t of [...l.guided,...l.check,l.retry[0],l.retry.at(-1)]){
      if(t.parts){
        const retry=l.retry.includes(t);
        const miss=t.kind==='groups'?'again':'difference';
        for(const part of t.parts.filter(p=>!retry||p.key===miss)){
          assert.equal(await page.textContent('#instruction'),part.prompt);
          await fit();
          await shot((retry?'retry-':l.check.includes(t)?'check-':'guide-')+part.key);
          if(part.key==='move'){
            if(l.guided.includes(t))await page.dragAndDrop('[data-shift]:first-of-type','[data-basket="'+t.destination+'"]');
            else await page.locator('[data-shift]').first().click();
          }else{
            const key=part.options.indexOf(part.answer);
            if(l.check.includes(t)&&part.key===miss){
              await page.click('#answer-'+((key+1)%part.options.length));
              await act('hint');
              assert.equal(await page.textContent('#instruction'),part.prompt);
              assert.equal(await page.locator('#continue').count(),0);
            }
            await page.press('#answer-'+key,'Enter');
          }
        }
        await page.click('#continue');
        continue;
      }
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
  await checkProgress(page, 'M14', 2);
}
