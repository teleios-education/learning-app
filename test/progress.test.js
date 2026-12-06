import assert from 'node:assert/strict';
import test from 'node:test';
import { createProgress } from '../src/features/progress/store.js';

const lessons = ['M01-L001', 'M01-L002', 'M02-L004'];
const quizLimits = { 'M01-M02': 10, 'M03-M04': 10 };
const scoreKey = 'number-explorers:guest-quiz-scores';
const lessonKey = 'number-explorers:guest-lessons';

function guestBrowser(t, initial = {}) {
  const values = new Map(Object.entries(initial));
  const globals = {
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  };

  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  }
  return { values, open: () => createProgress(lessons, quizLimits) };
}

test('a lower quiz result leaves the personal best intact and quizzes keep separate scores', t => {
  const { open } = guestBrowser(t);
  const progress = open();

  assert.equal(progress.bestQuizScore('M01-M02'), null);
  progress.recordQuizScore('M01-M02', 8);
  progress.recordQuizScore('M03-M04', 0);
  progress.recordQuizScore('M01-M02', 4);

  const reopened = open();
  assert.equal(reopened.bestQuizScore('M01-M02'), 8);
  assert.equal(reopened.bestQuizScore('M03-M04'), 0);
  reopened.recordQuizScore('M01-M02', 10);
  assert.equal(open().bestQuizScore('M01-M02'), 10);
});

test('results with an unknown quiz or invalid score are ignored', t => {
  const { open, values } = guestBrowser(t);
  const progress = open();
  for (const score of [-1, 11, 6.5, '8', NaN, Infinity, null]) {
    progress.recordQuizScore('M01-M02', score);
  }
  progress.recordQuizScore('unknown', 9);

  assert.equal(progress.bestQuizScore('M01-M02'), null);
  assert.equal(progress.bestQuizScore('unknown'), null);
  assert.equal(values.has(scoreKey), false);
});

test('saving from a second open copy preserves the higher stored score', t => {
  const { open } = guestBrowser(t);
  const first = open();
  const second = open();

  first.recordQuizScore('M01-M02', 9);
  second.recordQuizScore('M01-M02', 6);
  second.recordQuizScore('M03-M04', 8);

  assert.equal(second.bestQuizScore('M01-M02'), 9);
  assert.equal(open().bestQuizScore('M01-M02'), 9);
  assert.equal(open().bestQuizScore('M03-M04'), 8);
});

test('stored scores are validated and malformed storage can be replaced', t => {
  const { open, values } = guestBrowser(t, {
    [scoreKey]: JSON.stringify({ 'M01-M02': 7, 'M03-M04': '10', 'M05-M06': 9 }),
  });
  const progress = open();
  assert.equal(progress.bestQuizScore('M01-M02'), 7);
  assert.equal(progress.bestQuizScore('M03-M04'), null);
  assert.equal(progress.bestQuizScore('M05-M06'), null);

  values.set(scoreKey, 'invalid JSON');
  const reopened = open();
  assert.equal(reopened.bestQuizScore('M01-M02'), null);
  reopened.recordQuizScore('M01-M02', 3);
  assert.equal(open().bestQuizScore('M01-M02'), 3);
});

test('a later completion does not advance the next unfinished lesson', t => {
  const { open } = guestBrowser(t);
  const progress = open();
  progress.complete(lessons[2]);
  assert.equal(progress.count(), 0);
  assert.ok(progress.isComplete(lessons[2]));
  progress.complete(lessons[0]);
  assert.equal(progress.count(), 1);
  progress.complete(lessons[1]);
  assert.equal(open().count(), lessons.length);
});

test('an older completion count loads into lesson-based progress', t => {
  const { open, values } = guestBrowser(t, { 'number-explorers:maths-progress': '2' });
  const progress = open();
  assert.equal(progress.count(), 2);

  progress.complete(lessons[2]);
  progress.complete(lessons[2]);
  progress.complete('M09-L099');

  assert.deepEqual(JSON.parse(values.get(lessonKey)), lessons);
  assert.equal(open().count(), lessons.length);
});

test('additional courses keep their own progress and personal bests', t => {
  const { open } = guestBrowser(t, { 'number-explorers:maths-progress': '2' });
  const maths = open();
  maths.recordQuizScore('M01-M02', 9);
  const openEnglish = () => createProgress(['E01-L001'], { 'E01-E02': 10 }, { courseId: 'grade-1-english' });
  const english = openEnglish();
  assert.equal(english.count(), 0);

  english.complete('E01-L001');
  english.recordQuizScore('E01-E02', 6);

  assert.equal(openEnglish().count(), 1);
  assert.equal(openEnglish().bestQuizScore('E01-E02'), 6);
  assert.equal(open().count(), 2);
  assert.equal(open().bestQuizScore('M01-M02'), 9);
});
