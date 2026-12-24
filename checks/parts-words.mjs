import assert from 'node:assert/strict';
import { parts, seedWords } from '../src/curriculum/grade-1-maths/parts-words.js';

export async function checkPartsWords(page, snap = async () => {}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const choose = n => click('#answer-' + n);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(), lesson.title);
    for (const [i,step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      if (step.scene.key === 'move8' || step.scene.key === 'copyEight') await snap(step.scene.key);
    }
    await click('[data-action="guided"]');
  }
  await learn(parts);
  await choose(3);
  assert.equal(await page.locator('#continue').count(),0);
  await choose(4);
  await next();
  for (const n of [6,8,9,10]) {
    if (n === 8) {
      await page.reload();
      await learn(parts);
    }
    assert.equal(await page.locator('.bond-total b').textContent(),String(n));
    await page.dragAndDrop('[data-piece="0"]','[data-basket="1"]');
    if (n === 10) await snap('tenParts');
    for (let i=1;i<n;i++) await click('[data-piece="0"]');
    assert.equal(await page.locator('.pair-book .bond-sum').count(),n+1);
    await next();
  }
  await choose(2);
  await next();
  await click('[data-piece="1"]');
  await click('#check-parts');
  await next();
  await click('#swap-parts');
  for (let i=0;i<6;i++) await click('[data-piece="1"]');
  await snap('sevenPairs');
  await next();
  await choose(6);
  await choose(3);
  await next();
  await click('#check-parts');
  for (let i=0;i<5;i++) await click('[data-piece="0"]');
  await click('#check-parts');
  await next();
  await choose(6);
  await next();
  for (let i=0;i<3;i++) await click('[data-piece="0"]');
  await click('#check-parts');
  await next();
  await click('[data-action="next"]');
  await learn(seedWords);
  async function build(word) {
    for (const [i,l] of [...word].entries()) {
      const tile = page.locator('.letter-bank button:enabled').filter({ hasText:l }).first();
      if (i === 0) await tile.dragTo(page.locator('.letter-slots'));
      else await tile.click();
    }
  }
  const type = async word => {
    await page.fill('#write-word',word);
    await page.press('#write-word','Enter');
  };
  for (const {n, word} of seedWords.cards) {
    if (n === 8) {
      await page.reload();
      await learn(seedWords);
      await snap('seeds');
    }
    assert.equal(await page.locator('.seed-tray span').count(),n);
    await choose(n);
    if (n === 8) await snap('eightTiles');
    await build(word);
    if (n === 6) await click('#copy-paper');
    else await type(word);
    if (n === 8) {
      await type('eigt');
      await build(word);
      await build(word);
      await click('#check-word');
    } else await type(word);
    await next();
  }
  const names = seedWords.cards.map(c => c.word);
  for (let i=0;i<5;i++) {
    const n = Number(await page.locator('.label-digit').textContent());
    if (n === 8) await page.locator('.word-choice').filter({hasNotText:'eight'}).first().click();
    await click('[data-word="'+names[n-6]+'"]');
    await next();
  }
  for (let i=0;i<5;i++) {
    const word = await page.locator('.label-model').textContent();
    await choose(names.indexOf(word)+6);
    await next();
  }
  for (const word of ['six','seven','nine']) {
    await click('#listen-word');
    if (word === 'seven') {
      await type('sevn');
      await build(word);
      await click('#listen-word');
    }
    await type(word);
    await next();
  }
  assert.equal(await page.locator('.label-digit').textContent(),'8');
  await click('[data-word="eight"]');
  await next();
  await build('seven');
  await click('#listen-word');
  await type('seven');
  assert.match(await page.locator('.label-shop').textContent(),/Reading 10 of 10 · Spelling 3 of 3/);
  await next();
}
