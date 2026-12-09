const columns = 5;
const arrows = { forwards: '↑', backwards: '↓', left: '←', right: '→' };
const moves = { forwards: -columns, backwards: columns, left: -1, right: 1 };
const boxPlaces = {
  inside: 'Bear visible inside an open box',
  outside: 'Bear beside the box',
  top: 'Bear resting on the lid',
  front: 'Bear covering the front of the box',
  behind: 'Bear peeking from behind the box',
};

export function createToyDelivery({ task, state, report, error, finishRound }) {
  let selected;
  let step;

  function reset() {
    selected = null;
    step = 0;
  }

  function nextDirection() {
    const { path } = task();
    return Object.keys(moves).find(direction => moves[direction] === path[step + 1] - path[step]);
  }

  function prompt() {
    const { kind, clue, path, scene } = task();
    if (clue) return clue;
    const count = `Step ${step + 1} of ${path.length - 1}.`;
    if (kind === 'describe') return `${count} Which arrow moves the toy to the square with the pin?`;
    const lead = step === 0 && scene ? `${scene} ` : '';
    return `${lead}${count} Tap the ${nextDirection()} arrow to move one square.`;
  }

  function boxBoard() {
    return `<div class="delivery-box-choices choices">${task().options.map((place, i) => `<button class="quiet delivery-box-view"
      id="answer-${i}" data-answer="${i}" aria-label="${boxPlaces[place]}" ${state.roundDone ? 'disabled' : ''}>
      <span class="delivery-box-drawing box-bear-${place}" aria-hidden="true"><span class="delivery-crate"></span>
      <span class="delivery-bear">🧸</span></span></button>`).join('')}</div>`;
  }

  function mapBoard() {
    const { kind, path, options, markers } = task();
    const toy = path?.[step] ?? selected;
    const next = kind === 'describe' ? path[step + 1] : null;
    const final = kind === 'follow' ? path.at(-1) : null;
    return `<div class="delivery-yard" aria-label="Toy delivery map">${Array.from({ length: 15 }, (_, i) => {
      const row = Math.floor(i / columns) + 1;
      const column = i % columns + 1;
      const marker = markers[i];
      const target = i === next || i === final;
      const title = `Row ${row}, column ${column}${marker ? `, ${marker[1]}` : ''}${i === toy ? ', toy' : ''}${target ? ', delivery marker' : ''}`;
      const contents = `${marker ? `<span aria-hidden="true" class="delivery-landmark">${marker[0]}</span>` : ''}
        ${target ? '<span aria-hidden="true">📍</span>' : ''}
        ${i === toy ? '<span aria-hidden="true" class="delivery-toy">🧸</span>' : ''}`;
      const classes = `delivery-cell${target ? ' delivery-target' : ''}`;
      return options?.includes(i) && !state.roundDone
        ? `<button class="${classes}" id="answer-${i}" data-answer="${i}" aria-label="${title}">${contents}<span aria-hidden="true" class="delivery-tap">+</span></button>`
        : `<span class="${classes}" role="img" aria-label="${title}">${contents}</span>`;
    }).join('')}</div>`;
  }

  function board() {
    const { kind, path } = task();
    if (kind === 'box') return boxBoard();
    return mapBoard() + (path && !state.roundDone ? `<div class="choices delivery-directions" aria-label="Route directions">
      ${Object.entries(arrows).map(([direction, arrow]) => `<button class="quiet" id="delivery-${direction}" data-action="delivery-step"
        data-direction="${direction}"><span aria-hidden="true">${arrow}</span> ${direction}</button>`).join('')}
      </div>` : '');
  }

  function hintText() {
    const { kind } = task();
    if (kind === 'box') return 'Look at which part of the box hides the toy and which part you can see.';
    if (kind === 'place') return 'Find the objects in the clue first. Then look for the matching square.';
    if (kind === 'describe') return 'Start at the toy and look where the pin is, one square away.';
    return 'Forwards is up the map and backwards is down. Move only one square.';
  }

  function answer(index) {
    const { kind, options, goal } = task();
    if ((kind === 'box' ? options[index] : index) !== goal) return error(hintText(), `answer-${index}`);
    selected = index;
    return finishRound('The toy is in the right place!');
  }

  function handle(button) {
    if (button.dataset.action !== 'delivery-step' || state.roundDone) return;
    if (button.dataset.direction !== nextDirection()) return error(hintText(), button.id);
    step += 1;
    if (step === task().path.length - 1) return finishRound('You followed every step of the route!');
    return report('One square delivered. Keep going!', 'instruction');
  }

  return { reset, prompt, board, answer, handle, hint: () => report(hintText(), 'hint') };
}
