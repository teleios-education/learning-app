import { mountAccountDialog } from './features/account/dialog.js';
import { mountGuide } from './features/account/guide.js';
import { mountLessonRunner } from './features/lesson/runner.js';
import { createProgress } from './features/progress/store.js';
import { mountUnitPicker } from './features/trail/unit-picker.js';
import { createNarration } from './integrations/narration.js';

export function mountLearningApp(course, createAccountApi) {
  // Temporary access to the first unfinished activity in every released unit.
  const openReleasedUnits = true;
  const { lessons, units } = course;

  let accountDialog;
  const api = /^https?:$/.test(location.protocol) ? createAccountApi?.(() => accountDialog.recoverPassword()) : null;
  const progress = createProgress(lessons.map(lesson => lesson.id), { api, courseId: course.id });
  const narration = createNarration();

  const runner = mountLessonRunner({
    course, progress, narration, openReleasedUnits,
    showUnits: () => picker.show(),
  });
  const picker = mountUnitPicker({ units, unitStatus: runner.unitStatus, openUnit: runner.openUnit });
  accountDialog = mountAccountDialog({ progress, enabled: Boolean(api) });
  mountGuide(narration);

  progress.subscribe(runner.updateProgress);
  progress.start();

  if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* Online play remains available. */ });
  }
}
