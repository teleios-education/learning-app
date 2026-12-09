import { gradeOneMaths } from './grade-1-maths/index.js';
import { gradeTwoMaths } from './grade-2-maths/index.js';

export const courses = [gradeOneMaths, gradeTwoMaths];
const coursesById = new Map(courses.map(course => [course.id, course]));

export function courseFromSearch(search) {
  return coursesById.get(new URLSearchParams(search).get('course')) ?? courses[0];
}

export function courseUrl(course) {
  return course === courses[0] ? './' : `?course=${encodeURIComponent(course.id)}`;
}
