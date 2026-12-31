import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { matchGroups, doubleTrouble } from '../src/curriculum/grade-1-maths/equal-groups.js';

export async function checkEqualGroups(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const group = i => '#eg-group-' + i;
  const drag = (i,j) => page.dragAndDrop(group(i),group(j));
  async function learn(lesson) {
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(const [index,step] of lesson.teaching.entries()) {
      if(index) await click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(step.text));
      await snap(step.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  async function wings(n) {
    await click('#eg-'+2*n);
    await page.dragAndDrop('#eg-add',group(1));
    await click('[data-undo]');
    for(let i=0;i<n;i++) await click(group(1));
    await snap('spots'+n);
    await click('[data-check]');
    await next();
  }
  await learn(matchGroups);
  await click('#eg-yes');
  await next();
  await page.dragAndDrop('#eg-add',group(0));
  for (const i of [1,1,2]) await click(group(i));
  await snap('nests');
  await click('[data-check]');
  await next();
  await drag(2,1);
  await next();
  await click('#eg-no');
  await next();
  await drag(0,1);
  assert.equal(await page.locator('#continue').count(),0);
  await page.press(group(1),'Enter');
  await page.press(group(0),'Enter');
  await next();
  await drag(0,1);
  await next();
  await click('[data-action="next"]');
  await learn(doubleTrouble);
  await drag(1,0);
  await click('#eg-different');
  await next();
  await wings(4);
  await click('#eg-5');
  await wings(5);
  await click(group(1));
  await click(group(0));
  await click('#eg-different');
  await next();
  await wings(2);
  await checkProgress(page, 'M07', 2);
}
