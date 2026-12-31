import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { shop } from '../src/curriculum/grade-1-maths/shop-count.js';

export async function checkShopCount(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('bakery-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(shop);
  for(const t of [...shop.guided,...shop.check,shop.retry[0]]){
    const add=!!t.goal;
    await snap('bakery-sign-'+t.before);
    await click(add?'#stock-add':'#stock-remove');
    if(!add){
      await drag('#roll-0','[data-basket="bag"]');
      await page.press('#roll-1','Enter');
      for(let i=2;i<t.sold;i++){
        if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#roll-'+i);
        else await click('#roll-'+i);
      }
    }
    if(t.before===14) await click('#answer-9');
    await snap('bakery-amount-'+t.before);
    const n=add?t.goal-t.before:t.before-t.sold;
    await drag('#answer-'+n,'[data-basket="count"]');
    await snap('bakery-undo-'+t.before);
    if(add) await click('#stock-remove');
    else if(t.claim) await drag('#unpack','[data-basket="tray"]');
    else await click('#unpack');
    await click('#answer-'+t.before);
    if(!add&&!t.claim) await click('#why-order');
    await click('#continue');
  }
  await checkProgress(page, 'M06', 11);
  assert.equal(await page.locator('.card.complete [data-action="next"]').textContent(),'Start M07');
}
