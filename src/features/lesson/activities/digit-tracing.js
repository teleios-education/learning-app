// The model and the interactive pad follow the same stroke order.
export function digitModel(n, digitStrokes) {
  const lines = digitStrokes[n].map((points, i) => {
    const [x, y] = points[0];
    return `<g style="--stroke:${i}">
      <polyline points="${points.join(' ')}" stroke="#ded9f7"/>
      <polyline class="pencil-line" pathLength="1" points="${points.join(' ')}" stroke="#6845ce"/>
      <circle cx="${x}" cy="${y}" r="5" fill="#14855f" stroke="white" stroke-width="1"/>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 100 100" class="digit-model" role="img" aria-label="How to write ${n}"
    fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${lines}</svg>`;
}

function drawLine(ctx, points) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.stroke();
}

function strokeCheckpoints(points) {
  const checkpoints = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const [endX, endY] = points[i];
    const steps = Math.ceil(Math.hypot(endX - x, endY - y) / 11);
    for (let step = 1; step <= steps; step++) {
      checkpoints.push([x + (endX - x) * step / steps, y + (endY - y) * step / steps]);
    }
  }
  return checkpoints;
}

export function mountDigitTracing(canvas, { numeral, digitStrokes, fade = false, beginner = false, done = false, status, onDone }) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const digits = [...String(numeral)];
  const width = digits.length === 3 ? 120 : 180;
  const strokes = digits.flatMap((digit, i) => digitStrokes[digit].map(points =>
    points.map(([x, y]) => [(digits.length === 1 ? 90 : i * width) + x * (width / 100), y * 1.8])));
  const checkpoints = strokes.map(strokeCheckpoints);
  const ink = [];
  let strokeIndex = 0;
  let pointIndex = 0;
  let pointer = null;
  let previous;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = '#d1dfd0';
    ctx.lineWidth = 17;
    for (const [i, stroke] of strokes.entries()) {
      if (fade && !done) ctx.globalAlpha = i === strokeIndex ? Math.max(.25, 1 - pointIndex / checkpoints[i].length) : .25;
      drawLine(ctx, stroke);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#287452';
    ctx.lineWidth = 7;
    for (const line of ink) drawLine(ctx, line);
    const next = checkpoints[strokeIndex]?.[pointIndex];
    if (next && !done) {
      ctx.fillStyle = '#19704b';
      ctx.beginPath();
      ctx.arc(...next, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (done) {
    ink.push(...strokes);
    draw();
    return;
  }

  function coordinates(event) {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * canvas.width / rect.width,
      (event.clientY - rect.top) * canvas.height / rect.height];
  }

  function visit(point) {
    const next = checkpoints[strokeIndex]?.[pointIndex];
    if (next && Math.hypot(point[0] - next[0], point[1] - next[1]) <= (beginner ? 23 : 18)) pointIndex += 1;
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    const next = checkpoints[strokeIndex]?.[pointIndex];
    const point = coordinates(event);
    if (!next || Math.hypot(point[0] - next[0], point[1] - next[1]) > (beginner ? 29 : 23)) {
      status.textContent = 'Put your finger or mouse on the green dot.';
      return;
    }
    pointer = event.pointerId;
    previous = point;
    ink.push([point]);
    canvas.setPointerCapture(pointer);
    visit(point);
    draw();
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const point = coordinates(event);
    const steps = Math.ceil(Math.hypot(point[0] - previous[0], point[1] - previous[1]) / 5);
    for (let step = 1; step <= steps; step++) {
      visit([previous[0] + (point[0] - previous[0]) * step / steps,
        previous[1] + (point[1] - previous[1]) * step / steps]);
    }
    ink.at(-1).push(point);
    previous = point;
    draw();
  });
  function finishStroke(event) {
    if (pointer !== event.pointerId) return;
    pointer = null;
    if (pointIndex < checkpoints[strokeIndex].length) {
      status.textContent = 'Keep going from the green dot.';
      return;
    }
    strokeIndex += 1;
    pointIndex = 0;
    if (strokeIndex === strokes.length) return onDone();
    status.textContent = numeral === 5
      ? 'Start at the green dot and draw the dash across from left to right.'
      : 'Start the next line at the green dot.';
    draw();
  }
  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);
  canvas.addEventListener('lostpointercapture', finishStroke);
  draw();
}
