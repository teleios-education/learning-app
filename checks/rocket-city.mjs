import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { rocket,city } from '../src/curriculum/grade-1-maths/rocket-city.js';

export async function checkRocketCity(page,snap=async()=>{}) {
  const click=s=>page.click(s);
  const pick=n=>click('#answer-'+n);
  async function learn(lesson) {
    assert.equal(await page.locator('#activity-title').textContent(),lesson.title);
    const next=()=>click('[data-action="teach-next"]');
    for (const [i,t] of lesson.teaching.entries()) {
      if(i) await next();
      if(['five','forward10','build','open','digits','town'].includes(t.scene)) await snap('demo-'+t.scene);
    }
    await click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++) await next();
    await click('[data-action="guided"]');
  }
  await learn(rocket);
  for(const t of [...rocket.guided,...rocket.check,rocket.retry[1]]) {
    if(t===rocket.check[1]) {
      await pick(35);
      assert.match(await page.locator('.feedback').innerText(),/Take away/);
      await snap('return5');
    }
    for(let i=1;i<=t.hops;i++) {
      const n=t.from+i*t.step;
      if(t===rocket.guided[0]) await page.dragAndDrop('#answer-'+n,'[data-basket="star"]');
      else if(i===3 && await page.evaluate(()=>navigator.maxTouchPoints)) await page.tap('#answer-'+n);
      else if(i===2) await page.press('#answer-'+n,'Enter');
      else await pick(n);
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(city);
  for(const t of [...city.guided,...city.check,city.retry[0]]) {
    const {count,kind,start}=t;
    if(kind!=='tie') {
      if (t===city.guided[0]) {
        await page.dragAndDrop('#add-10','[data-basket="pieces"]');
        await click('[data-change="-10"]');
        await click('#check-city');
        assert.match(await page.locator('.feedback').innerText(),/have 0/);
      }
      for(let i=start/10;i<Math.floor(count/10);i++) await click('#add-10');
      for(let i=0;i<count%10;i++) await click('#add-1');
      if([46,78,100,57].includes(count)) await snap('build'+count);
      await click('#check-city');
      if(kind==='sticks'||kind==='trade') {
        await page.dragAndDrop('#answer-'+Math.floor(count/10),'.city-digits');
        await pick(count%10);
      }
    }
    if(kind==='trade'||kind==='tie') {
      await click('#exchange');
      assert.equal(await page.locator('.builder .street-sticks i').count(),count);
      if(count===46) {
        await snap('loose46');
        await pick(6);
        assert.match(await page.locator('.feedback').innerText(),/without a band/);
      }
      await pick(count%10+(kind==='tie'?0:10));
      if(count===46) {
        await pick(36);
        await snap('prove46');
      }
      await pick(count);
      if (count===23) {
        await click('#exchange');
        await pick(3);
        await pick(23);
      }
    }
    await click('#continue');
  }
  await checkProgress(page, 'M04', 8);
  await page.reload();
  await click('#activity-position');
  await click('#trail [data-lesson="28"]');
  await page.reload();
  await page.locator('#activity-title').filter({hasText:rocket.title}).waitFor();
}
