import assert from 'node:assert/strict';
import { patterns,hundred } from '../src/curriculum/grade-1-maths/number-paths.js';

async function learn(page,lesson,snap) {
  assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
  for(const [i,t] of lesson.teaching.entries()) {
    if(i) await page.click('[data-action="teach-next"]');
    await snap('bridge-'+t.scene);
  }
  await page.click('[data-action="teach-replay"]');
  for(let i=1;i<lesson.teaching.length;i++) await page.click('[data-action="teach-next"]');
  await page.click('[data-action="guided"]');
}

export async function checkPatterns(page,snap=async()=>{}) {
  await learn(page,patterns,snap);
  const click=s=>page.click(s);
  const pick=n=>click('#answer-'+n);
  for(const t of [...patterns.guided,...patterns.check,patterns.retry[1]]) {
    if(t.core) {
      const tile='#tile-'+t.core.at(-1);
      if(t===patterns.guided[0]) await page.dragAndDrop(tile,'[data-basket="gap"]');
      else await page.press(tile,'Enter');
    } else {
      if(t.start===12) {
        await pick(5);
        assert.match(await page.locator('.feedback').innerText(),/Count on/);
        assert.equal(await page.locator('.puzzle-path').innerText().then(s=>s.split('?').length-1),1);
        await snap('wrong-jump');
      }
      await pick(t.jump);
      if(t.start===12) await snap('gap12');
      const n=t.start+2*t.jump;
      if(t.build) {
        await page.dragAndDrop('#answer-'+n,'[data-basket="gap"]');
        const start=t.start===12?6:1;
        await pick(start);
        if(await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#answer-'+(start+2));
        else await pick(start+2);
        await snap('own-path');
        await pick(start+4);
      } else await pick(n);
    }
    await click('#continue');
  }
  assert.equal(await page.locator('#unit-progress').textContent(),'9 / 13 done');
}

export async function checkHundred(page,snap=async()=>{}) {
  await learn(page,hundred,snap);
  const click=s=>page.click(s);
  const write=async n=>{
    await page.fill('#number-response',String(n));
    await page.press('#number-response','Enter');
  };
  for (const t of [...hundred.guided,...hundred.check,hundred.retry[0],hundred.retry[6]]) {
    const {number,kind,path}=t;
    if (kind==='chart') {
      assert.equal(await page.locator('.hundred-chart span').count(),100);
      assert.equal(await page.locator('.chart-target').innerText(),'?');
      await snap('chart-'+number);
      await write(number);
    } else if (kind==='read') {
      if(number===13) {
        await click('#read-word-30');
        assert.match(await page.locator('.feedback').innerText(),/teen/);
      }
      await click('#read-word-'+number);
    } else if(kind==='make-hundred') {
      assert.equal(await page.locator('.stick-drop i').count(),99);
      await page.dragAndDrop('#add-stick','[data-basket="add"]');
      assert.equal(await page.locator('.stick-drop i').count(),100);
      await click('#answer-100');
    } else if(kind==='dictation') {
      if (number===100 && !t.delivery) await write(10);
      await snap('dictate-'+number);
      if(!await page.locator('.dictation-clue details').evaluate(el=>el.open)) await click('.dictation-clue summary');
      await write(number);
    } else {
      await snap('walk-'+path[0]);
      for (const n of path.slice(1)) await write(n);
    }
    await click('#continue');
  }
  assert.equal(await page.locator('#unit-progress').textContent(),'10 / 13 done');
}

export async function checkBridges(page,snap) {
  await checkPatterns(page,snap);
  await page.click('[data-action="next"]');
  await checkHundred(page,snap);
  await page.reload();
  await page.click('#my-lessons');
  await page.click('#trail [data-lesson="30"]');
  await page.reload();
  await page.locator('#activity-title').filter({hasText:patterns.title}).waitFor();
}
