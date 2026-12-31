import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { routines,sevenDays } from '../src/curriculum/grade-1-maths/routines.js';

export async function checkRoutines(page){
  const click=s=>page.click(s);
  const answer=n=>click('#answer-'+n);
  for(const lesson of [routines,sevenDays]){
    if(lesson===sevenDays)await click('[data-action="next"]');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(let repeat=0;repeat<2;repeat++){
      if(repeat)await click('[data-action="teach-replay"]');
      for(const [index,step] of lesson.teaching.entries()){
        if(index)await click('[data-action="teach-next"]');
        assert.ok((await page.textContent('#instruction')).includes(step.text));
      }
    }
    await click('[data-action="guided"]');
    for(const t of [...lesson.guided,...lesson.check,lesson.retry[0]]){
      if(t.kind==='sequence'){
        await page.dragAndDrop('#answer-'+t.order[0],'[data-basket="next"]');
        if(t===lesson.check[0]){
          await answer(t.order[2]);
          assert.equal(await page.locator('.time-tile').count(),1);
        }
        await page.locator('#answer-'+t.order[1]).press('Enter');
        for(const n of t.order.slice(2))await answer(n);
      }else if(t.kind==='move'){
        const target=(t.start+t.steps+7)%7;
        await page.dragAndDrop('.time-pip','#answer-'+target);
        if(t.steps===7&&lesson.guided.includes(t)){
          for(let i=1;i<=7;i++)await answer((t.start+i)%7);
        }
      }else await answer(t.right);
      await click('#continue');
    }
  }
  await checkProgress(page, 'M10', 2);
}
