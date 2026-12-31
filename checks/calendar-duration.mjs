import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { calendarTrail,durationLab } from '../src/curriculum/grade-1-maths/calendar-duration.js';

export async function checkCalendarDuration(page){
  const click=s=>page.click(s);
  const answer=n=>click('#answer-'+n);
  async function learn(lesson){
    await click('[data-action="next"]');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(let i=0;i<2;i++){
      if(i)await click('[data-action="teach-replay"]');
      for(const [index,step] of lesson.teaching.entries()){
        if(index)await click('[data-action="teach-next"]');
        assert.ok((await page.textContent('#instruction')).includes(step.text));
      }
    }
    await click('[data-action="guided"]');
  }
  await learn(calendarTrail);
  for(const t of [...calendarTrail.guided,...calendarTrail.check,calendarTrail.retry[0],calendarTrail.retry[3]]){
    if(t.kind==='months'){
      await page.dragAndDrop('#answer-'+t.start,'[data-basket="month"]');
      for(let i=1;i<t.options.length;i++)await answer((t.start+i)%12);
    }else if(t.kind==='date'){
      if(t===calendarTrail.retry[0]){
        assert.match(await page.textContent('#instruction'),/one week later/);
      }else{
        await page.locator('#answer-'+t.number).press('Enter');
        assert.equal(await page.locator('.date-head').count(),t.year===2027?0:1);
        await answer(t.year===2027?1:4);
        if(t.year===2027)await answer(9);
      }
      await answer(t.number+7);
    }else{
      if(t===calendarTrail.check[3])await answer(1);
      await answer(0);
      if(t.month===11)assert.equal(await page.textContent('.month-page strong'),'January '+(t.year+1));
      await answer(1);
    }
    await click('#continue');
  }
  await learn(durationLab);
  for(const t of [...durationLab.guided,...durationLab.check,durationLab.retry[8]]){
    if(t.kind==='timer'){
      if(t===durationLab.guided[3]){
        await click('.real-watch summary');
        for(let i=1;i<=2;i++){
          await click('#real-timer');
          await page.getByText('1 second',{exact:true}).first().waitFor({state:'visible'});
          await click('#real-timer');
          assert.match(await page.textContent('.real-watch'),new RegExp('Job '+i+' · '));
        }
      }
      await click('[data-action="start-practice"]');
      await answer(t.amount);
    }else if(t.kind==='unit')await answer(t.right);
    else if(t.kind==='hours'){
      if(t===durationLab.check[8])await answer(3);
      await answer(t.end-t.start);
    }else{
      if(t.kind==='compare'&&durationLab.guided.includes(t))await answer(0);
      const values=t.kind==='compare'?[t.a,t.b]:[t.a,t.b].map(r=>r[t.question==='quicker'?1:0]);
      const choose=['earlier','quicker'].includes(t.question)?Math.min:Math.max;
      await answer(values.indexOf(choose(...values)));
    }
    await click('#continue');
  }
  await checkProgress(page, 'M10', 4);
}
