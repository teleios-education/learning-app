export function treasureChest() {
  return '<span class="chest-art" aria-hidden="true"><span class="chest-lid"></span><span class="chest-inside"></span><span class="chest-body"></span><span class="chest-lock"></span></span>';
}

const numberCard = n => `<strong class="shell-number">${n}</strong>`;

function chest(contents, active) {
  return `<div class="shell-box open-chest" ${active ? 'data-basket="inside"' : ''}>
    ${treasureChest()}<div class="shell-catch">${contents}</div>
  </div>`;
}

export function matchExample(scene, toys) {
  if (scene === 'meet') {
    const words = ['one','two','three','four','five'];
    return `<div class="treasure-bay meet-cards" aria-hidden="true">${words.map((word,i)=>
      `<div style="--item:${i}"><span>${'🐚'.repeat(i+1)}</span><strong>${i+1}</strong>${word}</div>`
    ).join('')}</div>`;
  }
  if (scene === 'four') {
    return `<div class="treasure-bay four-ways" aria-hidden="true">
      <div class="dot-square">${'<i></i>'.repeat(4)}</div>
      <div class="scattered-toys">🧸 🚗<br>🪁 🧸</div>
      <div class="shell-diamond">🐚<br>🐚　🐚<br>🐚</div>
      <div class="word-card">${numberCard(4)}four</div>
    </div>`;
  }
  if (scene === 'fill') {
    const shells = [1,2,3].map(n=>`<span class="collect-shell">🐚<b>${n}</b></span>`).join('');
    return `<div class="treasure-bay shell-game shell-demo" aria-hidden="true">
      ${numberCard(3)}${chest(shells, false)}
      <div class="shell-beach">${'<span class="collect-shell origin"></span>'.repeat(3)}
        ${'<span class="collect-shell">🐚</span>'.repeat(2)}</div></div>`;
  }
  const pictures = Array.from({ length: 4 }, (_, i) =>
    `<span style="--item:${i}">${toys.shell.icon}<b>${i + 1}</b></span>`).join('');
  return `<div class="treasure-bay" aria-hidden="true">
      <div class="example-treasure">${pictures}</div>
      <div class="open-chest">${treasureChest()}</div>
    </div><div class="match-cards" aria-hidden="true">${[1, 2, 3, 4, 5].map(value =>
      `<span class="${value === 4 ? 'matched' : ''}">${value}</span>`).join('')}</div>`;
}

export function animateShells(activity) {
  const demo = activity.querySelector('.shell-demo');
  if (!demo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const origins = demo.querySelectorAll('.origin');
  demo.querySelectorAll('.shell-catch .collect-shell').forEach((shell,i)=>{
    const from = origins[i].getBoundingClientRect();
    const to = shell.getBoundingClientRect();
    const delay = 750 + i * 1200;
    shell.animate([
      {transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`},
      {transform:'translate(0,0)'}
    ], {delay, duration:750, fill:'backwards', easing:'ease-in-out'});
    shell.querySelector('b').animate([{opacity:0},{opacity:1}], {delay:delay+690,duration:160,fill:'backwards'});
  });
}

export function createShellCard({ task, state, report, error, finishRound }) {
  // Always leave a spare so emptying the tray is not a solution.
  const shells = [0, 1, 2, 3, 4, 5];
  const packed = new Set();
  let mistakes = 0;
  function token(i) {
    const inside = packed.has(i);
    const label = inside ? 'Put back shell' : 'Pack shell';
    return `<button class="collect-shell" data-shell="${i}" id="shell-${i}" data-drag-icon="🐚"
      aria-label="${label} ${i + 1}" ${state.roundDone ? 'disabled' : ''}>🐚</button>`;
  }
  function board() {
    return `<div class="treasure-bay shell-game">
      ${numberCard(task().count)}
      ${chest([...packed].map(token).join(''), true)}
      <div class="shell-beach" data-basket="outside">${shells.filter(i => !packed.has(i)).map(token).join('')}</div>
    </div>${state.roundDone ? '' : `<p class="shell-tip">Tap a shell in the chest to put it back.</p>
      <button class="primary" data-action="check-shells" id="check-shells">Check</button>`}`;
  }
  function drop({ shell }, basket) {
    const i = Number(shell);
    if (state.roundDone || !shells.includes(i)) return;
    if (basket === 'inside') packed.add(i);
    else if (basket === 'outside') packed.delete(i);
    else return;
    report(state.stage === 'guided' ? `${packed.size} in the chest.` : '', 'shell-' + i);
  }
  function handle({ dataset }) {
    if (state.roundDone) return;
    if (dataset.shell !== undefined) return drop(dataset, packed.has(Number(dataset.shell)) ? 'outside' : 'inside');
    if (dataset.action !== 'check-shells') return;
    const difference = task().count - packed.size;
    if (difference) {
      mistakes++;
      if (state.stage === 'guided' || mistakes > 1) {
        const have = `You have ${packed.size} ${packed.size === 1 ? 'shell' : 'shells'}.`;
        const help = difference > 0 ? `Add ${difference} more` : `Put ${-difference} back`;
        return error(`${have} ${help} to make ${task().count}.`, 'check-shells');
      }
      return error(packed.size < task().count ? 'You need more shells. Count as you add them.'
        : 'You have too many. Tap a shell to put it back.', 'check-shells');
    }
    finishRound(`Well done! ${packed.size} shells match the number ${task().count}.`);
  }
  return {
    reset() { packed.clear(); mistakes = 0; },
    board, handle, drop, prompt: () => task().instruction,
    hint: () => report('Read the card. Count the shells in the chest. Stop when you reach that number.', 'hint'),
  };
}
