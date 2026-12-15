import { courses, courseFromSearch } from './curriculum/catalogue.js';
import { mountAccountDialog } from './features/account/dialog.js';
import { mountGuide } from './features/account/guide.js';
import { mountLessonRunner } from './features/lesson/runner.js';
import { createProgress } from './features/progress/store.js';
import { mountUnitPicker } from './features/trail/unit-picker.js';
import { mountCoursePicker } from './features/trail/course-picker.js';
import { createNarration } from './integrations/narration.js';
import { mountReviews } from './features/quiz/reviews.js';

export function mountLearningApp(createAccountApi) {
  const course = courseFromSearch(location.search);
  // Signed-in learners can start any released unit.
  const openReleasedUnits = true;
  const { lessons, units } = course;

  let accountDialog;
  const quizIds = course.quizzes?.map(quiz => quiz.id) ?? [];
  const api = /^https?:$/.test(location.protocol) ? createAccountApi?.(() => accountDialog.recoverPassword(), course.id, quizIds) : null;
  const progress = createProgress(lessons.map(lesson => lesson.id), { api, courseId: course.id, quizIds });
  const narration = createNarration(course.narration);
  const showAccount = api ? (mode, source) => accountDialog.show(mode, source) : undefined;

  const runner = mountLessonRunner({
    course, progress, narration, openReleasedUnits,
    showUnits: () => picker.show(), showAccount,
  });
  const picker = mountUnitPicker({ units, unitStatus: runner.unitStatus, openUnit: runner.openUnit, showAccount, narration });
  const courseLabel = `Grade ${course.grade} ${course.subject}`;
  document.querySelector('#active-course').textContent = courseLabel;
  document.querySelector('#unit-course').textContent = courseLabel;
  document.querySelector('#review-course').textContent = courseLabel;
  mountCoursePicker(courses, course, narration);
  accountDialog = mountAccountDialog({ progress, courseLabel, enabled: Boolean(api) });
  mountGuide(narration, course, runner.unitStatus);
  mountReviews(course, progress, narration, showAccount);

  progress.subscribe((completed, reset) => {
    runner.updateProgress(completed, reset);
    picker.refresh();
  });
  progress.start();

  if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* Online play remains available. */ });
  }
}
