import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {till,wallets} from '../src/curriculum/grade-1-maths/kobo-shop.js';

export async function checkKoboShop(page,alreadyOpen=false){
  const act=name=>page.click('[data-action="'+name+'"]');
  const answer=n=>page.click('#answer-'+n);
  for(const lesson of [till,wallets]){
    if(!alreadyOpen||lesson===wallets)await act('next');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(let i=0;i<2;i++){
      if(i)await act('teach-replay');
      for(const [index,step] of lesson.teaching.entries()){
        if(index)await act('teach-next');
        assert.ok((await page.textContent('#instruction')).includes(step.text));
        if(i)continue;
        if(!index)assert.ok(await page.locator('#hear').isHidden());
        const s=step.scene;
        if(s.product){
          await act('pay-example');
          assert.equal(await page.locator('.shop-till .naira-photo').count(),2);
        }
        if(s.notes){
          await act('note-flip');
          await act('note-design');
          await act('note-flip');
        }
        if(s.guess)await page.locator('[data-action=guess-price]').first().click();
        if(s.extra)await act('take-one');
        if(s.predict)await page.locator('[data-action=guess-most]').last().click();
        if(s.trade)await act('shop-swap');
      }
    }
    await act('guided');
    for(const t of [...lesson.guided,...lesson.check,lesson.retry[1],...(lesson===wallets?[lesson.retry[5]]:[])]){
      if(t.kind==='note-payment'){
        const first=t.rule==='fives'?[5,5]:t.rule==='different'?[10,5]:[t.product.price];
        await page.dragAndDrop('#answer-'+first[0],'[data-basket=till]');
        for(const n of first.slice(1))await answer(n);
        await act('check-till');
        if(t.rule!=='fives'){
          if(t.rule==='different'){
            await answer(5);await answer(10);await act('check-till');
            await act('clear-payment');
            assert.match(await page.innerText('.ng-coins'),/First payment/);
          }
          for(let i=0;i<t.product.price/5;i++)await page.locator('#answer-5').press('Enter');
          await act('check-till');
        }
      }
      if(t.kind==='note'){
        await answer(t.choices.indexOf(t.value));
        if(t.match){
          const correct=t.faces.indexOf(t.value);
          if(t===lesson.check[5]){
            await answer((correct+1)%3);
            assert.match(await page.innerText('#instruction'),/other side/);
          }
          await page.dragAndDrop('#answer-'+correct,'[data-basket=notes]');
        }
      }
      if(t.kind==='read')await answer(t.coins.reduce((sum,n)=>sum+n));
      if(t.kind==='pay'){
        const due=t.items.reduce((sum,item)=>sum+item.price,0);
        if(t.options)await answer(due);
        await page.dragAndDrop('#answer-10','[data-basket=till]');
        assert.equal(await page.locator('.shop-till .ng-token').count(),1);
        if(t===lesson.check[1])await act('check-till');
        if(due===11){await answer(5);await act('undo-payment');}
        let left=due-10;
        for(const n of [10,5,1])while(left>=n){
          await page.locator('#answer-'+n).press('Enter');
          left-=n;
        }
        await act('check-till');
      }
      if(t.kind==='compare'){
        const values=t.wallets.map(v=>v.reduce((sum,n)=>sum+n));
        if(t.goal==='equal'){
          const match=values.findIndex((v,i)=>values.indexOf(v)!==i);
          await answer(match);
          if(t===lesson.check[1]){
            await answer(1);
            assert.equal(await page.locator('.shop-kept').count(),1);
          }
          await answer(values.indexOf(values[match]));
        }else await answer(values.indexOf((t.goal==='most'?Math.max:Math.min)(...values)));
      }
      if(t.kind==='order'){
        const [first,second,last]=[0,1,2].sort((a,b)=>t.items[a].price-t.items[b].price);
        await page.dragAndDrop('#answer-'+first,'[data-basket=shelf]');
        await answer(second);
        await answer(last);
      }
      if(t.kind==='gap'){
        const n=t.high.price-t.low.price;
        for(let i=0;i<n;i++)await act('shop-jump');
        assert.equal(await page.locator('.kobo-jumps .counted').count(),n);
        await answer(n);
      }
      await page.click('#continue');
    }
  }
  await checkProgress(page, 'M11', 4);
}
