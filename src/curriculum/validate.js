export function validateCourse(course, activityTypes) {
  const unitPositions = new Map();
  const lessonIds = new Set();
  const released = new Set();
  let previousUnit = -1;

  for (const [position, unit] of course.units.entries()) {
    if (unitPositions.has(unit.id)) throw new Error(`${course.id}: duplicate unit ${unit.id}`);
    unitPositions.set(unit.id, position);
  }

  for (const lesson of course.lessons) {
    const unit = lesson.id.split('-')[0];
    const position = unitPositions.get(unit);
    if (lessonIds.has(lesson.id)) throw new Error(`${course.id}: duplicate lesson ${lesson.id}`);
    if (position === undefined || position < previousUnit) throw new Error(`${lesson.id}: lesson is outside its unit or out of order`);
    if (!activityTypes.has(lesson.type)) throw new Error(`${lesson.id}: unknown activity type ${lesson.type}`);
    for (const stage of ['guided', 'check', 'retry']) {
      if (!Array.isArray(lesson[stage]) || !lesson[stage].length) {
        throw new Error(`${lesson.id}: missing ${stage} activities`);
      }
    }
    lessonIds.add(lesson.id);
    released.add(unit);
    previousUnit = position;
  }

  const releasedOrder = [...released];
  const pairedUnits = course.quizzes.flatMap(quiz => quiz.units);
  const expected = releasedOrder.slice(0, releasedOrder.length - releasedOrder.length % 2);
  if (pairedUnits.length !== expected.length || pairedUnits.some((unit, i) => unit !== expected[i])) {
    throw new Error(`${course.id}: quizzes must cover each released pair of units in order`);
  }
  for (const quiz of course.quizzes) {
    if (quiz.units.length !== 2 || quiz.id !== quiz.units.join('-')) {
      throw new Error(`${quiz.id}: quiz ID must identify its two units`);
    }
    if (!quiz.skills.length || quiz.skills.some(pool => pool.length < 2)) {
      throw new Error(`${quiz.id}: every quiz skill needs at least two variants`);
    }
  }
}
