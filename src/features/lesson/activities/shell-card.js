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
  if (scene === 'four') {
    return `<div class="treasure-bay four-ways" aria-hidden="true">
      <div class="dot-square">${'<i></i>'.repeat(4)}</div>
      <div class="word-card">${numberCard(4)}four</div>
      <div class="scattered-toys">🧸 🚗<br>🪁 🧸</div>
    </div>`;
  }
  if (scene === 'fill') {
    const shell = '<span class="collect-shell">🐚</span>';
    return `<div class="treasure-bay shell-game shell-demo" aria-hidden="true">
      ${numberCard(3)}${chest(shell.repeat(3), false)}
      <div class="shell-beach">${shell.repeat(2)}</div></div>`;
  }
  const pictures = Array.from({ length: 4 }, (_, i) =>
    `<span style="--item:${i}">${toys.shell.icon}<b>${i + 1}</b></span>`).join('');
  return `<div class="treasure-bay" aria-hidden="true">
      <div class="example-treasure">${pictures}</div>
      <div class="open-chest">${treasureChest()}</div>
    </div><div class="match-cards" aria-hidden="true">${[1, 2, 3, 4, 5].map(value =>
      `<span class="${value === 4 ? 'matched' : ''}">${value}</span>`).join('')}</div>`;
}

export function createShellCard({ task, state, report, error, finishRound }) {
  // Always leave a spare so emptying the tray is not a solution.
  const shells = [0, 1, 2, 3, 4, 5];
  const packed = new Set();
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
    if (packed.size !== task().count) {
      return error(packed.size < task().count ? 'You need more shells. Try adding one.'
        : 'You have too many. Tap a shell to put it back.', 'check-shells');
    }
    finishRound(`You made a group of ${packed.size} shells. It matches the card!`);
  }
  return {
    reset: () => packed.clear(), board, handle, drop, prompt: () => task().instruction,
    hint: () => report('Read the card. Count the shells in the chest. Stop when you reach that number.', 'hint'),
  };
}
