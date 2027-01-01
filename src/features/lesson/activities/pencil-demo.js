const pencil = `<g class="pencil-tip" stroke-width=".8" stroke="#633918" aria-hidden="true">
  <g transform="rotate(35)">
    <path d="M0 0 L-4 -9 V-32 H4 V-9 Z" fill="#ffce50"/>
    <path d="M-4 -9 H4 L0 0 Z" fill="#ffe3c3"/>
    <path d="M-1 -3 H1 L0 0 Z" fill="#322836"/>
    <rect x="-4" y="-35" width="8" height="6" rx="1" fill="#fc8981"/>
    <path d="M-4 -29 H4" stroke="#777" stroke-width="2"/>
  </g></g>`;

export function playPencil(container, cues) {
  const svg = container.querySelector('.digit-model');
  const label = container.querySelector('.pencil-cue');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    label.textContent = cues.map(([, , text]) => text).join(' ');
    return;
  }
  const lines = [...container.querySelectorAll('.digit-model .pencil-line')];
  for (const line of lines) line.style.strokeDashoffset = 1;
  container.querySelector('.pencil-tip')?.remove();
  svg.insertAdjacentHTML('beforeend', pencil);
  const tip = svg.querySelector('.pencil-tip');
  let elapsed = 0;
  let previous = 0;
  const steps = [];
  for (const [i, end, text] of cues) {
    const line = lines[i];
    const total = line.getTotalLength();
    const length = Array.from(line.points).slice(1,end+1).reduce((sum,p,j) => {
      const q = line.points.getItem(j);
      return sum + Math.hypot(p.x-q.x,p.y-q.y);
    },0);
    if (i !== previous) {
      steps.push({text:'Lift your finger.', until:elapsed+=1050});
      previous = i;
    }
    const from = steps.at(-1)?.length ?? 0;
    const start = elapsed + 700;
    elapsed = start + Math.max(1050,(length-from)*14);
    steps.push({line, total, from, length, text, start, until:elapsed});
  }
  const began = performance.now();
  function draw(now) {
    if (!tip.isConnected) return;
    const time = now - began;
    for (const step of steps) {
      if (step.line && time >= step.until) step.line.style.strokeDashoffset = 1-step.length/step.total;
    }
    const step = steps.find(s=>time < s.until);
    if (!step) {
      tip.remove();
      label.textContent = 'Now it’s your turn!';
      return;
    }
    if (label.textContent !== step.text) label.textContent = step.text;
    tip.style.display = step.line ? '' : 'none';
    if (step.line) {
      if (tip.ownerSVGElement !== step.line.ownerSVGElement) step.line.ownerSVGElement.append(tip);
      const fraction = Math.max(0,(time-step.start)/(step.until-step.start));
      const distance = step.from + (step.length-step.from)*fraction;
      step.line.style.strokeDashoffset = 1-distance/step.total;
      const {x,y} = step.line.getPointAtLength(distance);
      tip.setAttribute('transform',`translate(${x} ${y})`);
    }
    requestAnimationFrame(draw);
  }
  draw(began);
}
