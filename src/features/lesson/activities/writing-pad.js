export function useWritingPad(canvas, onInk, canWrite = () => true) {
  const context = canvas.getContext('2d');
  context.strokeStyle = '#287452';
  context.lineWidth = 5;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  let pointer = null;
  let start;
  const point = event => {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.left) * canvas.width / box.width,
      (event.clientY - box.top) * canvas.height / box.height];
  };
  canvas.addEventListener('pointerdown', event => {
    if (!canWrite() || !event.isPrimary || event.button !== 0 || pointer !== null) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    start = point(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (!canWrite() || pointer !== event.pointerId) return;
    const end = point(event);
    if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 2) return;
    context.beginPath();
    context.moveTo(...start);
    context.lineTo(...end);
    context.stroke();
    onInk([start, end]);
    start = end;
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, e => {
      if (e.pointerId === pointer) pointer = null;
    });
  }
}
