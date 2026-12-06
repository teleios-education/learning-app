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
  assert.match(await page.locator('#unit-progress').textContent(), /^1 \/ 3 done$/);

  const quiz = gradeOneMaths.quizzes[0];
  const openQuiz = async () => {
    if (!(await page.locator('#unit-picker').isVisible())) await page.getByRole('button', { name: 'All units' }).click();
    await page.locator(`#unit-list [data-quiz="${quiz.id}"]`).click();
  };
  await openQuiz();

  for (let i = 0; i < quiz.skills.length; i++) {
    const prompt = await page.locator('#quiz-step').textContent();
    const art = await page.locator('.quiz-art span').allTextContents();
    const task = quiz.skills.flat().find(candidate =>
      candidate.prompt === prompt && JSON.stringify(candidate.art) === JSON.stringify(art));
    assert.ok(task, prompt);
    await page.getByRole('button', { name: String(task.answer), exact: true }).click();

    if (i === 0) {
      await page.getByRole('button', { name: 'Leave quiz', exact: true }).click();
      assert.ok(await page.locator('#leave-quiz').isVisible());
      await page.getByRole('button', { name: 'Keep playing' }).click();
      assert.match(await page.locator('#quiz-feedback').textContent(), /That’s right/);
    }

    await page.locator('[data-quiz-action="next"]').click();
  }

  assert.equal(await page.locator('#quiz-content [data-quiz-best]').textContent(), 'Best score: 10/10');
  await page.getByRole('button', { name: 'Try a new quiz' }).click();
  await page.locator('.quiz-answers button').first().click();
  await page.locator('#exit-quiz').click();
  await page.locator('#discard-quiz').click();
  await openQuiz();
  assert.match(await page.locator('.quiz-number').textContent(), /Question 1 of 10/);
  assert.equal(await page.locator('#quiz-feedback').count(), 0);

  await page.locator('#exit-quiz').click();
  await page.locator('#discard-quiz').click();
  await page.reload();
  await page.getByRole('button', { name: 'All units' }).click();
  assert.equal(await page.locator(`#unit-list [data-quiz-best="${quiz.id}"]`).textContent(), 'Best score: 10/10');
  assert.deepEqual(errors, []);
  console.log('Passed mobile browser checks for lesson completion, quiz exit and recovery of saved progress.');
} finally {
  await browser?.close();
  preview?.server.close();
}
