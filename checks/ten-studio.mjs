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
  const full = () => page.locator('.treasure-grid > :nth-child(10).new').waitFor();
  await click('[data-action="teach-repeat"]');
  await full();
  await snap('last');
  await teach();
  assert.equal(await page.locator('.meet-ten').textContent(),'10 ten');
  await teach();
  assert.deepEqual(await page.locator('.gem-gap').allTextContents(),['1','2','3','4']);
  await snap('count');
  await teach();
  await full();
  assert.ok(await page.locator('.gem-gate.unlocked').isVisible());
  await play();
  for (const missing of [1,2,4]) {
    assert.equal(await page.locator('.treasure-grid .given').count(),10-missing);
    await choose(missing);
    await page.dragAndDrop('#gem', '#gap-9');
    for(let i=1;i<missing;i++) {
      assert.equal(await page.locator('.gem-gate.unlocked').count(),0);
      assert.match(await page.locator('.gem-tally').textContent(),new RegExp((missing-i)+' more'));
      await page.press('#gap-'+(9-i),'Enter');
    }
    await snap('open');
    await next();
  }
  await snap('prediction');
  await choose(7);
  assert.equal(await page.locator('#gem').count(), 0);
  assert.equal(await page.locator('.gem-gap').count(),3);
  await snap('wrong');
  await choose(3);
  await click('#gap-8');
  await click('#gem');
  await click('#gem');
  await next();
  await choose(1);
  await click('#gem');
  await next();
  assert.equal(await page.locator('.egg-carton .given').count(),6);
  await snap('carton');
  await choose(4);
  for(let i=0;i<4;i++) await click('#gem');
  await next();
  assert.equal(await page.locator('.egg-carton .given').count(),5);
  await choose(5);
  for(let i=0;i<5;i++) await click('#gem');
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());
  await click('[data-action="next"]');
  await checkPartsWords(page);
  await click('[data-action="next"]');
  await checkWritingStudio(page, snap);
}

export async function checkWritingStudio(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const choose = n => click('#answer-' + n);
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
    assert.equal(await page.locator('.digit-model').count(),count===10?2:1);
    await click('[data-action="repeat-digit"]');
    if (count === 10) {
      await page.locator('.ten-model svg:nth-child(2) .pencil-tip').waitFor();
      await snap('write-ten');
    }
    await click('[data-action="guided"]');
    if (count===0) {
      await choose(2);
      assert.match(await page.locator('.feedback').innerText(),/empty/);
    }
    await choose(count);
    if (count === 10) {
      await draw(1,0);
      await draw(0,180);
    } else await draw(count);
    if (count===7 || count===10) {
      await click('[data-action="pause-writing"]');
      await snap('break'+count);
      if (count===7) {
        await page.reload();
        await click('[data-action="resume-missions"]');
        continue;
      }
    }
    await next();
  }
  let retry = false;
  for (const { count, activityType } of [...studio.check, studio.retry.find(t => t.count === 10), studio.retry.at(-1)]) {
    if (activityType==='star-card') {
      await page.dragAndDrop('#add-star','[data-basket="stars"]');
      if (!(await page.locator('.pill').innerText()).includes('Try another')) await click('#check-stars');
      for(let i=1;i<=count;i++) await click('#add-star');
      await click('[data-action="remove-star"]');
      await snap('star-card');
      await click('#check-stars');
      await next();
      continue;
    }
    assert.equal(await page.locator('.ten-frame .filled').count(), count);
    if (count === 10) {
      await draw(1,0,true);
      await click('#check-digit');
      if (!retry) {
        await page.reload();
        await click('[data-action="resume-missions"]');
        assert.equal(await page.locator('#locked-one').count(),1);
        await draw(7,0,true);
        await click('#check-digit');
        await snap('wrong-ten');
        await click('#clear-trace');
        await draw(7,0,true);
        await click('#check-digit');
        await click('[data-action="trace-again"]');
        await draw(0);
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
