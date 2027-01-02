import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { neighbours, bundleMoves } from '../src/curriculum/grade-1-maths/neighbours.js';

export async function checkNumberMoves(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const count=()=>page.locator('.move-board .street-sticks').first().locator('i').count();
  for (const lesson of [neighbours,bundleMoves]) {
    const street=lesson===neighbours;
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      if(['contrast','open','twice','back'].includes(t.scene)) await snap(t.scene);
    }
    await click('[data-action="guided"]');
    for(const t of [...lesson.guided,...lesson.check,lesson.retry[0]]) {
      const n=t.start+t.change;
      assert.equal(await count(),t.start);
      if(t===lesson.check[0]) {
        await snap(street?'neighbours':'choose37');
        await click(street?'#move-1':'#move-10');
        assert.equal(await count(),t.start);
      }
      const move='#move-'+(street?t.change:Math.abs(t.change));
      if(t===lesson.guided[0]) await page.dragAndDrop(move,'[data-basket="sticks"]');
      else await click(move);
      assert.equal(await count(),n);
      const target=street?'#answer-':'#square-';
      if(t===lesson.check[0]) {
        await snap(street?'door29':'chart37');
        await click(target+t.start);
        assert.equal(await page.locator('#continue').count(),0);
        assert.equal(await count(),n);
      }
      if(t===lesson.guided[0]) {
        if(street) await page.dragAndDrop(target+n,'[data-basket="door"]');
        else await page.dragAndDrop('.jump-token',target+n);
      } else if(t===lesson.check[1]) await page.press(target+n,'Enter');
      else await click(target+n);
      assert.ok((await page.locator('.move-route').innerText()).endsWith(String(n)));
      await click('#continue');
    }
    if(street) await click('[data-action="next"]');
  }
  await checkProgress(page, 'M04', 4);
  await page.reload();
  await click('#activity-position');
  await click('#trail [data-lesson="24"]');
  await page.reload();
  await page.locator('#activity-title').filter({hasText:neighbours.title}).waitFor();
}
