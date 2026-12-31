import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { dragonTail, heavyLightFull } from '../src/curriculum/grade-1-maths/first-measures.js';

export async function checkFirstMeasures(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const answer = n => click('#answer-' + n);
  async function learn(lesson) {
    assert.equal(await page.textContent('#activity-title'), lesson.title);
    for (const [i, step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(step.text));
      await snap(step.scene);
    }
    await click('[data-action="teach-replay"]');
    for (let i = 1; i < lesson.teaching.length; i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }

  await learn(dragonTail);
  for (const t of [...dragonTail.guided, ...dragonTail.check, dragonTail.retry[2]]) {
    const { kind, sizes, distance } = t;
    const order = sizes.map((_, i) => i).sort((a,b) => sizes[a] - sizes[b]);
    if (kind === 'measure') {
      await page.dragAndDrop('#lay-block', '.fm-track');
      for (let i = 1; i < sizes[0]; i++) await page.press('#lay-block', 'Enter');
      await snap(t.item);
      await answer(sizes[0]);
    } else if (kind === 'order') {
      await answer(order[0]);
      if (t === dragonTail.check[2]) {
        await answer(order[2]);
        assert.ok(await page.isDisabled('#answer-' + order[0]));
      }
      await snap(t.item + sizes.join(''));
      await answer(order[1]);
      await answer(order[2]);
    } else if (kind === 'river') {
      await answer(sizes.indexOf(distance));
    } else {
      if (kind === 'longer') await page.dragAndDrop('.fm-Red .fm-piece', '.fm-track', { targetPosition: { x: 5, y: 30 } });
      else await click('#align');
      await answer(kind === 'longer' ? order[1] : order[0]);
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(heavyLightFull);
  for (const t of [...heavyLightFull.guided, ...heavyLightFull.check, heavyLightFull.retry[2]]) {
    const { kind, objects } = t;
    const larger = kind === 'heavier' || kind === 'holds more';
    const right = (objects[0][2] > objects[1][2]) === larger ? 0 : 1;
    await click('#guess-' + (1 - right));
    if (kind.startsWith('holds')) {
      for (const [i, object] of objects.entries()) {
        await page.dragAndDrop('#pour', '.fm-vessel.filling');
        for (let j = 1; j < object[2]; j++) await click('#pour');
        assert.equal(await page.locator('.fm-jug').nth(i).locator('.water').count(), object[2]);
      }
    } else await click('#weigh');
    await snap(objects[0][1]);
    if (t === heavyLightFull.check[2]) await answer(1 - right);
    await answer(right);
    await click('#continue');
  }
  await checkProgress(page, 'M08', 2);
}
