import { tenFrame } from './boards.js';
export function createTracing({ activity, state, lesson, task, choices, render, report, error, finishRound, visuals }) {
  let traceReady = false;
  const { digitStrokes } = visuals;

  function prompt() {
    if (!traceReady) return 'How many stars are in the frame? Choose the matching number.';
    return task().count === 5
      ? 'Start at the green dot. Go down and around, then draw the top dash.'
      : `Start at the green dot and trace the number ${task().count}.`;
  }

  function answer(n) {
    if (n !== task().count) return error('Count the stars one at a time. Then choose their number.', `answer-${n}`);
    traceReady = true;
    return report('You found it! Now write the number.', 'instruction');
  }

  function hint() {
    if (traceReady) {
      activity.querySelector('#trace-status').textContent = 'Start at the green dot. Follow the wide line slowly.';
      return;
    }
    return error('Point to one star at a time. If there are no stars, the number is zero.', 'hint');
  }

  function numeralBoard() {
    const n = task().count;
    if (!traceReady) {
      const range = (lesson().largestChoice ?? 10) + 1;
      const numbers = [n, (n + 2) % range, (n + 5) % range];
      const rotation = (state.round + (state.stage === 'check' ? 1 : 0) + (state.alternate ? 1 : 0)) % numbers.length;
      return tenFrame(n, '⭐', 'star') + choices([...numbers.slice(rotation), ...numbers.slice(0, rotation)]);
    }
    return `<p class="trace-target">Write <strong>${n}</strong></p>
      <canvas id="trace-pad" width="360" height="180" aria-label="Draw the number ${n}"></canvas>
      <p id="trace-status" class="trace-status" role="status">${n === 5 ? (state.roundDone ? '' : 'Go down and around first.') : 'Follow one line at a time.'}</p>
      <div class="frame-actions">
        ${state.roundDone ? '' : '<button class="quiet" id="clear-trace" data-action="clear-trace">Start over</button><button class="quiet" data-action="paper-trace">Use paper instead</button>'}
      </div>
      <div id="paper-trace" hidden>
        <p>Copy the number onto paper. Ask a grown-up to look at it with you.</p>
        <button class="quiet" data-action="finish-trace">I wrote it on paper</button>
      </div>`;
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

  function setupTrace() {
    const canvas = activity.querySelector('#trace-pad');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const digits = [...String(task().count)];
    const strokes = digits.flatMap((digit, i) => digitStrokes[digit].map(points =>
      points.map(([x, y]) => [(digits.length === 1 ? 90 : i * 180) + x * 1.8, y * 1.8])));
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
      for (const stroke of strokes) drawLine(ctx, stroke);
      ctx.strokeStyle = '#287452';
      ctx.lineWidth = 7;
      for (const line of ink) drawLine(ctx, line);
      const next = checkpoints[strokeIndex]?.[pointIndex];
      if (next && !state.roundDone) {
        ctx.fillStyle = '#19704b';
        ctx.beginPath();
        ctx.arc(...next, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (state.roundDone) {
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
      if (next && Math.hypot(point[0] - next[0], point[1] - next[1]) <= 18) pointIndex += 1;
    }

    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
      const next = checkpoints[strokeIndex]?.[pointIndex];
      const point = coordinates(event);
      if (!next || Math.hypot(point[0] - next[0], point[1] - next[1]) > 23) {
        activity.querySelector('#trace-status').textContent = 'Put your finger or mouse on the green dot.';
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
        activity.querySelector('#trace-status').textContent = 'Keep going from the green dot.';
        return;
      }
      strokeIndex += 1;
      pointIndex = 0;
      if (strokeIndex === strokes.length) return finishRound('You wrote the number!');
      activity.querySelector('#trace-status').textContent = task().count === 5
        ? 'Start at the green dot and draw the dash across from left to right.'
        : 'Start the next line at the green dot.';
      draw();
    }
    canvas.addEventListener('pointerup', finishStroke);
    canvas.addEventListener('pointercancel', finishStroke);
    canvas.addEventListener('lostpointercapture', finishStroke);
    draw();
  }

  function handle(button) {
    const { action } = button.dataset;
    if (action === 'clear-trace') return render('clear-trace');
    if (action === 'paper-trace') {
      const paper = activity.querySelector('#paper-trace');
      paper.hidden = false;
      paper.querySelector('button').focus();
      return;
    }
    if (action === 'finish-trace') return finishRound('Well done for writing it on paper!');
  }

  return { reset: () => { traceReady = false; }, prompt, hint, answer, board: numeralBoard, afterRender: setupTrace, handle };
}
