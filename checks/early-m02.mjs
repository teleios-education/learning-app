import assert from 'node:assert/strict';

export async function checkEarlyM02(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const teach = () => click('[data-action="teach-next"]');
  const play = () => click('[data-action="guided"]');
  const choose = n => click('#answer-' + n);
  assert.equal(await page.locator('#activity-title').textContent(), 'The Empty Nest');
  await click('[data-action="teach-repeat"]');
  assert.equal(await page.locator('.nest .still-egg').count(),3);
  for (const n of [2,1,0]) {
    await page.locator('.zero-count [aria-current]').filter({hasText:String(n)}).waitFor({timeout:8000});
    assert.equal(await page.locator('.egg-basket .still-egg').count(),3-n);
  }
  await teach();
  await snap('empty');
  await teach();
  await page.locator('.nest .still-egg').waitFor();
  await play();
  await page.dragAndDrop('#egg-0', '[data-basket="egg-storage"]');
  await choose(1);
  assert.ok(await page.locator('.zero-focus .nest').isVisible());
  await choose(0);
  await page.dragAndDrop('#egg-0', '[data-basket="home"]');
  await choose(1);
  await next();
  for (const n of [2,1,0]) {
    assert.equal(await page.locator('.zero-count [aria-current]').textContent(), String(n));
    if (n) await click('#move-0');
  }
  await next();
  assert.equal(await page.locator('#instruction').textContent(),'Which bowl has zero apples?');
  await snap('bowl');
  await click('#group-0');
  assert.equal(await page.locator('#continue').count(), 0);
  await click('#group-1');
  await next();
  await snap('pond');
  await page.dragAndDrop('#move-0', '[data-basket=away]');
  await page.press('#move-0','Enter');
  await click('#move-0');
  await choose(1);
  await choose(0);
  await next();
  await page.dragAndDrop('#move-0', '[data-basket=home]');
  await choose(1);
  await next();
  assert.equal(await page.locator('.choices button').count(),4);
  await choose(2);
  assert.ok(await page.locator('.look-basket.zero-focus').isVisible());
  await choose(0);
  await next();
  await click('#group-0');
  await next();
  await click('#move-0');
  await click('#move-0');
  await choose(0);
  await next();
  assert.equal(await page.locator('#instruction').textContent(),'How many eggs are in the nest?');
  await choose(0);
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());
  await click('[data-action="next"]');
  assert.equal(await page.locator('#activity-title').textContent(), 'Six, Seven, Eight, Nine!');
  for (const [i, total] of [5,6,7,8,9,7].entries()) {
    if (i) await teach();
    assert.equal(await page.locator('.parcel-row .loaded').count(), total);
    if (i === 5) {
      await click('[data-action="teach-repeat"]');
      await snap('seven');
    }
  }
  await play();
  await page.dragAndDrop('#add-piece', '#slot-0-4');
  await page.press('#slot-0-0', 'Enter');
  for (let i=0;i<3;i++) await click('#add-piece');
  await snap('pack');
  const check = () => click('#check-frame');
  const add = async n => { for(let i=0;i<n;i++) await click('#add-piece'); };
  await add(2);
  await check();
  assert.match(await page.locator('.feedback').textContent(),/packed 7 parcels/);
  await click('#undo-piece');
  await check();
  for (const n of [7,8,9]) {
    assert.match(await page.locator('#instruction').textContent(),new RegExp('Make '+n));
    await add(1);
    await check();
  }
  await next();
  await page.dragAndDrop('#slot-0-1', '[data-basket="row-1"]');
  await check();
  await choose(8);
  await choose(7);
  assert.deepEqual(await page.locator('.parcel-compare .parcel-parts').allTextContents(),['5 and 2 make 7','4 and 3 make 7']);
  await next();
  await check();
  assert.equal(await page.locator('[data-spot]').count(),1);
  assert.equal(await page.locator('#continue').count(),0);
  await click('#slot-1-3');
  await check();
  await next();
  await add(3);
  await check();
  await next();
  await check();
  assert.equal(await page.locator('#continue').count(),0);
  await click('#slot-0-4');
  await check();
  await snap('total');
  await choose(8);
  await next();
  await add(2);
  await check();
  await next();
  await add(4);
  await check();
  await next();
  await add(2);
  await check();
  await next();
  await click('#slot-0-2');
  await check();
  await choose(7);
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());
}
