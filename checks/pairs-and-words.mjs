import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';

export async function checkPairsAndWords(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const teach = () => click('[data-action="teach-next"]');
  const play = () => click('[data-action="guided"]');
  assert.equal(await page.locator('#activity-title').textContent(), 'Pair and compare');
  await teach();
  assert.equal(await page.locator('.paired').count(), 3);
  await teach();
  await teach();
  await click('[data-action="teach-repeat"]');
  assert.equal(await page.locator('.fruit-line span').count(),7);
  await snap('demo');
  await play();
  await page.dragAndDrop('#serve-0', '[data-basket="2"]');
  await page.dragAndDrop('#serve-1', '[data-basket="2"]');
  assert.equal(await page.locator('.paired').count(), 1);
  await page.press('#serve-1', 'Enter');
  await snap('more');
  await click('#compare-1');
  assert.match(await page.locator('.feedback').textContent(),/One doll has no cup/);
  await click('#compare-0');
  await click('#more');
  await click('#check-pairs');
  await next();
  for (const [pairs, answer, fix, miss] of [[3,2], [3,0,'less'], [4,0,'more',true], [3,0,'less'], [2,2]]) {
    for (let i = 0; i < pairs; i++) await click('#serve-' + i);
    if (miss) {
      await click('#compare-2');
      assert.equal(await page.locator('#continue').count(), 0);
    }
    await click('#compare-' + answer);
    if (fix) {
      if (miss) {
        await click('#check-pairs');
        assert.equal(await page.locator('#continue').count(), 0);
        await snap('fix');
      }
      await click('#' + fix);
      await click('#check-pairs');
    }
    await next();
  }
  assert.equal(await page.locator('.fruit-rows.aligned').count(),0);
  await click('#compare-0');
  assert.equal(await page.locator('.fruit-rows.aligned').count(),1);
  await click('#compare-1');
  await next();
  for (let i=0; i<3; i++) await click('#serve-'+i);
  await click('#compare-1');
  await click('#more');
  await click('#check-pairs');
  await next();
  // Only the missed spoon comparison and fruit rows return.
  for (let i=0;i<3;i++) await click('#serve-'+i);
  await click('#compare-0');
  await click('#more');
  await click('#check-pairs');
  await next();
  await click('#compare-0');
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());
  await click('[data-action="next"]');
  const words = ['one','two','three','four','five'];
  const build = async word => {
    for (const [i, l] of [...word].entries()) {
      const tile = page.locator('.letter-bank button:enabled').filter({ hasText: l }).first();
      if (i === 0) await tile.dragTo(page.locator('.letter-slots'));
      else await tile.click();
    }
  };
  await teach();
  await play();
  for (const [i, word] of words.entries()) {
    if (i === 2) {
      await page.reload();
      await teach();
      await play();
    }
    assert.equal(await page.locator('.label-model').textContent(), word);
    await click('#hear-word');
    await click('#try-word');
    await click('#answer-' + (i + 1));
    if (i === 2) await snap('letters');
    await build(word);
    if (i === 0) await click('#copy-paper');
    else {
      await page.fill('#write-word', word);
      await click('#check-word');
    }
    assert.equal(await page.locator('.label-model').count(), 0);
    if (i === 3) await build(word);
    else await page.fill('#write-word', word);
    await click('#check-word');
    if (i === 1) {
      await click('#pause-words');
      assert.equal(await page.locator('#continue').textContent(),'Resume');
    }
    if (i === 4) {
      await click('[data-label="two"]');
      await page.dragAndDrop('[data-label="three"]','[data-basket="fruit"]');
      await click('#check-fruit');
      await page.dragAndDrop('[data-fruit="0"]','[data-basket="fruit"]');
      for (let j=1;j<=4;j++) await click('[data-fruit="'+j+'"]');
      await click('#check-fruit');
      await click('#undo-fruit');
      await click('#check-fruit');
    }
    await next();
  }
  const seen = new Set();
  for (let i = 0; i < 5; i++) {
    const n = Number(await page.locator('.label-digit').textContent());
    seen.add(n);
    const word = words[n - 1];
    if (n === 4) await page.locator('.word-choice').filter({ hasNotText: word }).first().click();
    await click('[data-word="' + word + '"]');
    await next();
  }
  assert.equal(seen.size, 5);
  for (const word of ['three', 'five']) {
    await click('#listen-word');
    if (word === 'three') {
      await snap('spell');
      await page.fill('#write-word', 'tree');
      await click('#check-word');
      assert.equal(await page.locator('.kept-letter').allTextContents().then(ls=>ls.join('')), 'tree');
      await build('h');
      await click('#listen-word');
    }
    await page.fill('#write-word', word);
    await click('#check-word');
    await next();
  }
  await click('[data-word="four"]');
  await next();
  await build('three');
  await click('#listen-word');
  await build('three');
  await click('#check-word');
  assert.match(await page.locator('.label-shop').textContent(), /Reading 5 of 5 · Spelling 2 of 2/);
  await next();
  await checkProgress(page, 'M01', 7);
  assert.ok(await page.locator('.card.complete').isVisible());
}
