import assert from 'node:assert/strict';
import { countGroups, muffins } from '../src/curriculum/grade-1-maths/group-counting.js';

export async function checkGroupCounting(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const number = n => click('#answer-'+n);
  const next = () => click('#continue');
  const sum = (g,s) => click('[data-sum="'+Array(g).fill(s).join(' + ')+'"]');
  async function learn(lesson) {
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(const [i,t] of lesson.teaching.entries()) {
      if(i) await click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(t.text));
      await snap(t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  async function bags(n) {
    await number(n);
    await snap('bags'+n);
    await page.dragAndDrop('[data-button]','[data-bag="0"]');
    for(let i=1;i<n;i++) await click('[data-bag="'+i+'"]');
    await number(n);
    await next();
  }
  await learn(countGroups);
  await number(8);
  for(const {groups,size} of countGroups.guided.slice(0,3)) {
    await page.press('#gc-group-0','Enter');
    for(let i=1;i<groups;i++) await click('#gc-group-'+i);
    await snap('sum'+size);
    await sum(groups,size);
    await next();
  }
  await bags(10);
  for(const {groups,size} of countGroups.check.slice(0,3)) {
    if(size===5) await sum(1,5);
    await sum(groups,size);
    await number(groups*size);
    await next();
  }
  await bags(9);
  await sum(4,5);
  await number(20);
  await next();
  await click('[data-action="next"]');
  await learn(muffins);
  await snap('fill');
  await page.dragAndDrop('[data-cake]','#gc-hole-1');
  if (await page.evaluate(() => navigator.maxTouchPoints)) await page.tap('#gc-hole-8');
  else await click('#gc-hole-8');
  for(const [g,s] of [[2,5],[4,2],[4,9],[3,8]]) {
    const draw = n => click('[data-end="'+n+'"]');
    await snap('drawing'+s);
    for(let i=0;i<g;i++) await draw(s);
    await click('[data-undo]');
    await draw(s);
    await click('[data-check]');
    await sum(g,s);
    await number(g*s);
    await click('[data-turn]');
    await snap('turned'+s);
    assert.equal(await page.locator('.gc-row').count(),s);
    if(s===9) await number(8);
    await number(s);
    await number(g*s);
    await next();
    if(s===5) {
      await click('[data-turn]');
      await number(6);
      await number(24);
      await number(28);
      await next();
    }
  }
  assert.equal(await page.textContent('#unit-progress'),'4 / 14 done');
}
