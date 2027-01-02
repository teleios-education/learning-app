export function mountUnitPicker({ units, unitStatus, openUnit, showAccount, narration }) {
  const dialog = document.querySelector('#unit-picker');
  const list = document.querySelector('#unit-list');
  const jump = document.querySelector('#unit-jump');
  const guestPanel = document.querySelector('#unit-guest');

  for (let first = 0; first < units.length; first += 4) {
    const button = document.createElement('button');
    const range = `${first + 1}–${Math.min(first + 4, units.length)}`;
    button.textContent = range;
    button.setAttribute('aria-label', `Units ${range}`);
    button.addEventListener('click', () => {
      const target = list.children[first];
      target.scrollIntoView({ block: 'start' });
      target.firstElementChild.focus({ preventScroll: true });
    });
    jump.append(button);
  }

  function render() {
    guestPanel.hidden = !showAccount || !unitStatus(units[0].id).guest;
    list.innerHTML = units.map((unit, i) => {
      const { total, done, available, active, guest } = unitStatus(unit.id);
      const status = !total ? 'Coming later' : guest ? (available ? 'Try the first activity' : 'Sign in to unlock')
        : !available ? 'Locked' : total === done ? 'Complete' : `${done} / ${total} activities done`;
      const meter = !guest && available ? `<progress value="${done}" max="${total}" aria-label="Unit ${i + 1} progress"></progress>` : '';
      const label = `<span class="unit-id">${i + 1}</span><span class="unit-name"><strong>${unit.title}</strong><small>${status}</small>${meter}</span>`;
      return `<li>${available
        ? `<button type="button" class="unit-option" data-unit="${unit.id}" ${active ? 'aria-current="true"' : ''}>${label}</button>`
        : `<div class="unit-option unavailable" tabindex="-1">${label}<span class="library-lock" aria-hidden="true"></span></div>`}</li>`;
    }).join('');
  }

  function show() {
    narration.stop();
    render();
    dialog.showModal();
    list.querySelector('[aria-current]')?.focus();
  }

  guestPanel.querySelector('button').addEventListener('click', () => {
    dialog.close();
    showAccount('signin', { name: 'units', reopen: show });
  });
  list.addEventListener('click', event => {
    const unit = event.target.closest('[data-unit]')?.dataset.unit;
    if (unit) {
      dialog.close();
      openUnit(unit);
    }
  });

  document.querySelector('#unit-selector').addEventListener('click', show);
  return { show, refresh() {
    if (dialog.open) {
      const focusedUnit = document.activeElement?.dataset.unit;
      render();
      if (focusedUnit) (list.querySelector(`[data-unit="${focusedUnit}"]`) ?? list.querySelector('[aria-current]'))?.focus();
    }
  } };
}
