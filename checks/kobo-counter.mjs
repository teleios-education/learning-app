import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {enough,changeCounter} from '../src/curriculum/grade-1-maths/kobo-counter.js';

export async function checkKoboCounter(page,alreadyOpen=false){
  const act=name=>page.click('[data-action="'+name+'"]');
  const answer=n=>page.click('#answer-'+n);
  for(const lesson of [enough,changeCounter]){
    if(!alreadyOpen||lesson===changeCounter)await act('next');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(const [index,step] of lesson.teaching.entries()){
      if(index)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(step.text));
      const s=step.scene;
      if(s.example){
        await act('show-payment');
        assert.match(await page.innerText('.note-example'),/₦/);
      }
      if(s.preview)for(const b of await page.locator('[data-action=try-wallet]').all())await b.click();
      if(s.fill)for(let i=0;i<3;i++)await act('fill-hole');
      if(s.pay)await act('demo-pay');
      if(s.fix)await act('fix-coin');
    }
    await act('teach-replay');
    for(let i=1;i<lesson.teaching.length;i++)await act('teach-next');
    await act('guided');
    for(const t of [...lesson.guided,...lesson.check,lesson.retry[1],lesson.retry[3]]){
      if(t.naira){
        assert.equal(await page.locator('.ng-token').count(),0);
        const budget=t.kind==='budget';
        const gap=budget?t.amount-t.price:t.paid-t.price;
        if(budget)await page.locator('#answer-'+(Math.sign(gap)+1)).press('Enter');
        if(t===lesson.check[3])await answer(Math.abs(gap)===5?10:5);
        if(gap)await page.dragAndDrop('#answer-'+Math.abs(gap),'[data-basket=tray]');
        else if(!budget)await answer(0);
        if(!budget){
          if(t===lesson.check[3]){
            await answer(15);
            assert.match(await page.innerText('.ng-coins'),/₦10 \+ ₦10/);
          }
          await answer(t.paid);
        }
      }else if(t.kind==='budget'){
        await answer(Math.sign(t.amount-t.price)+1);
        if(t.amount<t.price){
          await page.dragAndDrop('#answer-1','[data-basket=tray]');
          if(t===lesson.check[1])await act('check-coins');
          assert.equal(await page.locator('.counter-hole').count(),t.price-t.amount-1);
          for(let n=t.amount+1;n<t.price;n++)await page.locator('#answer-1').press('Enter');
          await act('check-coins');
        }else if(t.amount>t.price)await answer(t.amount-t.price);
      }else{
        const change=t.paid-t.price;
        if(change)await act('count-hop');
        const given=t.offer??0;
        for(let i=given;i>change;i--)await act('take-back');
        for(let i=given;i<change;i++)await answer(1);
        await act('check-coins');
        if(t===lesson.check[1]){
          await answer(9);
          assert.equal(await page.locator('.counter-tray .ng-token').count(),change);
        }
        await answer(t.paid);
      }
      await page.click('#continue');
    }
  }
  await checkProgress(page, 'M11', 6);
}
