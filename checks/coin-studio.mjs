import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {detective,exchanges} from '../src/curriculum/grade-1-maths/coin-studio.js';

async function trace(page){
  const pad=page.locator('.ng-pad.drawing');
  await pad.scrollIntoViewIfNeeded();
  const box=await pad.boundingBox();
  for(let i=0;i<=40;i++){
    const a=2*Math.PI*i/40;
    await page.mouse.move(box.x+box.width*(.5+.38*Math.sin(a)),box.y+box.height*(.5-.38*Math.cos(a)));
    if(!i)await page.mouse.down();
  }
  await page.mouse.up();
}
export async function checkCoinStudio(page,alreadyOpen=false){
  const act=name=>page.click('[data-action="'+name+'"]');
  const answer=n=>page.click('#answer-'+n);
  for(const l of [detective,exchanges]){
    if(!alreadyOpen||l===exchanges)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(let i=0;i<2;i++){
      if(i)await act('teach-replay');
      for(const [index,step] of l.teaching.entries()){
        if(index)await act('teach-next');
        assert.ok((await page.textContent('#instruction')).includes(step.text));
        if(i)continue;
        if(index===0)assert.ok(await page.locator('#hear').isHidden());
        if(step.scene.notes){
          for(const n of step.scene.notes){
            if(step.scene.notes.length>1)await page.getByRole('button',{name:'₦'+n,exact:true}).click();
            await act('note-flip');
            if(step.scene.notes.includes(100))await act('note-design');
            if(step.scene.exchange)await act('note-swap');
          }
        }
        if(step.scene.flip)await act('flip-sample');
        if(step.scene.trade){await act('trade-token');assert.equal(await page.locator('.ng-token').count(),3);}
        if(step.scene.guess)await page.locator('[data-action=guess-wallet]').first().click();
        if(step.scene.remove){await act('take-token');await act('take-token');}
        if(step.scene.traceLesson){
          const papers=page.locator('.coin-trace-sheet');
          assert.equal(await papers.count(),2);
          for(const paper of await papers.all()){
            const box=await paper.boundingBox();
            assert.ok(box&&box.width>80&&box.height>80);
          }
          await act('watch-trace');
          assert.match(await page.innerText('.trace-caption'),/Brown paper/);
        }
        if(step.scene.outline)await act('watch-trace');
      }
    }
    await act('guided');
    for(const t of [...l.guided,...l.check,l.retry[0]]){
      if(t.kind==='note'){
        if(t.flip)await act('turn-note');
        await page.locator('#answer-'+t.choices.indexOf(t.select?t.value:'₦'+t.value)).press('Enter');
        if(t.match)await page.dragAndDrop('#answer-'+t.faces.indexOf(t.value),'[data-basket=notes]');
      }else if(t.kind==='trade'){
        await page.dragAndDrop('#answer-'+t.required[0],'[data-basket=notes]');
        for(const n of t.required.slice(1))await answer(n);
        await act('check-notes');
      }else if(t.kind==='build'){
        const add=async values=>{
          for(const n of values)await answer(n);
          await act('check-wallet');
        };
        if(t.token){
          await page.dragAndDrop('#answer-'+t.token,'[data-basket=wallet]');
          await add(Array(t.amount/t.token-1).fill(t.token));
        }else{
          const sets={10:[[10],[5,5]],15:[[10,5],[5,5,5]],20:[[10,10],[10,5,5]]};
          const [a,b]=sets[t.amount];
          await add(a);
          if(t===l.check[0]){
            await add(a);
            await act('empty-wallet');
            assert.match(await page.innerText('.ng-coins'),/First wallet/);
          }
          await add(b);
        }
      }else if(t.kind==='swap')await answer(t.choices.findIndex(v=>v.join()===t.to.join()));
      else{
        if(t.back)await act('flip-coin');
        if(t.kind==='trace'){
          if(t.paper==='brown')await trace(page);
          else{await act('real-paper');await act('paper-finished');}
        }
        const id=t.choices.indexOf(t.value);
        if(t===l.check[0]){await page.click('#hint');await answer((id+1)%3);}
        if(t===l.guided[0])await page.dragAndDrop('#answer-'+id,'[data-basket=label]');
        else await page.locator('#answer-'+id).press('Enter');
      }
      await page.click('#continue');
    }
  }
  await checkProgress(page, 'M11', 2);
}
