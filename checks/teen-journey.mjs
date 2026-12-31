import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { teenBus, teenTrail } from '../src/curriculum/grade-1-maths/teen-journey.js';

export async function checkTeenJourney(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const choose = n => click('#answer-' + n);
  const blocked = async () => assert.equal(await page.locator('#continue').count(),0);
  for (const lesson of [teenBus,teenTrail]) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for (const [i,step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      if (['board13','trail20'].includes(step.scene)) await snap(step.scene);
    }
    await click('[data-action="guided"]');
    const retry = lesson === teenBus ? 2 : 1;
    for (const t of [...lesson.guided,...lesson.check,lesson.retry[retry]]) {
      if (t.mode === 'load') {
        if (t === teenBus.guided[0]) {
          await snap('bus');
          await page.dragAndDrop('#board-passenger','#seat-4');
          await click('#seat-0');
          await click('#check-bus');
          await blocked();
          await click('#undo-passenger');
        } else {
          for (let i=t.start;i<t.count;i++) await click('#board-passenger');
        }
        assert.equal(await page.locator('.aboard').count(),t.count);
        await click('#check-bus');
        if (t.after === 'hide') {
          assert.equal(await page.locator('.aboard').count(),10);
          if (t.count === 15) {
            await snap('hidden');
            await choose(4);
            await blocked();
          }
          await choose(t.count-10);
        }
        if (t.after === 'digits') {
          await choose(1);
          await choose(t.count-10);
        }
      } else if (t.mode === 'gap') {
        if (t === teenTrail.guided[0]) {
          await snap('pond');
          await page.dragAndDrop('#answer-18','[data-basket="stone"]');
        } else {
          if (t === teenTrail.check[1]) {
            await choose(16);
            await blocked();
          }
          await choose(t.count);
        }
      } else if (t.mode === 'order') {
        if (t.options.length === 5) await snap('order');
        for (const n of [...t.options].sort((a,b)=>a-b)) await choose(n);
      } else {
        await choose(19);
        await click('#seat-9');
        if (t === teenTrail.guided[3]) {
          await choose(1);
          await blocked();
        }
        await choose(2);
        await snap('twenty');
        await choose(0);
      }
      await click('#continue');
    }
    if (lesson === teenBus) await click('[data-action="next"]');
  }
  await checkProgress(page, 'M03', 2);
}
