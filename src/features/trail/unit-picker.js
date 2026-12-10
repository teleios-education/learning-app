export function mountUnitPicker({ units, unitStatus, openUnit }) {
  const dialog = document.querySelector('#unit-picker');
  const list = document.querySelector('#unit-list');

  function render() {
    list.innerHTML = units.map(unit => {
      const { total, done, available, active, guest } = unitStatus(unit.id);
      const status = !total ? 'Coming later' : guest ? (available ? 'Try the first activity. Sign in to unlock more.' : 'Sign in to unlock')
        : !available ? 'Locked'
        : total === done ? 'Complete' : `${done} / ${total} activities done`;
      const label = `<span class="unit-id">${unit.id}</span><span><strong>${unit.title}</strong><small>${status}</small></span>`;
      return `<li>${available
        ? `<button type="button" class="unit-option" data-unit="${unit.id}" ${active ? 'aria-current="true"' : ''}>${label}</button>`
        : `<div class="unit-option unavailable">${label}</div>`}</li>`;
    }).join('');
  }

  function show() {
    render();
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
  return { show, refresh() {
    if (dialog.open) {
      const focusedUnit = document.activeElement?.dataset.unit;
      render();
      if (focusedUnit) (list.querySelector(`[data-unit="${focusedUnit}"]`) ?? list.querySelector('[aria-current]'))?.focus();
    }
  } };
}
