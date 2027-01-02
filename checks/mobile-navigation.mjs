import assert from 'node:assert/strict';
import { seedTestLearner } from './account-preview.mjs';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';

export async function checkMobileNavigation(browser, url) {
  const page = await browser.newPage({ viewport:{width:402,height:874}, isMobile:true, hasTouch:true });
  page.setDefaultTimeout(7500);
  const tap = selector => page.tap(selector);
  try {
    await page.goto(url);
    await tap('#unit-selector');
    assert.equal(await page.locator('#unit-list button').count(),1);
    await tap('#unit-reviews');
    assert.equal(await page.isVisible('#unit-picker'),false);
    assert.match(await page.innerText('#review-content'),/Ask a grown-up to sign in/);
    await tap('#review-close');

    await seedTestLearner(page, 'grade-1-maths', gradeOneMaths.lessons.slice(0,16).map(l=>l.id));
    await tap('#activity-position');
    assert.equal(await page.locator('#trail button:enabled').count(),1);
    await tap('#lesson-picker form button');
    await tap('[data-action="teach-next"]');
    const step = await page.innerText('#instruction');
    await page.setViewportSize({width:402,height:520});
    await page.evaluate(()=>window.scrollTo(0,140));
    const compact = page.locator('#unit-selector');
    await compact.waitFor();
    const box = await compact.boundingBox();
    assert.ok(box.y < 12);
    await page.touchscreen.tap(box.x+box.width/2, box.y+box.height/2);
    await tap('#unit-reviews');
    await tap('#review-close');
    assert.equal(await page.innerText('#instruction'),step);
    await tap('#unit-selector');
    await tap('[data-unit="M16"]');
    assert.equal(await page.innerText('#mobile-unit'),'Unit 16');
    await tap('#unit-selector');
    assert.ok(await page.locator('#unit-list [aria-current]').evaluate(el=>{
      const row=el.getBoundingClientRect(), list=el.closest('ol').getBoundingClientRect();
      return row.top>=list.top && row.bottom<=list.bottom;
    }));
    await tap('[data-unit="M01"]');
    await tap('#next-activity');
    assert.equal(await page.innerText('#activity-count'),'2 of 8');
    await tap('#previous-activity');
    assert.equal(await page.innerText('#activity-count'),'1 of 8');
    await page.evaluate(()=>window.scrollTo(0,0));
    await tap('#open-courses');
    await tap('#course-list [aria-current]');
    for (const width of [320,360,402,1280,402]) {
      await page.setViewportSize({width,height:740});
      await tap('#unit-selector');
      assert.ok(await page.isVisible('#unit-picker'));
      assert.equal(await page.isVisible('#lesson-picker'),false);
      await tap('#unit-picker .account-close');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.equal(await page.getByRole('button',{name:'All units',exact:true}).count(),0);
    }
  } finally {
    await page.close();
  }
}
