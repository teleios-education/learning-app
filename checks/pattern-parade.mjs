import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';

export async function checkParade(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const piece=p=>'#parade-'+p;
  const drag=p=>page.dragAndDrop(piece(p),'[data-basket="parade"]');
  const next=()=>click('#continue');
  const lesson=m04.at(-1);
  assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
  for (const [i,t] of lesson.teaching.entries()) {
    if(i) await click('[data-action="teach-next"]');
    await snap('parade-'+t.scene);
  }
  await click('[data-action="teach-replay"]');
  for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
  await click('[data-action="guided"]');
  async function build(group,broken=false) {
    await drag(group[0]);
    for (const p of group.slice(1)) await page.press(piece(p),'Enter');
    for (const [i,p] of group.entries()) await click(piece(broken&&i===0?group[1]:p));
    await click('#check-parade');
    if(broken) {
      await snap('parade-fix');
      assert.equal(await page.locator('.parade-banner .parade-icon').count(),group.length*2-1);
      await drag(group[0]);
    }
    if(group.length===3) await page.locator('.parade-blank').waitFor();
    else assert.equal(await page.locator('button.parade-flag').count(),group.length*2);
  }
  await click(piece('kite'));
  await click('#undo-parade');
  await build(['bear','kite']);
  await click('#flag-3');
  await next();
  await build(['triangle','triangle','square']);
  await drag('triangle');
  await next();
  await click(piece('red'));
  await next();
  await build(['shell','apple'],true);
  await click('#flag-3');
  await next();
  await snap('parade-design');
  await build(['heart','circle','diamond']);
  await click(piece('circle'));
  await snap('parade-pick');
  await drag('heart');
  await next();
  await snap('parade-from-right');
  if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#flag-7');
  else await page.press('#flag-7','Enter');
  await next();
  await snap('parade-bead');
  await drag('blue');
  await next();
  await build(['banana','car']);
  await click('#flag-3');
  await next();
  await page.locator('.parade-blank').waitFor();
  await click(piece('square'));
  await next();
  await checkProgress(page, 'M04', 13);
  assert.equal(await page.locator('.card.complete [data-action="next"]').textContent(),'Start M05');
}
