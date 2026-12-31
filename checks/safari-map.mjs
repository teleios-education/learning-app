import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { shapeSafari, robotMap } from '../src/curriculum/grade-1-maths/safari-map.js';

export async function checkSafariMap(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const answer = i => click('#answer-' + i);
  const next = () => click('#continue');
  async function learn(lesson) {
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for (const [i,step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(step.text));
      await snap(step.scene);
    }
    await click('[data-action="teach-replay"]');
    for (let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  await learn(shapeSafari);
  for (const t of [...shapeSafari.guided,...shapeSafari.check,shapeSafari.retry[0]]) {
    if (t.face) {
      if (t === shapeSafari.guided[0]) await page.dragAndDrop('#sf-trace','.sf-paper');
      else await click('#sf-trace');
      assert.equal(await page.locator('.sf-paper svg').count(),1);
    }
    await snap(t.object || 'find-' + t.shape);
    const correct = t.right ?? t.options.indexOf(t.shape);
    if (t === shapeSafari.check[0]) await answer(0);
    if (t.kind === 'find') await page.dragAndDrop('#answer-' + correct,'.sf-star');
    else await page.press('#answer-' + correct, 'Enter');
    await next();
  }
  await click('[data-action="next"]');
  await learn(robotMap);
  for (const t of [...robotMap.guided,...robotMap.check,robotMap.retry[0],robotMap.retry[4]]) {
    await snap(t.kind + (t.origin ?? t.unit.join('')));
    if (t.kind === 'pattern') {
      if (t === robotMap.check[0]) await answer(1);
      const i = t.options.indexOf(t.unit.at(-1));
      await page.dragAndDrop('#answer-' + i,'[data-basket="pattern"]');
    } else if (t.kind === 'position') await answer(t.right);
    else if (t.kind === 'turn') {
      if (t === robotMap.check[4]) await click('#robot-left');
      await click(t.facing === 'up' ? '#robot-right' : '#robot-down');
      assert.equal(await page.locator('[data-basket="' + t.origin + '"] [data-robot]').count(),1);
      await page.dragAndDrop('[data-robot]', '.hm-goal');
    } else {
      for (const move of t.moves) await click('#robot-' + move);
    }
    await next();
  }
  await checkProgress(page, 'M08', 6);
  assert.match(await page.textContent('#instruction'), /Next up: Measuring length, weight and how much fits/);
}
