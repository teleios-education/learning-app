import assert from 'node:assert/strict';
import test from 'node:test';
import { createProgress } from '../src/features/progress/store.js';

const lessons = ['M01-L001', 'M01-L002', 'M02-L004'];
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
  return { values, open: () => createProgress(lessons) };
}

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

test('legacy numeric progress keeps original completions when a lesson is inserted', t => {
  guestBrowser(t, { 'number-explorers:maths-progress': '4' });
  const progress = createProgress(['M01-L001', 'M01-L002', 'M01-L003', 'M01-L040', 'M02-L004']);
  assert.equal(progress.count(), 3);
  assert.equal(progress.isComplete('M01-L040'), false);
  assert.equal(progress.isComplete('M02-L004'), true);
});

test('lesson progress can be imported from a previous app version', t => {
  const { open } = guestBrowser(t);
  const progress = open();
  assert.ok(progress.importProgress({ format: 'number-explorers-progress', completed: ['M02-L004'], quizScores: { 'M01-M02': 8 } }));
  assert.deepEqual(open().exportProgress().completed, ['M02-L004']);
});

test('additional courses keep their own progress', t => {
  const { open } = guestBrowser(t, { 'number-explorers:maths-progress': '2' });
  const openEnglish = () => createProgress(['E01-L001'], { courseId: 'grade-1-english' });
  const english = openEnglish();
  assert.equal(english.count(), 0);
  english.complete('E01-L001');
  assert.equal(openEnglish().count(), 1);
  assert.equal(open().count(), 2);
});

test('Grade 2 workbook IDs survive reload and transfer within the right course', t => {
  const { open } = guestBrowser(t);
  const openGradeTwo = () => createProgress(['G2-M01-L01', 'G2-M01-L02'], { courseId: 'grade-2-maths' });
  openGradeTwo().complete('G2-M01-L01');
  const reloaded = openGradeTwo();
  assert.equal(reloaded.count(), 1);
  assert.throws(() => open().importProgress(reloaded.exportProgress()), /Wrong file/);
  assert.equal(open().count(), 0);
  assert.ok(reloaded.importProgress({
    format: 'number-explorers-progress', courseId: 'grade-2-maths', completed: ['G2-M01-L02'],
  }));
  assert.equal(openGradeTwo().count(), 2);
});

test('a saved review retains the highest score and keeps courses separate', t => {
  const { open } = guestBrowser(t);
  const openGradeTwo = () => createProgress(['G2-M02-L01'], { courseId: 'grade-2-maths', quizIds: ['G2-Q01', 'G2-Q02'] });
  const progress = openGradeTwo();
  progress.completeQuiz('G2-Q01', 0);
  assert.equal(openGradeTwo().bestQuizScore('G2-Q01'), 0);
  progress.completeQuiz('G2-Q01', 8);
  progress.completeQuiz('G2-Q01', 4);
  progress.completeQuiz('G2-Q02', 11);
  assert.equal(openGradeTwo().bestQuizScore('G2-Q01'), 8);
  assert.equal(openGradeTwo().bestQuizScore('G2-Q02'), undefined);
  assert.equal(open().bestQuizScore('G2-Q01'), undefined);
});

test('a guest preview can be carried after email confirmation into the matching account only', async t => {
  guestBrowser(t);
  let signedInAccount = null;
  let synced = [];
  const api = async (endpoint, data) => {
    if (endpoint === 'signup') return { confirmationRequired: true };
    if (endpoint === 'session') return { account: signedInAccount, completed: [] };
    if (endpoint === 'progress') {
      synced = data.completed;
      return { account: signedInAccount, completed: synced };
    }
    throw new Error(`Unexpected request for ${endpoint}`);
  };
  const progress = createProgress(lessons, { api });
  progress.complete(lessons[0]);
  assert.equal(progress.snapshot().hasGuestPreview, true);
  await progress.authenticate('signup', { email: 'learner@example.test' }, true);

  const reopened = createProgress(lessons, { api });
  signedInAccount = { id: 'another-account', username: 'other@example.test' };
  await reopened.restoreAndSync();
  assert.equal(reopened.count(), 0);
  assert.deepEqual(synced, []);

  signedInAccount = { id: 'confirmed-account', username: 'Learner@example.test' };
  await reopened.restoreAndSync();
  assert.equal(reopened.count(), 1);
  assert.deepEqual(synced, [lessons[0]]);
});
