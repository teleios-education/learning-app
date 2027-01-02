import assert from 'node:assert/strict';
import { m01 } from '../src/curriculum/grade-1-maths/m01.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { seedTestLearner } from './account-preview.mjs';

export async function checkGradeOneNarration(browser, url) {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true });
  const page = await context.newPage();
  const click = selector => page.locator(selector).click();
  const play = () => click('[data-action="guided"]');
  const picker = page.locator('#narration-voice');
  const openGuide = () => click('#grown');
  const closeGuide = () => page.locator('#guide').getByRole('button', { name: 'Close', exact: true }).click();

  async function hear(name, button = '#hear') {
    const index = await page.evaluate(() => window.testAudioStarts.length);
    await click(button);
    await page.waitForFunction(([position, filename]) =>
      window.testAudioStarts[position] === filename, [index, name], { timeout: 7500 });
  }

  try {
    page.setDefaultTimeout(7500);
    await page.addInitScript(() => {
      // Exercise the recordings with the temporary presentation switch off.
      document.addEventListener('DOMContentLoaded', () => document.documentElement.removeAttribute('data-hide-hear-it'));
      if (!sessionStorage.getItem('testVoiceInitialised')) {
        localStorage.setItem('number-explorers:narration-voice', 'old-browser-voice');
        sessionStorage.setItem('testVoiceInitialised', 'yes');
      }
      window.testAudioStarts = [];
      const playAudio = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        return playAudio.apply(this, args).then(() => {
          window.testAudioStarts.push(new URL(this.currentSrc).pathname.slice(1));
        });
      };
    });
    await page.goto(url);
    await openGuide();
    assert.deepEqual(await picker.locator('option').allTextContents(), ['Cedar', 'Marin']);
    assert.equal(await picker.inputValue(), 'cedar');
    await hear('g1-m01-picnic-intro.m4a', '#preview-voice');
    await closeGuide();
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await page.getByText('AI-generated voice', { exact: true }).waitFor();
    await hear('g1-m01-learn-size.m4a');
    await click('[data-action="teach-next"]');
    await play();
    await hear('g1-m01-sort-toys.m4a');
    await click('#toy-0');
    await hear('g1-m01-basket-for-bear.m4a');

    await seedTestLearner(page, 'grade-1-maths', m01.map(lesson => lesson.id));
    await click('#unit-selector');
    await click('#unit-list [data-unit="M01"]');
    const openActivity = async index => {
      await click('#activity-position');
      await click(`#trail [data-lesson="${index}"]`);
    };
    await openActivity(1);
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await hear('g1-m01-learn-pack.m4a');
    await click('[data-action="teach-next"]');
    await play();
    assert.equal(await page.locator('.card-meta small').count(),0);
    await openActivity(2);
    await click('[data-action="teach-next"]');
    await hear('g1-m01-four-shells.m4a');
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await hear('g1-m01-fill-example.m4a');
    assert.equal(await page.locator('#activity .hear').count(), 1);
    await play();
    await hear('g1-m01-open-chest.m4a');
    await click('#open-chest');
    await hear('g1-m01-count-treasures.m4a');
    await openActivity(3);
    await hear('g1-m01-watch-0.m4a');
    await play();
    assert.equal(await page.locator('.card-meta small').count(),0);
    await click('#answer-0');
    await hear('g1-m01-trace-0.m4a');
    const hearPlates = async voice => {
      await openActivity(7);
      await click('[data-action="teach-next"]');
      for (const step of ['whole', 'move']) {
        if (step !== 'whole') await click('[data-action="teach-next"]');
        await hear('g1-m01-' + voice + 'bond-' + step + '.m4a');
      }
      await click('[data-action="teach-next"]');
      await click('[data-predict="2"]');
      await play();
      await hear('g1-m01-' + voice + 'bond-two.m4a');
    };
    const hearPairs = async voice => {
      await openActivity(5);
      for (let i=0; i<4; i++) {
        if (i) await click('[data-action="teach-next"]');
        assert.equal(await page.locator('.card-meta small').count(),0);
      }
      await play();
      assert.equal(await page.locator('.card-meta small').count(),0);
      await openActivity(6);
      await hear('g1-m01-' + voice + 'word-intro.m4a');
      await click('[data-action="teach-next"]');
      await hear('g1-m01-' + voice + 'word-how.m4a');
      await play();
      await hear('g1-m01-' + voice + 'word-one.m4a');
      await click('#try-word');
      await click('#answer-1');
      await hear('g1-m01-' + voice + 'word-build.m4a');
    };
    await hearPlates('');
    await hearPairs('');
    const hearSteps = async voice => {
      await openActivity(4);
      for (const scene of ['up', 'write', 'down', 'gap']) {
        if (scene !== 'up') await click('[data-action="teach-next"]');
        assert.equal(await page.locator('.card-meta small').count(),0);
      }
    };
    await hearSteps('');
    await play();
    assert.equal(await page.locator('.card-meta small').count(),0);
    await click('#answer-2');
    await click('#answer-4');
    await hear('g1-m01-steps-zero.m4a');
    await click('#paper-steps');
    await click('#check-writing');
    await hear('g1-m01-compare-writing.m4a');

    await openGuide();
    await picker.selectOption('marin');
    await hear('g1-m01-marin-picnic-intro.m4a', '#preview-voice');
    await closeGuide();
    await hear('g1-m01-marin-compare-writing.m4a');

    const filenames = Object.values(m01Narration).flatMap(clips => Object.values(clips));
    await page.waitForFunction(async names => {
      if (!navigator.serviceWorker.controller) return false;
      const cacheName = (await caches.keys()).find(key => key.startsWith('number-explorers-learning-'));
      if (!cacheName) return false;
      const cache = await caches.open(cacheName);
      const cached = await Promise.all(names.map(name => cache.match(new URL(name, location.href))));
      return cached.every(response => response?.ok);
    }, filenames);
    await context.setOffline(true);
    await openActivity(1);
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await hear('g1-m01-marin-learn-pack.m4a');
    await openActivity(2);
    await click('[data-action="teach-next"]');
    await hear('g1-m01-marin-four-shells.m4a');
    await openActivity(3);
    await hear('g1-m01-marin-watch-0.m4a');
    await hearPlates('marin-');
    await hearPairs('marin-');
    await hearSteps('marin-');
    await play();
    await click('#answer-2');
    await click('#answer-4');
    await hear('g1-m01-marin-steps-zero.m4a');
    await click('#paper-steps');
    await click('#check-writing');
    await click('#confirm-writing');
    await click('#continue');
    assert.equal(await page.locator('.card-meta small').count(),0);
    await click('#add-star');
    await click('#check-stars');
    await hear('g1-m01-marin-steps-label.m4a');

    await context.setOffline(false);
    await page.reload();
    await openGuide();
    assert.equal(await picker.inputValue(), 'marin');
    await closeGuide();
    await page.goto(new URL('?course=grade-2-maths', url).href);
    assert.equal(await page.getByText('AI-generated voice', { exact: true }).count(), 0);

    await page.goto(url);
    await seedTestLearner(page, gradeOneMaths.id, gradeOneMaths.lessons.map(lesson => lesson.id));
    await click('#unit-selector');
    await click('#unit-list [data-unit="M02"]');
    await context.setOffline(true);
    await openActivity(8);
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await hear('g1-m02-early-marin-back.m4a');
    await openActivity(9);
    for(let i=0;i<3;i++) await click('[data-action="teach-next"]');
    await hear('g1-m02-early-marin-eight.m4a');
    await openActivity(10);
    await click('[data-action="teach-next"]');
    await hear('g1-m02-early-marin-spaces.m4a');
    await openActivity(11);
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
    await hear('g1-m02-early-pw-marin-exploreParts.m4a');
    await openActivity(12);
    await hear('g1-m02-early-pw-marin-labelSeeds.m4a');
    await openActivity(14);
    await hear('g1-m02-early-marin-deliver.m4a');
    await openActivity(15);
    await hear('g1-m02-early-marin-tied.m4a');
    await openActivity(13);
    for (let n = 1; n <= 10; n++) {
      await play();
      await click('#answer-' + (n-1));
      await click('[data-action="paper-trace"]');
      await click('[data-action="finish-trace"]');
      await click('#continue');
      if (n >= 6) {
        await hear(`g1-m02-early-marin-watch${n}.m4a`);
        await openGuide();
        await picker.selectOption('cedar');
        await closeGuide();
        await hear(`g1-m02-early-watch${n}.m4a`);
        await openGuide();
        await picker.selectOption('marin');
        await closeGuide();
      }
    }
    await click('#unit-selector');
    await click('#unit-list [data-unit="M03"]');
    await openActivity(16);
    await hear('g1-m03-journey-marin-board10.m4a');
    await openActivity(17);
    await hear('g1-m03-journey-marin-trail16.m4a');
    await openActivity(18);
    await hear('g1-m03-journey-marin-label-bundle.m4a');
    await openActivity(19);
    await hear('g1-m03-journey-marin-label-pair-even.m4a');
    await click('#unit-selector');
    await click('#unit-list [data-unit="M02"]');
    await openActivity(9);
    await openGuide();
    await picker.selectOption('cedar');
    await closeGuide();
    for(let i=0;i<3;i++) await click('[data-action="teach-next"]');
    await hear('g1-m02-early-eight.m4a');
    await openActivity(10);
    await click('[data-action="teach-next"]');
    await hear('g1-m02-early-spaces.m4a');
    await openActivity(11);
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
    await hear('g1-m02-early-pw-exploreParts.m4a');
    await openActivity(12);
    await hear('g1-m02-early-pw-labelSeeds.m4a');
    await openActivity(14);
    await hear('g1-m02-early-deliver.m4a');
    await openActivity(15);
    await hear('g1-m02-early-tied.m4a');
    await click('#unit-selector');
    await click('#unit-list [data-unit="M03"]');
    await openActivity(16);
    await hear('g1-m03-journey-board10.m4a');
    await openActivity(17);
    await hear('g1-m03-journey-trail16.m4a');
    await openActivity(18);
    await hear('g1-m03-journey-label-bundle.m4a');
    await openActivity(19);
    await hear('g1-m03-journey-label-pair-even.m4a');
    await click('#unit-selector');
    await click('#unit-list [data-unit="M02"]');
    await openActivity(9);
    await openActivity(8);
    await click('[data-action="teach-next"]');
    await click('[data-action="teach-next"]');
    await hear('g1-m02-early-back.m4a');
    await openGuide();
    await picker.selectOption('marin');
    await closeGuide();
    await context.setOffline(false);
    await click('#unit-selector');
    await click('#unit-list [data-unit="M15"]');
    await click('#unit-selector');
    await click('#unit-list [data-unit="M16"]');
    await openGuide();
    const guideUnit = page.locator('#guide-unit');
    assert.equal(await guideUnit.inputValue(), 'M16');
    assert.equal(await guideUnit.locator('option').count(), gradeOneMaths.units.length);
    await guideUnit.selectOption('M01');
    assert.match(await page.locator('#course-guide').textContent(), /matching toys/);
    await closeGuide();
    await openGuide();
    assert.equal(await guideUnit.inputValue(), 'M16');
    await closeGuide();
    const lastUnit = gradeOneMaths.lessons.find(lesson => lesson.id === 'M16-L078');
    assert.ok((await page.textContent('#instruction')).includes(lastUnit.teaching[0].text));
    assert.equal(await page.locator('.card-meta small').count(),0);
    for(const step of lastUnit.teaching.slice(1))await click('[data-action="teach-next"]');
    await play();
    assert.ok((await page.textContent('#instruction')).includes(lastUnit.guided[0].text));
    await click('#mm-dots');
    await context.setOffline(true);
    await click('#mm-move');
    assert.match(await page.textContent('#instruction'),/Add a dot/);
    await context.setOffline(false);

    await click('#open-reviews');
    await page.getByRole('button', { name: 'Start review', exact: true }).first().click();
    const review = page.locator('#review-dialog');
    const prompt = await review.locator('#review-content h3').textContent();
    await review.getByText('AI-generated voice', { exact: true }).waitFor();
    await hear(gradeOneMaths.narration[prompt].marin, '#review-content .narration-controls button');
  } finally {
    await context.close();
  }
}
