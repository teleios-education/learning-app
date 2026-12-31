import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { keys,teenParts } from '../src/curriculum/grade-1-maths/family-parts.js';

export async function checkFamilyParts(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const drag=(a,b)=>page.dragAndDrop(a,b);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      await snap('keys-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  async function pick(n,method='click'){
    const id='#answer-'+n;
    if(method==='drag') await drag(id,'[data-basket="fact"]');
    else if(method==='key') await page.press(id,'Enter');
    else if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap(id);
    else await click(id);
  }
  await learn(keys);
  for(const [a,b] of [...keys.guided,...keys.check,...keys.retry]){
    const w=a+b;
    if(w===13) await pick(w);
    await pick(b,'drag');
    await pick(a,'key');
    await pick(w);
    for(const n of [a,b,w,w,a]) await pick(n);
    await snap('keys-take-'+w);
    for(const n of [b,w,b,a]) await pick(n);
    await snap('keys-all-'+w);
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(teenParts);
  for(const t of [...teenParts.guided,...teenParts.check,...teenParts.retry]){
    const w=t.whole;
    if(t.hidden===undefined) await pick(w-10,'key');
    if(t.choose){
      await snap('keys-choose-'+w);
      assert.equal(await page.locator('#answer-10').count(),0);
      assert.equal(await page.locator('#answer-'+(w-10)).count(),0);
      await pick(7);
    }
    const part=t.hidden??t.first??7;
    if(t.hidden===13) await pick(8);
    await snap('keys-find-'+w);
    await pick(w-part,'drag');
    if(t.choose&&w===18) await click('#proof-1');
    await snap('keys-proof-'+w);
    await click('#proof-0');
    await click('#continue');
  }
  await checkProgress(page, 'M06', 8);
}
