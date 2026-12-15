export function bindDrag(activity, onDrop) {
  // Pointer events give mouse, touch and pen the same drag behaviour.
  // The ordinary buttons also work by tapping or with the keyboard.
  let drag = null;
  let ignoreDragClick = false;

  activity.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    ignoreDragClick = false;
    const source = event.target.closest('[data-drag-icon]');
    if (!source) return;
    drag = { source, id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null, target: null };
    source.setPointerCapture(event.pointerId);
  });

  function basketAt(event) {
    return document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-basket]') ?? null;
  }

  activity.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      drag.ghost = document.createElement('span');
      drag.ghost.className = 'drag-toy';
      drag.ghost.setAttribute('aria-hidden', 'true');
      const picture = drag.source.querySelector('.play-toy');
      if (picture) {
        drag.ghost.append(picture.cloneNode(true));
        drag.ghost.style.width = drag.ghost.style.height = drag.source.offsetWidth + 'px';
      } else drag.ghost.textContent = drag.source.dataset.dragIcon;
      document.body.append(drag.ghost);
      drag.source.classList.add('lifting');
    }
    drag.ghost.style.left = `${event.clientX}px`;
    drag.ghost.style.top = `${event.clientY}px`;
    const target = basketAt(event);
    if (target !== drag.target) {
      drag.target?.classList.remove('drop-hover');
      target?.classList.add('drop-hover');
      drag.target = target;
    }
  });

  function clearDrag() {
    const current = drag;
    drag = null;
    current?.target?.classList.remove('drop-hover');
    current?.source.classList.remove('lifting');
    current?.ghost?.remove();
    return current;
  }

  activity.addEventListener('pointerup', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const target = basketAt(event);
    const current = clearDrag();
    if (!current.ghost) return;
    ignoreDragClick = true;
    if (!target) return;
    onDrop(current.source.dataset, target.dataset.basket);
  });

  for (const name of ['pointercancel', 'lostpointercapture']) {
    activity.addEventListener(name, event => {
      if (drag?.id === event.pointerId) clearDrag();
    });
  }

  return function consumedClick(event) {
    if (!ignoreDragClick || event.detail === 0) return false;
    ignoreDragClick = false;
    return true;
  };
}
