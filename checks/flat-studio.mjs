import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {studio,station} from '../src/curriculum/grade-1-maths/flat-shapes.js';

export async function checkFlatStudio(page,alreadyOpen=false,shot=async()=>{}) {
  const act=key=>page.click('[data-action="'+key+'"]');
  const answer=i=>page.click('#answer-'+i);
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'phone overflow');
  if(!alreadyOpen)await act('next');
  for(const l of [studio,station]){
    if(l===station)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [n,s] of l.teaching.entries()){
      if(n)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      if(s.scene==='groups'){
        for(const rule of ['colour','size','shape'])await page.click('[data-rule="'+rule+'"]');
      }
      if(await page.locator('[data-action=fs-reveal]').count())await act('fs-reveal');
      await fit();
      await shot(s.scene);
    }
    await act('teach-replay');
    for(let i=1;i<l.teaching.length;i++)await act('teach-next');
    await act('guided');
    for(const q of [...l.guided,...l.check,l.retry[0]]){
      if(q.prompt)assert.equal(await page.textContent('#instruction'),q.prompt);
      await fit();
      if(q===l.retry[0])assert.match(await page.textContent('.card-meta'),/Try another/);
      if(q===l.check[0]){
        if(l===studio)await answer(0);
        else{await answer(0);await page.click('[data-basket=Square]');}
        assert.ok(await page.textContent('.feedback'));
        assert.equal(await page.locator('#continue').count(),0);
      }
      if(q.kind==="explain")await shot("explain");
      if(q.kind==='name'&&q===l.guided[0])await act('fs-rotate');
      if(q.kind==='bus-part'){
        await page.getByRole('button',{name:q.shape==='circle'?'Circle':'Square',exact:true}).click();
      }else if(q.kind==='sort'){
        for(const [i,p] of q.pieces.entries()){
          const selector='[data-basket="'+p[q.rule]+'"]';
          if(!i)await page.dragAndDrop('#answer-0',selector);
          else{await answer(i);await page.locator(selector).press('Enter');}
          if(i===1)await shot(q.rule+'-sort');
        }
      }else if(q.kind==='cake'){
        await shot('tray');
        const matches=q.pieces.map((p,i)=>p.size===q.size&&p.colour===q.colour?i:-1).filter(i=>i>=0);
        await page.dragAndDrop('#answer-'+matches[0],'[data-basket=cake]');
        await answer(matches[1]);
      }else if(q.kind==='grid'){
        await shot('grid-task');
        const index=q.pieces.findIndex(p=>p.size===q.rows[Math.floor(q.missing/2)]&&p.shape===q.cols[q.missing%2]);
        await page.dragAndDrop('#answer-'+index,'[data-basket=gap]');
      }else if(q.kind==='odd')await answer(q===l.guided[3]?1:2);
      else if(q.kind==='pattern')await answer(q===l.guided[4]?0:2);
      else await answer(q.answer);
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
  await checkProgress(page, 'M13', 2);
}
