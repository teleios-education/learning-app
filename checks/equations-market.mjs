import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { translator,market } from '../src/curriculum/grade-1-maths/equations-market.js';

export async function checkEquationsMarket(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('end-'+t.scene);
    }
    if(lesson===market) {
      await click('.market-extra summary');
      await snap('end-extension');
      assert.ok(await page.getByText('27 + 5 = 32',{exact:true}).isVisible());
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  const answer=n=>click('#answer-'+n);
  const tile=n=>'[data-equation-tile="'+n+'"]';
  await learn(translator);
  for(const t of [...translator.guided,...translator.check,translator.retry[2]]) {
    if(t.kind==='balance') {
      const n=t.left.reduce((a,b)=>a+b);
      await answer(n);
      await snap('end-count');
      await drag('#answer-'+n,'[data-basket="count"]');
      if(t.left[0]===4) await click('[data-reason="1"]');
      await click('[data-reason="0"]');
    } else {
      const adding=t.kind==='join';
      await snap('end-'+t.kind+'-act');
      if(adding) await drag('.move-bears','[data-basket="shelf"]');
      else await click('.move-bears');
      const tokens=adding?[t.b,'+',t.a,'=',t.a+t.b]:[t.a,'−',t.b,'=',t.a-t.b];
      await page.press(tile(tokens[0]),'Enter');
      await snap('end-write');
      await drag(tile(tokens[1]),'[data-basket="slot"]');
      for(const token of tokens.slice(2)) await click(tile(token));
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(market);
  for(const [a,b] of [...market.guided,...market.check,market.retry[0]]) {
    const total=a+b;
    await snap('end-loose-'+a);
    await drag('#answer-'+total%10,'[data-basket="digit"]');
    if(a===23) await answer(2);
    await snap('end-bundles-'+a);
    await answer(Math.floor(total/10));
    await snap('end-label-'+a);
    if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#answer-'+total);
    else await answer(total);
    await click('#continue');
  }
  await checkProgress(page, 'M05', 10);
  assert.equal(await page.locator('[data-action="next"]').textContent(),'Start M06');
}
