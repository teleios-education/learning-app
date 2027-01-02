import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { forty, hops } from '../src/curriculum/grade-1-maths/forty.js';

export async function checkForty(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const next=()=>click('#continue');
  const choose=n=>click('#answer-'+n);
  const blocked=async()=>assert.equal(await page.locator('#continue').count(),0);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for (const [i,t] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      if (t.scene==='read') {
        await click('[data-house="40"]');
        assert.equal(await page.locator('#show-house i').count(),40);
        await click('[data-house="21"]');
        assert.match(await page.locator('#show-house').textContent(),/twenty-one/);
        await snap('read');
      }
      if (['start','compare','street','chart','beyond'].includes(t.scene)) await snap(t.scene);
    }
    await click('[data-action="guided"]');
  }
  await learn(forty);
  await page.dragAndDrop('#stick','[data-basket="yard"]');
  await click('#stick');
  assert.equal(await page.locator('.stick-singles i').count(),10);
  await click('#tie');
  assert.equal(await page.locator('.stick-pack').count(),3);
  await click('#untie');
  await choose(20);
  await blocked();
  await choose(30);
  await next();
  for (const t of [...forty.guided.slice(1),...forty.check,forty.retry[0]]) {
    if (t.mode==='build') {
      for (let i=0;i<Math.floor((t.count-t.start)/10);i++) await click('#bundle');
      for (let i=0;i<t.count%10;i++) await click('#stick');
      if (t.count===36) {
        await snap('build36');
        await click('#stick');
        await click('#check-house');
        await blocked();
        await click('#less-one');
      }
      await click('#check-house');
    } else if (t.mode==='read') {
      await page.press('#answer-'+t.count,'Enter');
    } else if (t.mode==='compare') {
      await choose(Math.max(...t.options));
    } else if (t.mode==='order') {
      await snap('houses');
      const [a,b,c]=[...t.options].sort((a,b)=>a-b);
      await page.dragAndDrop('#answer-'+a,'[data-basket="house"]');
      await choose(b);
      await choose(c);
    } else {
      await page.fill('#street-entry',String(t.n-1));
      await page.press('#street-entry','Enter');
    }
    await next();
  }
  await click('[data-action="next"]');
  await learn(hops);
  for (const t of [...hops.guided,...hops.check,hops.retry[4]]) {
    const step=Math.sign(t.end-t.start);
    if (t===hops.check[4]) {
      await choose(101);
      await blocked();
    }
    if (t.start===99) await snap('rabbit99');
    for (let n=t.start;n!==t.end;n+=step) {
      assert.equal((await page.locator('.rabbit-here').textContent()).trim(),'🐇'+n);
      if (n===98 && step>0) await page.dragAndDrop('#answer-99','[data-basket="hop"]');
      else await choose(n+step);
    }
    await next();
  }
  await checkProgress(page, 'M04', 2);
  await page.reload();
  await page.click('#activity-position');
  await page.click('#trail [data-lesson="22"]');
  await page.reload();
  await page.locator('#activity-title').filter({hasText:forty.title}).waitFor();
}
