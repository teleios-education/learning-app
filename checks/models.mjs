import assert from 'node:assert/strict';
import {modelStories} from '../src/curriculum/grade-1-maths/model-stories.js';
import {result} from '../src/features/lesson/activities/maths-model.js';

export async function checkModels(page,shot=async()=>{}){
  const tap=key=>page.click('#mm-'+key);
  const act=key=>page.click('[data-action="'+key+'"]');
  async function fit(){
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
  }
  for(const [index,l] of modelStories.entries()){
    if(await page.textContent('#activity-title')!==l.title)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await tap('demo');
      await fit();
      await shot(s.scene);
    }
    await act('teach-replay');
    for(const s of l.teaching.slice(1))await act('teach-next');
    await act('guided');
    for(const t of [...l.guided,...l.check,l.retry[0]]){
      const {kind,a,b}=t;
      if(t===l.retry[0])assert.match(await page.textContent('.card-meta'),/Try another/);
      if(t.text)assert.ok((await page.textContent('#instruction')).includes(t.text));
      if(!index){
        if(kind==='take')await page.click('#answer-1');
        const ways=kind==='take'?['line','dots']:['dots','line'];
        await tap(ways[0]);
        if(t===l.check[0])await tap('check');
        for(const way of ways){
          const action=way==='dots'?'move':kind==='join'?'forward':'back';
          for(let i=0;i<b;i++)await tap(action);
          await fit();
          await shot('build-'+way);
          await tap('check');
        }
      }else{
        if(t===l.check[0])await tap('join');
        await tap(kind);
        if(['groups','share'].includes(kind)){
          const size=kind==='groups'?a:b;
          const total=kind==='groups'?a*b:a;
          await page.dragAndDrop('.mm-source','#mm-put-0');
          for(let i=1;i<total;i++)await tap('put-'+i%size);
        }else{
          for(let i=0;i<b;i++)await page.press('#mm-move','Enter');
        }
        await fit();
        await shot('build-'+kind);
        await tap('check');
      }
      await page.click('#answer-'+result(t));
      if(!index)await page.getByRole('button',{name:kind==='take'?/balloons left/:/^All the/}).click();
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
}
