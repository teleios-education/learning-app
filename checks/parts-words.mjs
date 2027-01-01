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
      if (step.scene.key === 'move') await snap(step.scene.key);
    }
    await click('[data-action="guided"]');
  }
  await learn(parts);
  const piece = side=>'[data-piece="'+side+'"]';
  const move = async (side,n)=>{
    for(let i=0;i<n;i++) await click(piece(side));
  };
  const check=()=>click('#check-parts');
  const completeSet=async total=>{
    assert.equal(await page.locator('.bond-total b').textContent(),String(total));
    await page.dragAndDrop(piece(0),'[data-basket="1"]');
    if (total===7) {
      await click('#swap-parts');
      await click('#swap-parts');
    }
    await move(0,total-1);
    assert.equal(await page.locator('.pair-book .bond-sum').count(),total+1);
    await next();
  };
  await completeSet(6);
  await choose(4);
  assert.equal(await page.locator('.parts-count span').count(),2);
  await choose(2);
  await click('[data-action="rest"]');
  assert.equal(await page.locator('#continue').textContent(),'Resume');
  await next();
  await completeSet(7);
  await choose(3);
  assert.ok(await page.locator('.parts-contrast').isVisible());
  await snap('prediction');
  await choose(4);
  await next();
  await completeSet(8);
  await move(1,5);
  await check();
  await choose(3);
  await next();
  await completeSet(9);
  await choose(6);
  await snap('count');
  await choose(3);
  await next();
  await move(0,5);
  await page.reload();
  await click('[data-action="resume-missions"]');
  assert.equal(await page.locator('.pair-book .bond-sum').count(),6);
  await snap('tenParts');
  await move(0,5);
  await next();
  await check();
  await move(0,5);
  await check();
  await next();
  await snap('cars');
  await move(1,4);
  await check();
  await choose(6);
  await next();
  // Revisit only the missed prediction, hidden part and empty plate.
  await choose(5);
  await next();
  await choose(6);
  await next();
  await move(0,3);
  await check();
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());
  await click('[data-action="next"]');
  await checkSeedWords(page,snap);
}

export async function checkSeedWords(page,snap=async()=>{}) {
  const click = selector => page.click(selector);
  const next = () => click('#continue');
  const choose = n => click('#answer-' + n);
  async function learn() {
    await click('[data-action="teach-next"]');
    await snap('copyEight');
    await click('[data-action="guided"]');
  }
  await learn();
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
      await learn();
      await snap('seeds');
    }
    assert.equal(await page.locator('.seed-tray span').count(),n);
    assert.equal(await page.locator('.word-read b').last().textContent(),word);
    await click('#hear-word');
    await click('#try-word');
    await choose(n);
    if (n === 8) await snap('eightTiles');
    await build(word);
    if (n === 6) {
      await click('#trace-word');
      await snap('traceSix');
      for (const letter of word) {
        const canvas = page.locator('.word-trace canvas');
        await canvas.scrollIntoViewIfNeeded();
        const box = await canvas.boundingBox();
        const strokes = await page.locator('.word-trace .pencil-line').evaluateAll(lines =>
          lines.map(line=>Array.from(line.points,p=>[p.x,p.y])));
        assert.ok(strokes.length);
        for (const stroke of strokes) {
          for (const [j,[x,y]] of stroke.entries()) {
            await page.mouse.move(box.x+box.width*(.25+x/200),box.y+box.height*y/100);
            if (!j) await page.mouse.down();
          }
          await page.mouse.up();
        }
      }
      assert.ok(await page.locator('.word-pad').isVisible());
      await click('#back-copy');
      await click('#copy-paper');
    }
    else await type(word);
    if (n === 8) {
      await type('eigt');
      assert.equal(await page.locator('.kept-letter').allTextContents().then(a=>a.join('')),'eigt');
      await snap('repairEight');
      await build('h');
      await build(word);
      await click('#check-word');
    } else await type(word);
    if (n === 7 || n === 9) await click('#pause-words');
    if (n === 10) {
      await page.locator('[data-seed="0"]').dragTo(page.locator('.seed-packet'));
      await click('#check-seeds');
      for (let i=1;i<=8;i++) await click('[data-seed="'+i+'"]');
      await click('#check-seeds');
      await click('#undo-seed');
      await snap('packet');
      await click('#check-seeds');
      await click('[data-label="nine"]');
      await page.locator('[data-label="eight"]').dragTo(page.locator('.seed-packet'));
    }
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
      assert.equal(await page.locator('.kept-letter').count(),4);
      await build('e');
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
