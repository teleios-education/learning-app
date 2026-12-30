import {graphStories} from '../src/features/lesson/activities/graph-stories.js';
import {pictureQuestions} from '../src/features/lesson/activities/picture-questions.js';
import assert from 'node:assert/strict';
import {m15} from '../src/curriculum/grade-1-maths/m15.js';
import {surveyQuestions} from '../src/features/lesson/activities/survey-questions.js';

export async function checkSurveys(page,shot=async()=>{}){
  const act=a=>page.click('[data-action="'+a+'"]');
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'survey overflow');
  for(const l of m15){
    if(await page.textContent('#activity-title')!==l.title)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      if(await page.locator('#record-demo').count())await page.click('#record-demo');
      await fit();
      await shot(s.scene);
    }
    await act('teach-replay');
    for(let i=1;i<l.teaching.length;i++)await act('teach-next');
    await act('guided');
    const missed=['most','gap','double','rotate','misplaced','fewer'][m15.indexOf(l)];
    for(const t of [...l.guided,...l.check,...l.retry.slice(0,1)]){
      const retry=l.retry.includes(t);
      if(retry)assert.match(await page.textContent('.card-meta'),/Try another/);
      const steps=['repair','books','snacks'].includes(t.kind)?graphStories(t):l.type==='picture-records'?pictureQuestions(t):surveyQuestions(t,l.guided.includes(t));
      const seen=new Set();
      for(const q of steps){
        if(retry&&q.key!==missed)continue;
        assert.equal(await page.textContent('#instruction'),q.prompt);
        const i=q.options.indexOf(q.correct);
        assert.ok(i>=0||q.edit,q.prompt);
        if(!seen.has(q.key)){
          await fit();
          if(l.check.includes(t))await shot(q.key);
          if((l.check.includes(t)&&q.key===missed)||(l.guided.includes(t)&&q.groups)){
            await page.click(q.edit?'#picture-check':(q.pickMark?'#mark-':'#answer-')+((i+1)%q.options.length));
            assert.equal(await page.textContent('.feedback'),q.hint);
          }
        }
        if(q.edit){
          if(q.edit.kind==='marks'){
            await page.dragAndDrop('.loose-dot','#mark-0');
            for(let k=1;k<q.edit.target.length;k++)await page.click('#mark-'+k);
          }else{
            for(const [k,target] of q.edit.target.entries()){
              const diff=target-q.edit.initial[k];
              for(let j=0;j<Math.abs(diff);j++)await page.click((diff>0?'#plus-':'#minus-')+k);
            }
          }
          await fit();
          await page.click('#picture-check');
        }else if(q.pickMark)await page.click('#mark-'+i);
        else if((q.groups||q.plot)&&!seen.has(q.key))await page.dragAndDrop('.record-drag','#answer-'+i);
        else if(q.key==='zero')await page.press('#answer-'+i,'Enter');
        else await page.click('#answer-'+i);
        seen.add(q.key);
      }
      await fit();
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
  assert.equal(await page.textContent('#unit-progress'),m15.length+' / '+m15.length+' done');
}
