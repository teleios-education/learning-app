import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {robot,treasure} from '../src/curriculum/grade-1-maths/treasure.js';

export async function checkTreasure(page,shot=async()=>{}){
  const act=a=>page.click('[data-action="'+a+'"]');
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'M14 overflow');
  const hunt=c=>page.click('#hunt-'+c);
  for(const l of [robot,treasure]){
    if(await page.textContent('#activity-title')!==l.title)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await fit();
      await shot(s.scene);
      const demo=l===robot?'[data-clock]':'#hunt-demo';
      do{await page.click(demo);}while(await page.getAttribute(demo,l===robot?'data-clock':'data-index')!=='0');
      await shot('end-'+s.scene);
    }
    await act('teach-replay');
    for(let i=1;i<l.teaching.length;i++)await act('teach-next');
    await act('guided');
    for(const t of [...l.guided,...l.check,...(l===robot?[l.retry[3],l.retry[8]]:[l.retry[3],l.retry[4]])]){
      if(l.retry.includes(t))assert.match(await page.textContent('.card-meta'),/Try another/);
      await fit();
      if(t.kind==='compare'){
        const answer=i=>page.click('#answer-'+i);
        const retry=l.retry.includes(t);
        if(!retry){
          if(l===robot){
            const equal=(t.end-t.start+4)%4===2;
            await answer(equal?2:0);
          }else{
            await answer(1);
            await answer(0);
          }
          if(t===l.check[l===robot?8:3])await answer(1);
        }else assert.match(await page.textContent('#instruction'),/fewer quarter|save/);
        if(l!==robot||(t.end-t.start+4)%4!==2){
          await shot(l===robot?'quarters':'savings');
          await answer(2);
        }
      }else if(l===robot){
        const index=(t.start+t.steps+4)%4;
        if(t===l.check[2])await shot('pick');
        if(t===l.retry[3])assert.equal(await page.locator('button.clock-num').count(),0);
        else await page.click('#answer-'+index);
        const dir=t.steps>0?'cw':'ccw';
        if(t===l.check[3]){
          for(let i=0;i<4;i++)await page.click('#clock-ccw');
          await page.click('#clock-check');
          assert.match(await page.textContent('.feedback'),/other way/);
          assert.equal(await page.locator('#continue').count(),0);
          await act('hint');
        }
        if(t===l.guided[0])await page.dragAndDrop('.clock-grip','[data-basket="1"]');
        else for(let i=0;i<Math.abs(t.steps);i++)await page.press('#clock-'+dir,'Enter');
        if(t===l.check[2])await shot('turned');
        await page.click('#clock-check');
      }else{
        if(l.check.includes(t))await shot('map-'+t.kind);
        if(t.kind==='predict')await page.click('#answer-'+t.goal);
        else if(t.kind==='fix'){
          await hunt('go');
          await page.waitForSelector('.hunt-row button.chosen');
          await shot('fix-card');
          const bad=[...t.wrong].findIndex((c,i)=>c!==t.route[i]);
          if(t===l.check[4]){
            await hunt(t.wrong[bad]);await hunt('go');
            await page.waitForSelector('.hunt-row button.chosen');
            assert.match(await page.textContent('.feedback'),/wrong way/);
          }
          await hunt(t.route[bad]);
          await hunt('go');
        }else{
          const moves=t.kind==='home'?(t.start===6?'RRFLFF':'RRFFRFFF'):t.limit===t.long.split('F').length-1?t.long:t.short;
          await page.dragAndDrop('#hunt-'+moves[0],'[data-basket="add"]');
          for(const c of moves.slice(1))await hunt(c);
          await fit();
          await hunt('go');
        }
      }
      await page.waitForSelector('#continue');
      await fit();
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
  await checkProgress(page, 'M14', 6);
}
