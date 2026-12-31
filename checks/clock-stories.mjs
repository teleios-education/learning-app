import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {workshop,zoo} from '../src/curriculum/grade-1-maths/clock-stories.js';

export async function checkClockStories(page,alreadyOpen=false){
  const click=s=>page.click(s);
  const answer=n=>click('[data-answer="'+n+'"]');
  async function draw(n,length){
    const pad=page.locator('.hand-pad');
    await pad.scrollIntoViewIfNeeded();
    const r=await pad.boundingBox();
    const x=r.x+r.width/2,y=r.y+r.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+length*r.width*Math.sin(n*Math.PI/6),y-length*r.height*Math.cos(n*Math.PI/6),{steps:6});
    await page.mouse.up();
  }
  for(const lesson of [workshop,zoo]){
    if(!alreadyOpen||lesson===zoo)await click('[data-action="next"]');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(let i=0;i<2;i++){
      if(i)await click('[data-action="teach-replay"]');
      for(const [index,step] of lesson.teaching.entries()){
        if(index)await click('[data-action="teach-next"]');
        assert.ok((await page.textContent('#instruction')).includes(step.text));
        if(step.scene.predict||step.scene.match){
          await click('[data-choice="0"]');
          await click('[data-choice="1"]');
        }
      }
    }
    await click('[data-action="guided"]');
    for(const t of [...lesson.guided,...lesson.check,lesson.retry[1]]){
      if(t.kind==='set'){
        if(t===workshop.guided[1]){
          await draw(6,.31);
          await draw(10.5,.20);
        }else{
          if(!t.given.long||t.given.long!==6)await page.locator('#answer-'+(t.half?6:12)).press('Enter');
          if(t===lesson.check[1]){
            await answer(t.hour);
            assert.equal(await page.locator('#select-long:disabled').count(),1);
          }
          await answer(t.hour+(t.half?0.5:0));
        }
      }else if(t.kind==='read')await answer(0);
      else if(t.kind==='duration'){
        for(let i=t.start;i<t.end;i++)await answer(0);
        await answer(t.end-t.start);
      }else{
        const ids=t===zoo.guided[2]?[1,2,0]:t===zoo.guided[4]?[1,0]:[2,0,1];
        await page.dragAndDrop('#answer-'+ids[0],'[data-basket="stop"]');
        for(const n of ids.slice(1))await answer(n);
      }
      await click('#continue');
    }
  }
  await checkProgress(page, 'M10', 8);
}
