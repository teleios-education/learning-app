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
    for(const t of [...l.guided,...l.check,l.retry[l===robot?3:1]]){
      if(l.retry.includes(t))assert.match(await page.textContent('.card-meta'),/Try another/);
      await fit();
      if(l===robot){
        const index=(t.start+t.steps+4)%4;
        if(t===l.check[2])await shot('pick');
        await page.click('#answer-'+index);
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
          if(t===l.check[1]){
            await hunt('L');await hunt('go');
            await page.waitForSelector('.hunt-row button.chosen');
            assert.match(await page.textContent('.feedback'),/wrong way/);
          }
          await hunt(t.route[1]);
          await hunt('go');
        }else{
          const path=t.kind==='home'?(t.start===9?'RRFRF': 'RRFFRFFF'):(t.goal===9?'FLF':'FFFLFF');
          const moves=path.replace(' ','');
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
  assert.equal(await page.textContent('#unit-progress'),'6 / 6 done');
}
