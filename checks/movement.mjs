import assert from 'node:assert/strict';
import {delivery,firstTurns} from '../src/curriculum/grade-1-maths/moving.js';

export async function checkMovement(page,shot=async()=>{}){
  const act=a=>page.click('[data-action="'+a+'"]');
  const tap=k=>page.click('#motion-'+k);
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'movement overflow');
  const answer=i=>page.click('#answer-'+i);
  for(const l of [delivery,firstTurns]){
    if(await page.textContent('#activity-title')!==l.title)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await fit();
      await shot(s.scene);
      do{await tap('demo');}while(await page.getAttribute('#motion-demo','data-next')!=='0');
      await shot('after-'+s.scene);
    }
    await act('teach-replay');
    for(let i=1;i<l.teaching.length;i++)await act('teach-next');
    await act('guided');
    const retry=l===delivery?2:5;
    for(const t of [...l.guided,...l.check,l.retry[retry]]){
      if(t===l.retry[retry])assert.match(await page.textContent('.card-meta'),/Try another/);
      await fit();
      if(l.check.includes(t))await shot(t.kind);
      switch(t.kind){
        case 'drive':
          await answer(t.start+[-3,1,3,-1][t.facing]);
          for(const d of t.steps)await tap(d===1?'forward':'back');
          break;
        case 'follow':for(const d of t.moves)await tap(d);break;
        case 'plan':case 'return':{
          if(t===l.check[retry]){
            await tap(2);await tap('play');
            assert.match(await page.textContent('.feedback'),/blocked/);
            await act('hint');
          }
          const steps=({3:[2,1,1,0],5:[2,3,3,0],1:[1,2,2,3],7:[3,0,0,1],6:[0,1,1,2],8:[0,3,3,2]})[t.start];
          await page.dragAndDrop('#motion-'+steps[0],'[data-basket="route"]');
          assert.equal(await page.locator('.route-cards b').count(),1);
          await page.press('#motion-'+steps[1],'Enter');
          await tap(steps[2]);await tap(steps[3]);await tap('play');
          break;
        }
        case 'compare':await answer(t.change?0:1);break;
        case 'predict':await answer((t.from+4+t.dir)%4);break;
        case 'spin':
          if(t===l.check[retry]){
            await tap('check');
            assert.equal(await page.locator('#continue').count(),0);
            for(let i=0;i<4;i++)await tap('right');
            await tap('check');
            assert.match(await page.textContent('.feedback'),/other way/);
          }
          for(let i=0;i<t.count;i++)await tap(t.dir===1?'right':'left');
          await tap('check');break;
      }
      await fit();
      await page.click('#continue');
    }
    console.log('Passed',l.title);
  }
  assert.equal(await page.textContent('#unit-progress'),'4 / 6 done');
}
