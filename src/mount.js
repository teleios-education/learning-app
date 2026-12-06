import { mountAccountDialog } from './features/account/dialog.js';
import { mountGuide } from './features/account/guide.js';
import { mountLessonRunner } from './features/lesson/runner.js';
import { createProgress } from './features/progress/store.js';
import { mountQuizPlayer } from './features/quiz/player.js';
import { mountUnitPicker } from './features/trail/unit-picker.js';
import { createNarration } from './integrations/narration.js';

export function mountLearningApp(course, createAccountApi) {
  // Temporary access to the first unfinished activity in every released unit.
  const openReleasedUnits = true;
  const { lessons, quizzes: definitions, units } = course;
  const quizLimits = Object.fromEntries(definitions.map(quiz => [quiz.id, quiz.skills.length]));

  let accountDialog;
  const api = /^https?:$/.test(location.protocol) ? createAccountApi?.(() => accountDialog.recoverPassword()) : null;
  const progress = createProgress(lessons.map(lesson => lesson.id), quizLimits, { api, courseId: course.id });
  const narration = createNarration();

  function canTakeQuiz(quiz) {
    return quiz.units.every(unit => {
      const entries = lessons.filter(lesson => lesson.id.split('-')[0] === unit);
      return entries.length > 0 && (openReleasedUnits || entries.every(lesson => progress.isComplete(lesson.id)));
    });
  }

  const quizzes = mountQuizPlayer({ courseId: course.id, definitions, progress, narration, canTakeQuiz });
  const runner = mountLessonRunner({
    course, progress, narration, openReleasedUnits, quizzes,
    showUnits: () => picker.show(),
  });
  const picker = mountUnitPicker({ units, unitStatus: runner.unitStatus, openUnit: runner.openUnit, quizzes });
  accountDialog = mountAccountDialog({ progress, enabled: Boolean(api) });
  mountGuide(narration);

  progress.subscribe((completed, reset) => {
    quizzes.updateBestLabels();
    runner.updateProgress(completed, reset);
  });
  progress.start();

  if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* Online play remains available. */ });
  }
}
