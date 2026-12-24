import { checkPartsWords } from './parts-words.mjs';
import assert from 'node:assert/strict';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { studio } from '../src/curriculum/grade-1-maths/ten-studio.js';

export async function checkTenStudio(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const teach = () => click('[data-action="teach-next"]');
  const play = () => click('[data-action="guided"]');
  const choose = n => click('#answer-' + n);
  for (const n of [0,6,9,10]) {
    if (n) await teach();
    assert.equal(await page.locator('.treasure-grid .given,.treasure-grid .new').count(), n);
    if (n === 9) await snap('almost');
  }
  await play();
  await choose(2);
  await page.dragAndDrop('#gem', '#gap-9');
  await page.press('#gap-8','Enter');
  await next();
  await snap('prediction');
  await choose(7);
  assert.equal(await page.locator('#gem').count(), 0);
  await choose(3);
  await click('#gap-8');
  await click('#gem');
  await click('#gem');
  await next();
  await choose(1);
  await click('#gem');
  await next();
  await choose(5);
  for (let i=0;i<5;i++) await click('#gem');
  await next();
  await click('[data-action="next"]');
  await checkPartsWords(page);
  await click('[data-action="next"]');
  for (const { count } of studio.guided) {
    if (count) await teach();
    assert.equal(await page.locator('.digit-model').count(), count === 10 ? 2 : 1);
    await click('[data-action="repeat-digit"]');
    if (count === 10) await snap('write-ten');
  }
  await play();
  async function draw(n, offset = 90, small = false) {
    const pad = page.locator('#trace-pad');
    await pad.scrollIntoViewIfNeeded();
    const box = await pad.boundingBox();
    const point = ([x,y]) => [box.x + (small ? x/100 : (offset+x*1.8)/360)*box.width, box.y+y*box.height/100];
    for (const stroke of gradeOneMaths.visuals.digitStrokes[n]) {
      await page.mouse.move(...point(stroke[0]));
      await page.mouse.down();
      for (const p of stroke.slice(1)) await page.mouse.move(...point(p), { steps: 3 });
      await page.mouse.up();
    }
  }
  for (const { count } of studio.guided) {
    await choose(count);
    if (count === 10) {
      await draw(1,0);
      await draw(0,180);
    } else await draw(count);
    await next();
  }
  let retry = false;
  for (const { count } of [...studio.check, studio.retry.find(t => t.count === 10)]) {
    assert.equal(await page.locator('.ten-frame .filled').count(), count);
    if (count === 10) {
      await draw(1,0,true);
      await click('#check-digit');
      if (!retry) {
        await draw(7,0,true);
        await click('#check-digit');
        await click('#clear-trace');
        await snap('locked');
        assert.equal(await page.locator('#locked-one').count(),1);
        retry = true;
      }
      await draw(0,0,true);
    } else await draw(count);
    await click('#check-digit');
    await next();
  }
  assert.ok(await page.locator('.card.complete').isVisible());
}
