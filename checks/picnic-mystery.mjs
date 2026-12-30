import assert from 'node:assert/strict';
import {m16} from '../src/curriculum/grade-1-maths/m16.js';
import {mysteryAnswer} from '../src/features/lesson/activities/number-mystery.js';

export async function checkPicnicAndMystery(page,shot=async()=>{}){
  const tap=id=>page.click('#'+id);
  const answer=n=>tap('answer-'+n);
  const act=key=>page.click('[data-action="'+key+'"]');
  async function fit(name){
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);
    await shot(name);
  }
  for(const l of m16.slice(2,4)){
    if(await page.textContent('#activity-title')!==l.title)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await tap('record-demo');
      await fit(s.scene);
    }
    await act('teach-replay');
    for(const s of l.teaching.slice(1))await act('teach-next');
    await act('guided');
    for(const t of [...l.guided,...l.check,l.retry[4]]){
      const {kind,a,b}=t;
      if(t===l.retry[4])assert.match(await page.textContent('.card-meta'),/Try another/);
      if(l.check.includes(t))await fit('try-'+kind);
      if(l.type==='number-mystery'){
        const n=mysteryAnswer(t);
        if(t===l.check[4])await tap('mystery-'+(n-1));
        if(kind==='first')await tap('mystery-show');
        if(kind==='part')await page.dragAndDrop('#mystery-'+n,'.mystery-box');
        else await tap('mystery-'+n);
        if(kind==='start')await tap('mystery-'+(a-b));
      }else if(['fit','mass','water'].includes(kind)){
        if(kind==='fit')await answer(0);
        for(const v of kind==='fit'?[a]:[a,b]){
          for(let j=0;j<v;j++){
            if(!j&&kind==='mass')await page.dragAndDrop('#pic-add','.lab-scale');
            else await tap('pic-add');
          }
          await fit('record-'+kind);
          await answer(v);
        }
        if(kind==='fit'){
          await answer(Number(a>b));
          await answer(Number(a<=b));
        }else await answer(Number(kind==='mass'?a>b:a<b));
      }else if(kind==='clock'){
        if(b){await page.press('#pic-turn','Enter');await tap('pic-check');}
        else await answer(1);
      }else if(kind==='deal'){
        await page.dragAndDrop('.mm-source','#pic-toy-0');
        for(let i=1;i<a;i++)await tap('pic-toy-'+(i%b));
        if(t===l.check[4]){
          await tap('pic-undo');await tap('pic-toy-0');await tap('pic-check');
          assert.match(await page.textContent('.feedback'),/one at a time/);
          await tap('pic-undo');await tap('pic-toy-'+(b-1));
        }
        await tap('pic-check');await answer(a/b);
      }else{
        await answer(Number(b!==1));
        await tap('slice-'+(a-1));
        await fit('cut-'+a);
      }
      await tap('continue');
    }
    console.log('Passed',l.title);
  }
}
