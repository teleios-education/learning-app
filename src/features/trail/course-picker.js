import { courseUrl } from '../../curriculum/catalogue.js';

export function mountCoursePicker(courses, activeCourse, narration) {
  const dialog = document.querySelector('#course-picker');
  const grades = new Map();
  for (const course of courses) {
    if (!grades.has(course.grade)) grades.set(course.grade, []);
    grades.get(course.grade).push(course);
  }
  const list = document.querySelector('#course-list');
  for (const [grade, options] of grades) {
    const section = document.createElement('section');
    const heading = document.createElement('h3');
    heading.textContent = `Grade ${grade}`;
    const subjects = document.createElement('ul');
    for (const course of options) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = location.protocol === 'file:' && course === courses[0] ? location.pathname : courseUrl(course);
      link.className = 'course-option';
      link.textContent = course.subject;
      if (course === activeCourse) {
        link.setAttribute('aria-current', 'page');
        const note = document.createElement('small');
        note.textContent = 'Current course';
        link.append(note);
      }
      item.append(link);
      subjects.append(item);
    }
    section.append(heading, subjects);
    list.append(section);
  }

  document.querySelector('#open-courses').addEventListener('click', () => {
    narration.stop();
    dialog.showModal();
    list.querySelector('[aria-current]')?.focus();
  });
}
