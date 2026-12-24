import assert from 'node:assert/strict';
import { adventure, mail } from '../src/curriculum/grade-1-maths/m03.js';

async function learn(page, lesson, snap) {
  assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
  for (const [i,step] of lesson.teaching.entries()) {
    if (i) await page.click('[data-action="teach-next"]');
    if (['return',13].includes(step.scene)) await snap('demo'+step.scene);
  }
  await page.click('[data-action="guided"]');
}

export async function checkLine(page,snap=async()=>{}) {
  await learn(page,adventure,snap);
  const choose = n => page.click('#answer-'+n);
  for (const t of [...adventure.guided,...adventure.check,adventure.retry[1]]) {
    assert.equal(await page.locator('.line-guide li').count(),20);
    if (t.walk) {
      if (t.start===20) {
        await choose(18);
        assert.equal(await page.locator('.hop-route b').count(),1);
      }
      for (let n=t.start-1;n>=t.end;n--) await choose(n);
      assert.equal(await page.locator('.hop-route b').last().textContent(),String(t.end));
    } else if (t.path) {
      if (t.count===17) {
        await snap('missing');
        await choose(19);
        assert.equal(await page.locator('#continue').count(),0);
      }
      await page.dragAndDrop('#answer-'+t.count,'[data-basket="next-stone"]');
      assert.match(await page.locator('.path-stones .landed').textContent(),new RegExp(t.count));
    } else {
      if (t===adventure.guided[0]) {
        await snap('sort');
        await choose(12);
        assert.match(await page.locator('.feedback').textContent(),/number buttons below the stones/);
      }
      if (t===adventure.guided[2]) {
        await choose(11);
        assert.match(await page.locator('.feedback').textContent(),/house numbers below/);
      }
      const sorted = [...t.options].sort((a,b)=>a-b);
      for (const [i,n] of sorted.entries()) {
        if (i===0) await page.dragAndDrop('#answer-'+n,'[data-basket="next-stone"]');
        else await choose(n);
        assert.equal(await page.locator('#answer-'+n).count(),0);
      }
      if (t.delivery) assert.match(await page.locator('.delivery-number-path .landed').textContent(),/🤖/);
    }
    await page.click('#continue');
  }
  assert.equal(await page.locator('#unit-progress').textContent(),'5 / 6 done');
}

export async function checkMail(page,snap=async()=>{}) {
  const click = selector => page.click(selector);
  async function type(value) {
    await page.fill('#write-word',String(value));
    await page.press('#write-word','Enter');
  }
  async function build(word) {
    for (const [i,l] of [...word].entries()) {
      const tile = page.locator('.letter-bank button:enabled').filter({hasText:l}).first();
      if (!i && word==='one') await tile.dragTo(page.locator('.letter-slots'));
      else await tile.click();
    }
  }
  await learn(page,mail,snap);
  await click('.number-writing-guide summary');
  assert.equal(await page.locator('.number-writing-guide dd').count(),20);
  await click('.number-writing-guide summary');
  for (const {n,word} of mail.cards) {
    if (n===6) {
      await page.reload();
      await learn(page,mail,snap);
    }
    assert.equal(await page.locator('.bead').count(),n);
    if (n===14) {
      await snap('fourteen');
      await type(4);
      assert.equal(await page.locator('.bead').count(),14);
    }
    await type(n);
    if (n===17) await snap('long');
    await build(word);
    if (n===5) await click('#copy-paper');
    else await type(word);
    await type(word);
    await click('#continue');
  }
  for (const t of [...mail.check,mail.retry[5],mail.retry[7]]) {
    if (t.skill==='number') await click('#answer-'+t.n);
    if (t.skill==='spell') {
      if (t.n===13) {
        if (!t.rebuild) await type('thirten');
        await build(t.word);
        assert.equal(await page.locator('.label-model').count(),0);
      }
      assert.equal(await page.locator('#instruction').textContent(),'Write '+t.n+' in words.');
      await type(t.word);
    }
    if (t.skill==='figure') {
      if (t.n===19) {
        await type(91);
        assert.equal(await page.locator('#continue').count(),0);
      }
      await type(t.n);
    }
    await click('#continue');
  }
  assert.equal(await page.locator('#unit-progress').textContent(),'6 / 6 done');
}
