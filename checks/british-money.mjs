import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { m12 } from '../src/curriculum/grade-1-maths/m12.js';

export async function checkBritishMoney(page, alreadyOpen = false) {
  const act = name => page.click('[data-action="' + name + '"]');
  const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  for (const lesson of m12) {
    if (!alreadyOpen || lesson !== m12[0]) await act('next');
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for (const [i, step] of lesson.teaching.entries()) {
      if (i) await act('teach-next');
      await fit();
      if (step.scene.reveal) {
        await act('show-money');
        assert.equal(await page.getAttribute('.gb-match','data-money'),step.scene.reveal);
        await act('teach-replay');
        await act('teach-next');
      }
    }
    await act('guided');
    for (const q of [...lesson.guided,...lesson.check,lesson.retry[0]]) {
      assert.equal(await page.textContent('#instruction'),q.prompt);
      await fit();
      if (q === lesson.check[0]) {
        await page.click('#answer-' + q.choices.findIndex(v=>v!==q.value));
        assert.ok(await page.textContent('.feedback'));
        assert.equal(await page.locator('#continue').count(),0);
      }
      await page.getByRole('button',{name:q.value,exact:true}).press('Enter');
      await act('continue');
    }
    console.log('Passed ' + lesson.title);
  }
  await checkProgress(page, 'M12', 3);
  assert.match(await page.textContent('#instruction'),/Next up: Flat and solid shapes/);
}
