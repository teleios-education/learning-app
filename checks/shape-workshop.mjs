import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {discover,makeShape} from '../src/curriculum/grade-1-maths/shape-workshop.js';
import {huntParts} from '../src/features/lesson/activities/shape-art.js';

export async function checkShapeWorkshop(page,alreadyOpen=false,shot=async()=>{}){
  const act=a=>page.click('[data-action="'+a+'"]');
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'phone overflow');
  const answer=i=>page.click('#answer-'+i);
  if(!alreadyOpen)await act('next');
  for(const l of [discover,makeShape]){
    if(l===makeShape)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await fit();
      await shot('learn-'+s.scene);
      if(await page.locator('[data-action=lab-demo]').count())await act('lab-demo');
      if(await page.locator('[data-phase]').count())await page.click('[data-phase]');
      if(['turn','four'].includes(s.scene))await page.click('[data-phase]');
    }
    await act('guided');
    for(const t of [...l.guided,...l.check,l.retry[0]]){
      assert.equal(await page.textContent('#instruction'),t.prompt);
      if(t===l.retry[0])assert.match(await page.textContent('.card-meta'),/Try another/);
      if(t===l.check[0])await answer(l===discover?1:0);
      await fit();
      await shot(t.target||t.layout||t.kind);
      if(t.kind==='find')await answer(huntParts[t.picture].findIndex(p=>p[0]===t.shape));
      else if(t.kind==='predict'||t.kind==='picture')await answer(['Triangle','Circle','Long rectangle','Square'].indexOf(t.answer||t.shape));
      else if(t.kind==='draw'){
        if(t.target==='sun'){
          await act('lab-paper');
          await answer(1);
          await page.click('#continue');
          continue;
        }
        if(t.target==='door'){
          const box=await page.locator('.lab-scene canvas').boundingBox();
          await page.mouse.move(box.x+box.width/3,box.y+box.height*.17);
          await page.mouse.down();
          await page.mouse.move(box.x+box.width*2/3,box.y+box.height*.17,{steps:20});
          await page.mouse.up();
          await act('hint');
        }else{
          if(t.target==='wheel')await page.click('[data-radius="40"]');
          await act('lab-dots');
          for(const i of t.shape==='triangle'?[0,1,2,0]:t.shape==='circle'?[0,3,2,1,0]:[1,0])await page.click('#dot-'+i);
        }
        await act('lab-check');
      }else{
        for(const [i,turn] of t.turns.entries()){
          const slot='[data-basket="'+i+'"]';
          if(!i&&t.layout==='pair')await page.dragAndDrop('#piece-0',slot);
          else{
            await page.click('#piece-'+i);
            for(let k=turn;k%4;k++)await act('lab-turn');
            if(['diagonal','other','halves'].includes(t.layout))await page.press(slot,'Enter');
            else await page.click(slot);
          }
        }
        if(t.split)await act('lab-split');
      }
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
  await checkProgress(page, 'M13', 4);
}
