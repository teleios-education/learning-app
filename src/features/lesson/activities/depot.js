function pairs(top, bottom) {
  const size = Math.max(top[2], bottom[2]);
  return `<div class="delivery-pairs" style="--pairs:${size}">${[top,bottom].map(([icon,label,count]) =>
    `<div aria-label="${count} ${label}">${Array.from({ length:size }, (_,i) =>
      `<span class="${i >= Math.min(top[2],bottom[2]) ? 'extra' : ''}">${i < count ? icon : ''}</span>`).join('')}</div>`).join('')}</div>`;
}

export function depotExample(scene) {
  if (scene === 'deliver') return `<div class="delivery-example">
    <div><small>🍎</small> 🍎 → 🏠🍎</div><div>⭐ → 🏠⭐</div></div>`;
  if (scene === 'label6') return '<div class="delivery-example"><div>🍎🍎🍎🍎🍎</div><div>🍎</div><b>5 and 1 make 6</b></div>';
  if (scene === 'lids') return `<div class="delivery-example lids">${pairs(['<i></i>','lids',6],['🥤','cups',8])}<b>6 lids · 8 cups</b></div>`;
  const order = scene === 'fewest' ? [6,7,8,9] : [9,8,7,6];
  return `<div class="delivery-example route-example">${order.map(n =>
    `<div><b>${n}</b><span>${'📦'.repeat(n)}</span></div>`).join('')}</div>`;
}

export function createCompareDeliveries({ task, state, report, error, finishRound, lesson }) {
  function board() {
    const { top, bottom } = task();
    return `<section class="delivery-example">${pairs(top,bottom)}
      <div class="frame-actions">${[top,bottom].map(([icon,label,count],i) =>
        `<button class="quiet" id="answer-${i}" data-answer="${i}" ${state.roundDone ? 'disabled' : ''}>${icon} ${label} ${state.roundDone ? count : ''}</button>`).join('')}</div></section>`;
  }
  function answer(i) {
    const { top, bottom } = task();
    const [more, fewer] = top[2] > bottom[2] ? [top,bottom] : [bottom,top];
    if ([top,bottom][i] !== more) return error('Look at the yellow spaces. Which row has pictures there?', 'answer-' + i);
    finishRound(`${more[2]} is more than ${fewer[2]}. There are ${more[2]-fewer[2]} extra ${more[1].toLowerCase()}!`);
  }
  return { board, answer, reset() {}, prompt: () => lesson().speech.compare,
    hint: () => report('Match each picture on top with one below. Count the extras.', 'hint') };
}

export function houseRoute(steps, numbers) {
  const next = steps.indexOf(null);
  return `<div class="house-route"><ol>${steps.map((n,i) =>
    `<li ${i === next ? 'data-basket="next-step"' : ''}>🏠<b>${n ?? (i === next ? '?' : '')}</b></li>`).join('')}</ol>
    <div class="choices">${numbers.filter(n => !steps.includes(n)).map(n =>
      `<button class="number" id="answer-${n}" data-answer="${n}" data-drag-icon="${n}">${n}</button>`).join('')}</div></div>`;
}
