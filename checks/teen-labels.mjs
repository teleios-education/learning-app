import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { teenWords, compareGroups } from '../src/curriculum/grade-1-maths/teen-labels.js';

export async function checkTeenLabels(page,snap=async()=>{}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const choose = n => click('#answer-'+n);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    for (const [i,step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      if (['bundle','pair-two'].includes(step.scene)) await snap(step.scene);
    }
    await click('[data-action="guided"]');
  }
  async function build(word) {
    for (const [i,l] of [...word].entries()) {
      const tile = page.locator('.letter-bank button:enabled').filter({hasText:l}).first();
      if (!i && word === 'eleven') await tile.dragTo(page.locator('.letter-slots'));
      else await tile.click();
    }
  }
  async function type(word) {
    await page.fill('#write-word',word);
    await page.press('#write-word','Enter');
  }
  await learn(teenWords);
  for (const {n,word} of teenWords.cards) {
    if (n === 13) {
      await page.reload();
      await learn(teenWords);
    }
    assert.equal(await page.locator('.label-sticks i').count(),n);
    if (n === 18) await snap('eighteen');
    await choose(n);
    if (n === 17) await snap('seventeen');
    await build(word);
    await type(word);
    await type(word);
    await next();
  }
  for (let i=0;i<10;i++) {
    const word = await page.locator('.label-model').textContent();
    const card = teenWords.cards.find(c=>c.word===word);
    if (card.n === 13) await page.locator('[data-answer]:not(#answer-13)').first().click();
    await choose(card.n);
    await next();
  }
  for (const word of ['twelve','fourteen','eighteen']) {
    await click('#listen-word');
    if (word === 'fourteen') {
      await type('forteen');
      await build(word);
      await click('#listen-word');
    }
    await type(word);
    await next();
  }
  assert.equal(await page.locator('.label-model').textContent(),'thirteen');
  await choose(13);
  await next();
  await build('fourteen');
  await click('#listen-word');
  await type('fourteen');
  assert.match(await page.locator('.label-shop').textContent(),/Reading 10 of 10 · Spelling 3 of 3/);
  await next();
  await click('[data-action="next"]');
  await learn(compareGroups);
  for (const t of [...compareGroups.guided,...compareGroups.check,compareGroups.retry[0]]) {
    if (t.places === 9) await snap('plates');
    for (let i=0;i<Math.min(t.places,t.items);i++) {
      if (i===0) await page.dragAndDrop('#serve-0','[data-basket="0"]');
      else await click('#serve-'+i);
    }
    const gap = Math.abs(t.places-t.items);
    const answer = !gap ? 2 : Number((t.places>t.items) !== (t.question==='more'));
    await click('#compare-'+answer);
    if (gap) {
      if (t.places === 9) {
        await snap('difference');
        await click('#gap-1');
        assert.equal(await page.locator('#more').count(),0);
      }
      await click('#gap-'+gap);
      for (let i=0;i<gap;i++) await click(t.places>t.items?'#more':'#less');
      await click('#check-pairs');
    }
    await next();
  }
  await checkProgress(page, 'M03', 4);
}
