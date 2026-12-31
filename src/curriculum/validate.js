import { lessonUnit } from './lesson-unit.js';

export function validateCourse(course, activityTypes) {
  const unitPositions = new Map();
  const lessonIds = new Set();
  let previousUnit = -1;

  for (const [position, unit] of course.units.entries()) {
    if (unitPositions.has(unit.id)) throw new Error(`${course.id}: duplicate unit ${unit.id}`);
    unitPositions.set(unit.id, position);
  }

  for (const lesson of course.lessons) {
    const unit = lessonUnit(lesson);
    const position = unitPositions.get(unit);
    if (lessonIds.has(lesson.id)) throw new Error(`${course.id}: duplicate lesson ${lesson.id}`);
    if (position === undefined || position < previousUnit) throw new Error(`${lesson.id}: lesson is outside its unit or out of order`);
    if (!activityTypes.has(lesson.type)) throw new Error(`${lesson.id}: unknown activity type ${lesson.type}`);
    for (const stage of ['guided', 'check', 'retry']) {
      if (!Array.isArray(lesson[stage]) || !lesson[stage].length) {
        throw new Error(`${lesson.id}: missing ${stage} activities`);
      }
      for (const round of lesson[stage]) {
        if (round.activityType && !activityTypes.has(round.activityType)) {
          throw new Error(`${lesson.id}: unknown round activity type ${round.activityType}`);
        }
      }
    }
    if (course.retryOrder) {
      const order = course.retryOrder[lesson.id] ?? lesson.check.map((_, i) => i);
      if (order.length !== lesson.check.length || order.some((i, checkIndex) =>
        !Number.isInteger(i) || !lesson.retry[i]
        || (lesson.retry[i].activityType ?? lesson.type) !== (lesson.check[checkIndex].activityType ?? lesson.type))) {
        throw new Error(`${lesson.id}: each check needs a matching retry question`);
      }
    }
    lessonIds.add(lesson.id);
    previousUnit = position;
  }
}

export function validateCatalogue(courses, activityTypes) {
  const courseIds = new Set();
  for (const course of courses) {
    if (courseIds.has(course.id)) throw new Error(`Duplicate course ${course.id}`);
    if (!course.lessons.length) throw new Error(`${course.id}: has no released lessons`);
    courseIds.add(course.id);
    validateCourse(course, activityTypes);
    validateReviews(course);
  }
}

function validateReviews(course) {
  const released = new Set(course.lessons.map(lessonUnit));
  const ids = new Set();
  for (const [index, quiz] of (course.quizzes ?? []).entries()) {
    const expectedUnits = course.units.slice(index * 2, index * 2 + 2).map(unit => unit.id);
    if (ids.has(quiz.id) || expectedUnits.length !== 2 || quiz.units.join() !== expectedUnits.join()
      || quiz.units.some(unit => !released.has(unit))) throw new Error(`${course.id}: invalid review ${quiz.id}`);
    ids.add(quiz.id);
    if (!quiz.slots.length || quiz.slots.length > 25 || quiz.slots.some(variants =>
      new Set(variants.map(item => item.numeral ?? JSON.stringify([item.prompt, item.scene, item.rows, item.fractionStrips, item.measurePicture, item.shapeFigure, item.timePicture, item.routeFigure, item.patternFigure, item.dataFigure, item.answer]))).size < 2)) {
      throw new Error(`${quiz.id}: expected 1 to 25 slots with distinct variants`);
    }
    for (const item of quiz.slots.flat()) {
      if (item.numeral !== undefined) {
        if (!course.visuals?.digitStrokes || !Number.isInteger(item.numeral) || item.numeral < 0 || item.numeral > 999) {
          throw new Error(`${quiz.id}: invalid tracing question`);
        }
        continue;
      }
      for (const question of [item, item.followUp].filter(Boolean)) {
        if (!question.prompt || question.answer === undefined
          || (question.options && (new Set(question.options).size !== question.options.length || !question.options.includes(question.answer)))) {
          throw new Error(`${quiz.id}: invalid question`);
        }
      }
    }
  }
}
