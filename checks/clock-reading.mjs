import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { meetClock,halfPast } from '../src/curriculum/grade-1-maths/clock-reading.js';

export async function checkClockReading(page,alreadyOpen=false){
  const click=s=>page.click(s);
  const answer=n=>click('#answer-'+n);
  for(const lesson of [meetClock,halfPast]){
    if(!alreadyOpen||lesson===halfPast)await click('[data-action="next"]');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(let i=0;i<2;i++){
      if(i)await click('[data-action="teach-replay"]');
      for(const [index,step] of lesson.teaching.entries()){
        if(index)await click('[data-action="teach-next"]');
        assert.ok((await page.textContent('#instruction')).includes(step.text));
        if(i)continue;
        if(step.scene.explore){
          for(let h=1;h<=12;h++){
            await click('[data-hour="'+h+'"]');
            assert.equal(await page.textContent('.pip-explore strong'),h+' o’clock');
          }
        }
        if(step.scene.turn){
          await click('[data-action="clock-replay"]');
          const angles=await page.locator('.pip-hand').evaluateAll(async hands=>{
            await Promise.all(hands.flatMap(h=>h.getAnimations().map(a=>a.finished)));
            return hands.map(h=>{
              const m=new DOMMatrix(getComputedStyle(h).transform);
              return (Math.round(Math.atan2(m.b,m.a)*180/Math.PI)+360)%360;
            });
          });
          assert.deepEqual(angles,[step.scene.turn*360%360,(step.scene.hour+step.scene.turn)*30%360]);
        }
      }
    }
    await click('[data-action="guided"]');
    for(const t of [...lesson.guided,...lesson.check,lesson.retry[0]]){
      if(t.kind==='fill'){
        await page.dragAndDrop('#answer-'+t.gaps[0],'[data-basket="gap-'+t.gaps[0]+'"]');
        if(t===lesson.check[0]){
          await answer(t.gaps[2]);
          assert.equal(await page.locator('.pip-mark.blank').count(),2);
        }
        for(const n of t.gaps.slice(1))await answer(n);
      }else if(t.kind==='trace'){
        await page.dragAndDrop('.pip-mark.current','#answer-'+(t.start%12+1));
        await page.locator('#answer-'+((t.start+1)%12+1)).press('Enter');
        await answer((t.start+2)%12+1);
      }else if(t.kind==='repair')await answer(2);
      else if(t.kind==='hand')await answer(t.target==='minute'?2:1);
      else if(t.kind==='move'){
        if(t.half)await answer(6);
        await answer(t.half?0:t.hour+1);
      }else if(t.kind==='match')await answer(t.right);
      else{
        if(t===lesson.check[0])await answer(6);
        await answer(t.hour);
      }
      await click('#continue');
    }
  }
  await checkProgress(page, 'M10', 6);
}
