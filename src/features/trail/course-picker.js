import { courseUrl } from '../../curriculum/catalogue.js';

export function mountCoursePicker(courses, activeCourse, narration) {
  const dialog = document.querySelector('#course-picker');
  const list = document.querySelector('#course-list');
  const ordered = [...courses].sort((a, b) => a.grade - b.grade);
  for (const course of ordered) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = location.protocol === 'file:' && course === courses[0] ? location.pathname : courseUrl(course);
    link.className = 'course-option';
    link.setAttribute('aria-label', `Grade ${course.grade} ${course.subject}`);

    const book = document.createElement('span');
    book.className = 'grade-book';
    book.setAttribute('aria-hidden', 'true');
    book.textContent = course.grade;
    const label = document.createElement('span');
    const grade = document.createElement('small');
    grade.textContent = `Grade ${course.grade}`;
    label.append(grade, course.subject);
    if (course === activeCourse) {
      link.setAttribute('aria-current', 'page');
      const note = document.createElement('span');
      note.className = 'course-current';
      note.textContent = 'You’re here';
      label.append(note);
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        dialog.close();
      });
    }
    link.append(book, label);
    item.append(link);
    list.append(item);
  }

  document.querySelector('#open-courses').addEventListener('click', () => {
    narration.stop();
    dialog.showModal();
    list.querySelector('[aria-current]')?.focus();
  });
}
