import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';

const files = {
  '/': 'text/html', '/index.html': 'text/html', '/app.js': 'text/javascript', '/sw.js': 'text/javascript',
  '/style.css': 'text/css', '/app.webmanifest': 'application/manifest+json', '/IfeMath.m4a': 'audio/mp4',
  '/icon-192.png': 'image/png', '/icon-512.png': 'image/png',
};

async function serveBuild() {
  const dist = new URL('../dist/', import.meta.url);
  const responses = new Map(await Promise.all(Object.entries(files).map(async ([path, type]) => {
    const file = path === '/' ? 'index.html' : path.slice(1);
    return [path, { type, body: await readFile(new URL(file, dist)) }];
  })));
  const server = createServer((request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    const asset = responses.get(path);
    if (!asset) return response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': asset.type }).end(asset.body);
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

const urlOverride = process.env.LEARNING_APP_BROWSER_URL;
const preview = urlOverride ? null : await serveBuild();
const url = urlOverride || preview.url;
let browser;

try {
  browser = await chromium.launch({ executablePath: process.env.LEARNING_APP_CHROMIUM });
  const page = await browser.newPage({ viewport: { width: 360, height: 780 }, isMobile: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(7500);
  await page.goto(url);

  const firstLesson = gradeOneMaths.lessons[0];
  assert.equal(await page.locator('#activity-title').textContent(), firstLesson.title);
  await page.getByRole('button', { name: 'Let’s play' }).click();
  for (const stage of ['guided', 'check']) {
    for (const toys of firstLesson[stage]) {
      for (const [i, toy] of toys.entries()) {
        await page.locator(`#toy-${i}`).click();
        await page.locator(`#basket-${toy}`).click();
      }
      for (const toy of new Set(toys)) {
        const amount = toys.filter(item => item === toy).length;
        for (let i = 0; i < amount; i++) await page.locator(`#count-${i}`).click();
        await page.locator(`#answer-${amount}`).click();
      }
      await page.getByRole('button', { name: 'Continue', exact: true }).click();
    }
  }
  assert.ok(await page.locator('.card.complete').isVisible());
  await page.reload();
  assert.equal(await page.locator('#activity-title').textContent(), gradeOneMaths.lessons[1].title);
  assert.match(await page.locator('#unit-progress').textContent(), /^1 \/ 4 done$/);

  await page.getByRole('button', { name: 'All units' }).click();
  assert.equal(await page.locator('#unit-list > li').count(), 16);
  assert.equal(await page.locator('#unit-list button[data-unit]').count(), 8);
  assert.match(await page.locator('#unit-list > li').last().textContent(), /M16.*Coming later/);
  assert.equal(await page.locator('[data-quiz], #quiz').count(), 0);
  await page.locator('#unit-picker').getByRole('button', { name: 'Close' }).click();

  // Simulate completions from a learner who finished the previous version of M01 and M02.
  const originalIds = gradeOneMaths.lessons.slice(0, 10).map(lesson => lesson.id).filter(id => Number(id.slice(-3)) <= 7);
  await page.evaluate(ids => localStorage.setItem('number-explorers:guest-lessons', JSON.stringify(ids)), originalIds);
  await page.reload();
  assert.equal(await page.locator('#activity-title').textContent(), 'Number Steps');
  const play = () => page.getByRole('button', { name: 'Let’s play' }).click();
  const next = () => page.locator('#continue').click();
  const choose = n => page.locator(`#answer-${n}`).click();
  const numericOrder = async numbers => {
    for (const n of numbers) await choose(n);
  };
  const finishWritingWithPaper = async () => {
    await page.locator('#paper-steps').click();
    await page.locator('#check-writing').click();
    await page.locator('#confirm-writing').click();
    await next();
  };
  await play();
  await numericOrder([2, 4]);
  await finishWritingWithPaper();
  await numericOrder([1, 2, 3, 4, 5]);
  await page.locator('#check-writing').click();
  assert.match(await page.locator('#writing-status').textContent(), /every box/);
  for (const pad of await page.locator('[data-write-step]').all()) {
    await pad.scrollIntoViewIfNeeded();
    const bounds = await pad.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + 8);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height - 8, { steps: 4 });
    await page.mouse.up();
  }
  await page.locator('#check-writing').click();
  assert.deepEqual(await page.locator('[data-reference]').allTextContents(), ['1', '2', '3', '4', '5']);
  await page.locator('#confirm-writing').click();
  await next();
  assert.ok(await page.locator('.card.complete').isVisible());

  await page.reload();
  assert.equal(await page.locator('#activity-title').textContent(), 'Parcel Sorting Depot');
  assert.equal(await page.locator('#unit-progress').textContent(), '4 / 6 done');
  await play();
  const sortParcels = async parcels => {
    for (const [i, parcel] of parcels.entries()) {
      await page.locator(`#toy-${i}`).click();
      await page.locator(`#basket-${parcel}`).click();
    }
    for (const parcel of new Set(parcels)) {
      const amount = parcels.filter(item => item === parcel).length;
      for (let i = 0; i < amount; i++) await page.locator(`#count-${i}`).click();
      await choose(amount);
    }
    await next();
  };
  const depot = gradeOneMaths.lessons.find(lesson => lesson.id === 'M02-L041');
  for (const stage of ['guided', 'check']) {
    for (const task of depot[stage]) {
      if (Array.isArray(task)) await sortParcels(task);
      else {
        await numericOrder([...task.numbers].sort((a, b) => a - b));
        await finishWritingWithPaper();
      }
    }
  }
  await page.locator('[data-action="next"]').click();
  assert.equal(await page.locator('#activity-title').textContent(), 'Bundle of Ten');
  await play();
  for (const count of [10, 11, 10, 12]) {
    await page.locator('#bundle-sticks').click();
    for (let i = 10; i < count; i++) await page.locator('#add-stick').click();
    await page.locator('#tens-1').click();
    await page.locator(`#ones-${count - 10}`).click();
    await page.locator('#check-bundle').click();
    await next();
  }
  assert.equal(await page.locator('#unit-progress').textContent(), '6 / 6 done');
  assert.equal(await page.locator('.card.complete [data-action="next"]').textContent(), 'Start M03');
  assert.equal(await page.locator('[data-quiz], #quiz').count(), 0);
  await page.reload();
  assert.equal(await page.locator('#activity-title').textContent(), gradeOneMaths.lessons[10].title);
  assert.deepEqual(errors, []);
  console.log('Passed mobile checks for the unit trail, M01 and M02 activities and saved progress.');
} finally {
  await browser?.close();
  preview?.server.close();
}
