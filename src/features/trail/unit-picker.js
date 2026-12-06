export function mountUnitPicker({ units, unitStatus, openUnit, quizzes }) {
  const dialog = document.querySelector('#unit-picker');
  const list = document.querySelector('#unit-list');

  function show() {
    list.innerHTML = units.map(unit => {
      const { total, done, available, active } = unitStatus(unit.id);
      const status = !total ? 'Coming later' : !available ? 'Locked'
        : total === done ? 'Complete' : `${done} / ${total} activities done`;
      const label = `<span class="unit-id">${unit.id}</span><span><strong>${unit.title}</strong><small>${status}</small></span>`;
      const quiz = quizzes.afterUnit(unit.id);
      return `<li>${available
        ? `<button type="button" class="unit-option" data-unit="${unit.id}" ${active ? 'aria-current="true"' : ''}>${label}</button>`
        : `<div class="unit-option unavailable">${label}</div>`}</li>${quiz ? quizzes.option(quiz) : ''}`;
    }).join('');
    dialog.showModal();
    list.querySelector('[aria-current]')?.focus();
  }

  list.addEventListener('click', event => {
    const quiz = event.target.closest('[data-quiz]')?.dataset.quiz;
    if (quiz) {
      dialog.close();
      return quizzes.start(quiz, () => {
        show();
        list.querySelector(`[data-quiz="${quiz}"]`)?.focus();
      });
    }
    const unit = event.target.closest('[data-unit]')?.dataset.unit;
    if (unit) {
      dialog.close();
      openUnit(unit);
    }
  });

  document.querySelector('#open-units').addEventListener('click', show);
  return { show };
}
