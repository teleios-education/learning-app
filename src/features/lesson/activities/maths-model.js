import { equalArray, sumGroup, tenFrame } from './boards.js';

const models = {
  join: ['🔵', 'Counters to join two groups'],
  compare: ['✏️', 'Drawing with matching pairs'],
  line: ['↔️', 'Number line with hops'],
  rows: ['🧁', 'Rows with the same number'],
  frame: ['🔟', 'Tray with ten spaces'],
  share: ['🍽️', 'Picture with one group for each guest'],
};

function result({ kind, a, b }) {
  switch (kind) {
    case 'join': return a + b;
    case 'frame': return b - a;
    case 'share': return a / b;
    case 'rows': return a * b;
    default: return a - b;
  }
}

function showModel({ kind, a, b, icon }) {
  switch (kind) {
    case 'join': return `<div class="model-side-by-side">${sumGroup('🔵', a, 'First group')}${sumGroup('🟠', b, 'Second group')}</div>`;
    case 'compare': return `<div class="model-pairs" role="img" aria-label="Two rows with ${a} and ${b} objects. The objects in both rows line up.">
      ${Array.from({ length: a }, (_, i) => `<span aria-hidden="true"><span>${icon}</span><span>${i < b ? icon : '·'}</span></span>`).join('')}
      </div>`;
    case 'line': return `<div class="number-path"><ol class="path-stones" aria-label="Start at ${a} and make ${b} hops back">
      ${Array.from({ length: b + 1 }, (_, i) => `<li class="path-stone">${a - b + i}</li>`).join('')}
      </ol><p>Start at ${a}. ${'← '.repeat(b)}</p></div>`;
    case 'rows': return equalArray(Array(a).fill(b), icon, 'Objects in equal rows');
    case 'frame': return tenFrame(a, icon, 'berry');
    case 'share': return equalArray(Array(b).fill(a / b), icon, 'One row for each guest');
  }
}

function reasons({ kind, a, b }) {
  switch (kind) {
    case 'join': return [`One counter stands for one toy or animal. Count both groups.`, `Count only the ${b} that came last.`];
    case 'compare': return ['Each pair has one from each group. Count the ones without a partner.', 'Count all the objects in both groups.'];
    case 'line': return ['Each arrow is one hop back. Read the number where you land.', 'Read the number where you started.'];
    case 'rows': return ['Count every item in every row once.', 'Count just the number of rows.'];
    case 'frame': return ['Each empty space needs one more berry. Count the empty spaces.', 'Count the spaces that already have a berry.'];
    case 'share': return ['Each row belongs to one guest. Count the snacks in one row.', 'Count all the snacks on the table.'];
  }
}

export function createMathsModel({ state, task, nearbyChoices, report, error, finishRound }) {
  let phase;

  function prompt() {
    if (phase === 'model') {
      return task().kind === 'join' ? 'Which picture shows the two groups side by side so you can count them together?'
        : 'Which picture shows what the story asks you to do?';
    }
    return phase === 'answer' ? 'Use the picture to find the answer.' : 'How does the picture show your answer?';
  }

  function board() {
    const { kind, text } = task();
    const story = `<p class="frame-target model-story">${text}</p>`;
    if (phase === 'model') {
      const keys = Object.keys(models);
      const index = keys.indexOf(kind);
      const offset = (index + state.round + Number(state.stage === 'check')) % 3;
      const options = [kind, keys[(index + 2) % keys.length], keys[(index + 3) % keys.length]];
      return story + `<div class="choices model-choices">${options.map((_, i) => options[(i + offset) % 3]).map(id =>
        `<button class="quiet" id="model-${id}" data-maths-model="${id}"><span aria-hidden="true">${models[id][0]} </span>${models[id][1]}</button>`).join('')}</div>`;
    }
    const visual = story + showModel(task());
    if (state.roundDone) return visual;
    if (phase === 'answer') return visual + nearbyChoices(result(task()));
    const order = (state.round + Number(state.alternate)) % 2 ? [1, 0] : [0, 1];
    return visual + `<div class="equation-answers">${order.map(i =>
      `<button class="quiet" id="model-reason-${i}" data-model-reason="${i}">${reasons(task())[i]}</button>`).join('')}</div>`;
  }

  function hintText() {
    if (phase === 'model') return 'Read the last part of the story again. Look for a picture that can show that step.';
    if (phase === 'answer') return 'Look at what the question asks you to count. Point to each thing you count once.';
    return 'Say what one object, hop or empty space in the picture stands for.';
  }

  function answer(n) {
    if (phase !== 'answer') return;
    if (n !== result(task())) return error(hintText(), `answer-${n}`);
    phase = 'reason';
    return report(`${n} is right. Now show how you know.`, 'instruction');
  }

  function handle(button) {
    if (state.roundDone) return;
    const { mathsModel, modelReason } = button.dataset;
    if (phase === 'model' && mathsModel) {
      if (mathsModel !== task().kind) return error(hintText(), button.id);
      phase = 'answer';
      return report('', 'instruction');
    }
    if (phase === 'reason' && modelReason !== undefined) {
      if (modelReason !== '0') return error(hintText(), button.id);
      return finishRound(`${result(task())} is the answer. ${reasons(task())[0]}`);
    }
  }

  return {
    reset: () => { phase = 'model'; }, prompt, board, answer, handle,
    spokenPrompt: () => phase === 'model' ? `${task().text} ${prompt()}` : prompt(),
    hint: () => report(hintText(), 'hint'),
  };
}
