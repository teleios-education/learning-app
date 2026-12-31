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
  await snap('demo');
  await play();
  await page.dragAndDrop('#serve-0', '[data-basket="2"]');
  await page.dragAndDrop('#serve-1', '[data-basket="2"]');
  assert.equal(await page.locator('.paired').count(), 1);
  await page.press('#serve-1', 'Enter');
  await snap('more');
  await click('#compare-0');
  await click('#more');
  await click('#check-pairs');
  await next();
  for (const [pairs, answer, fix, miss] of [[3,2], [3,0,'less'], [4,0,'more',true], [3,1,'more'], [2,2], [3,0,'more']]) {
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
      await build(word);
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
