import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {shares,market} from '../src/curriculum/grade-1-maths/kobo-market.js';

export async function checkKoboMarket(page,alreadyOpen=false){
  const act=name=>page.click('[data-action="'+name+'"]');
  const answer=n=>page.click('#answer-'+n);
  const drag=(n,target)=>page.dragAndDrop('#answer-'+n,'[data-basket='+target+']');
  const demos={swap:'exchange',quarter:'quarters',fix:'fair',large:'bundles',pairs:'show-pairs',change:'market-fix',missing:'put-aside'};
  for(const lesson of [shares,market]){
    if(!alreadyOpen||lesson===market)await act('next');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(const [index,step] of lesson.teaching.entries()){
      if(index)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(step.text));
      if(!index)assert.ok(await page.locator('#hear').isHidden());
      const action=demos[Object.keys(step.scene)[0]];
      if(step.scene.naira){
        await act('pack-example');
        assert.match(await page.innerText('.market-receipt'),/₦15/);
        await act('pay-example');
        await act('change-example');
        assert.match(await page.innerText('.ng-coins'),/₦15 \+ ₦5 = ₦20/);
      }else if(step.scene.fix){
        await page.dragAndDrop('.spare-kobo','[data-basket=rabbit]');
        assert.deepEqual(await page.locator('.toy-shares .ng-wallet').evaluateAll(ws=>ws.map(w=>w.querySelectorAll('.ng-token').length)),[2,2,2,2]);
      }else if(action)await act(action);
    }
    await act('teach-replay');
    for(let i=1;i<lesson.teaching.length;i++)await act('teach-next');
    await act('guided');
    for(const t of [...lesson.guided,...lesson.check,...(lesson===shares?[lesson.retry[2]]:[lesson.retry[1],lesson.retry.at(-1)])]){
      if(t.kind==='pack'){
        await drag(t.want[1],'basket');
        await page.locator('#answer-'+t.want[0]).press('Enter');
      }
      if(t.kind==='payNotes')await drag(20,'pay');
      if(t.kind==='checkNotes'){
        if(t===lesson.check.at(-1))await answer(t.offer);
        await drag(t===lesson.check.at(-1)?5:10,'change');
        assert.equal(await page.locator('.ng-token').count(),0);
      }
      if(t.kind==='split'){
        await answer(t.parts);
        let left=t.total/t.parts;
        const first=left>=5?5:1;
        await drag(first,'toys');
        left-=first;
        while(left>0){
          const n=left>=5?5:1;
          await page.locator('#answer-'+n).press('Enter');
          left-=n;
        }
        await answer(t.total/t.parts);
      }
      if(t.kind==='bundles'){
        const piles=t.piles.map(p=>p.reduce((a,b)=>a+b));
        for(const [i,n] of piles.entries()){
          if(n!==25&&t!==lesson.check[2])continue;
          if(t.covered)await answer(i);
          await answer(i);
        }
      }
      if(t.kind==='pair'||t.kind==='story'){
        const prices=[3,5,4,8,2];
        const [a,b]=t.kind==='story'?[t.b,t.a]:({6:[2,4],7:[5,2],8:[3,5]})[t.cost];
        await drag(prices.indexOf(a),'basket');
        await answer(prices.indexOf(b));
        await act('check-basket');
      }
      if(t.kind==='cheap')await answer(4);
      if(t.kind==='short')await answer(1);
      if(t.kind==='missing'){
        await act('set-aside');
        await answer(t.paid-t.left);
      }
      if(t.kind==='change'){
        await drag(t.paid,'pay');
        if(t===lesson.check[1])await act('test-change');
        await act('plus-change');
        await act('test-change');
      }
      await page.click('#continue');
    }
  }
  await checkProgress(page, 'M11', 8);
}
