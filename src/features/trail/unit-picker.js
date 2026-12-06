export function mountUnitPicker({ units, unitStatus, openUnit }) {
  const dialog = document.querySelector('#unit-picker');
  const list = document.querySelector('#unit-list');

  function show() {
    list.innerHTML = units.map(unit => {
      const { total, done, available, active } = unitStatus(unit.id);
      const status = !total ? 'Coming later' : !available ? 'Locked'
        : total === done ? 'Complete' : `${done} / ${total} activities done`;
      const label = `<span class="unit-id">${unit.id}</span><span><strong>${unit.title}</strong><small>${status}</small></span>`;
      return `<li>${available
        ? `<button type="button" class="unit-option" data-unit="${unit.id}" ${active ? 'aria-current="true"' : ''}>${label}</button>`
        : `<div class="unit-option unavailable">${label}</div>`}</li>`;
    }).join('');
    dialog.showModal();
    list.querySelector('[aria-current]')?.focus();
  }

  list.addEventListener('click', event => {
    const unit = event.target.closest('[data-unit]')?.dataset.unit;
    if (unit) {
      dialog.close();
      openUnit(unit);
    }
  });

  document.querySelector('#open-units').addEventListener('click', show);
  return { show };
}
