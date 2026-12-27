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

test('inserting the two M02 activities retains all prior completions and the review best', t => {
  guestBrowser(t);
  const old = ['M02-L004','M02-L005','M02-L006','M02-L007','M02-L041','M02-L042'];
  const options = { quizIds: ['G1-Q01'] };
  const before = createProgress(old, options);
  for (const id of old) before.complete(id);
  before.completeQuiz('G1-Q01',9);
  const current = [...old.slice(0,3),'M02-L084','M02-L085',...old.slice(3)];
  const after = createProgress(current, options);
  assert.equal(after.count(),3);
  assert.ok(old.every(id => after.isComplete(id)));
  after.complete('M02-L084');
  assert.equal(after.count(),4);
  after.complete('M02-L085');
  const reload = createProgress(current, options);
  assert.equal(reload.count(),8);
  assert.equal(reload.bestQuizScore('G1-Q01'),9);
});

test('inserting Words for 11–20 retains completed M03 lessons and the review best', t => {
  guestBrowser(t);
  const old = ['M03-L008','M03-L009','M03-L010','M03-L011','M03-L043'];
  const options = { quizIds:['G1-Q02'] };
  const before = createProgress(old,options);
  old.forEach(id=>before.complete(id));
  before.completeQuiz('G1-Q02',8);
  const ids = [...old.slice(0,2),'M03-L086',...old.slice(2)];
  const after = createProgress(ids,options);
  assert.equal(after.count(),2);
  assert.ok(old.every(id=>after.isComplete(id)));
  after.complete('M03-L086');
  const reload = createProgress(ids,options);
  assert.equal(reload.count(),6);
  assert.equal(reload.bestQuizScore('G1-Q02'),8);
});

test('adding the stop at forty preserves earlier M04 completions and the M03–M04 review', t => {
  guestBrowser(t);
  const old = ['M04-L012','M04-L013','M04-L014','M04-L015','M04-L016','M04-L017','M04-L044','M04-L045','M04-L046'];
  const options = { quizIds:['G1-Q02'] };
  const before = createProgress(old,options);
  old.forEach(id=>before.complete(id));
  before.completeQuiz('G1-Q02',9);
  const ids = ['M04-L087',...old];
  const after = createProgress(ids,options);
  assert.ok(old.every(id=>after.isComplete(id)));
  after.complete('M04-L087');
  const reload = createProgress(ids,options);
  assert.equal(reload.count(),10);
  assert.equal(reload.bestQuizScore('G1-Q02'),9);
});

test('inserting bundle moves preserves existing M04 credit and review score', t => {
  guestBrowser(t);
  const old = ['M04-L087','M04-L012','M04-L013','M04-L014','M04-L015','M04-L016','M04-L017','M04-L044','M04-L045','M04-L046'];
  const options = { quizIds:['G1-Q02'] };
  const before = createProgress(old,options);
  old.forEach(id=>before.complete(id));
  before.completeQuiz('G1-Q02',8);
  const ids = [...old.slice(0,3),'M04-L088',...old.slice(3)];
  const after = createProgress(ids,options);
  assert.equal(after.count(),3);
  assert.ok(old.every(id=>after.isComplete(id)));
  after.complete('M04-L088');
  const reload = createProgress(ids,options);
  assert.equal(reload.count(),11);
  assert.equal(reload.bestQuizScore('G1-Q02'),8);
});

test('inserting sock pairs preserves existing M04 credit and review score', t => {
  guestBrowser(t);
  const old = ['M04-L087','M04-L012','M04-L013','M04-L088','M04-L014','M04-L015','M04-L016','M04-L017','M04-L044','M04-L045','M04-L046'];
  const options = { quizIds:['G1-Q02'] };
  const before = createProgress(old,options);
  old.forEach(id=>before.complete(id));
  before.completeQuiz('G1-Q02',8);
  const ids = [...old.slice(0,4),'M04-L089',...old.slice(4)];
  const after = createProgress(ids,options);
  assert.equal(after.count(),4);
  assert.ok(old.every(id=>after.isComplete(id)));
  after.complete('M04-L089');
  const reload = createProgress(ids,options);
  assert.equal(reload.count(),12);
  assert.equal(reload.bestQuizScore('G1-Q02'),8);
});

test('adding the toy race keeps Pattern Parade and the saved review score', t => {
  guestBrowser(t);
  const old = ['M04-L044','M04-L045','M04-L046'];
  const options = { quizIds:['G1-Q02'] };
  const before = createProgress(old,options);
  old.forEach(id=>before.complete(id));
  before.completeQuiz('G1-Q02',9);
  const updated = ['M04-L044','M04-L045','M04-L090','M04-L046'];
  const after = createProgress(updated,options);
  assert.equal(after.count(),2);
  assert.ok(old.every(id=>after.isComplete(id)));
  after.complete('M04-L090');
  const reload = createProgress(updated,options);
  assert.equal(reload.count(),4);
  assert.equal(reload.bestQuizScore('G1-Q02'),9);
});

test('inserting Make ten first keeps finished M05 lessons and the review best', t => {
  guestBrowser(t);
  const old=['M05-L018','M05-L019','M05-L020','M05-L021','M05-L022','M05-L023','M05-L047','M05-L048','M05-L049'];
  const options={quizIds:['G1-Q03']};
  const before=createProgress(old,options);
  old.forEach(id=>before.complete(id));
  before.completeQuiz('G1-Q03',8);
  const ids=[...old.slice(0,4),'M05-L094',...old.slice(4)];
  const after=createProgress(ids,options);
  assert.ok(old.every(id=>after.isComplete(id)));
  assert.equal(after.isComplete('M05-L094'),false);
  after.complete('M05-L094');
  const reload=createProgress(ids,options);
  assert.equal(reload.count(),10);
  assert.equal(reload.bestQuizScore('G1-Q03'),8);
});

test('inserting Parts of teen numbers preserves all earlier M06 credits and the review best', t => {
  guestBrowser(t);
  const old=['024','025','026','027','028','029','050','051','052','053'].map(id=>'M06-L'+id);
  const options={quizIds:['G1-Q03']};
  const before=createProgress(old,options);
  old.forEach(id=>before.complete(id));
  before.completeQuiz('G1-Q03',9);
  const ids=[...old.slice(0,7),'M06-L095',...old.slice(7)];
  const after=createProgress(ids,options);
  assert.ok(old.every(id=>after.isComplete(id)));
  assert.equal(after.isComplete('M06-L095'),false);
  assert.equal(after.count(),7);
  after.complete('M06-L095');
  const reload=createProgress(ids,options);
  assert.equal(reload.count(),11);
  assert.equal(reload.bestQuizScore('G1-Q03'),9);
});
