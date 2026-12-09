import { tenFrame } from './boards.js';
import { placeBlocks, placeDigits } from './place-blocks.js';

const signs = { '<': 'is less than', '=': 'is equal to', '>': 'is greater than' };
const signLabels = { '<': '&lt;', '=': '=', '>': '&gt;' };
const places = ['Least', 'Middle', 'Most'];

export function createCompareSigns({ state, task, report, error, finishRound }) {
  let ordered;
  const teams = [
    { name: 'Kites', icon: '🪁' }, { name: 'Stars', icon: '⭐' }, { name: 'Bears', icon: '🧸' },
  ];

  function prompt() {
    if (task().pair) return task().gates ? 'Compare both sides. Tap the sign to put on the gate.'
      : 'Say the comparison aloud. Tap the sign that goes between the numbers.';
    if (ordered.length === 0) return 'Arrange the teams in order from the fewest points to the most. Tap a team’s button to add its score to the list.';
    return ordered.length === 1 ? 'Of the teams left, choose the one with fewer.'
      : 'Which team has the most? Put it last.';
  }

  function scoreBoard() {
    const scores = task().teams;
    return `<div class="score-teams">${teams.map(({ name, icon }, i) => `<div class="team-card">
      <strong>${name} · ${scores[i]}</strong>
      <div class="team-points" aria-hidden="true">${`<span>${icon}</span>`.repeat(scores[i])}</div>
      ${state.roundDone || ordered.includes(i) ? '' : `<button class="quiet" id="team-${i}" data-team="${i}">Choose ${name}</button>`}
    </div>`).join('')}</div>
    <ol class="score-order" aria-label="Teams in order from least to most">${places.map((place, i) =>
      `<li><strong>${place}</strong><span>${ordered[i] === undefined ? '?' : scores[ordered[i]]}</span></li>`).join('')}</ol>`;
  }

  function signBoard() {
    const [left, right] = task().pair;
    const correctSign = left === right ? '=' : left > right ? '>' : '<';
    const score = (amount, i) => `<div class="compare-side"><strong>${task().labels?.[i] ?? amount}</strong>${task().gates
      ? (state.stage === 'guided' || task().labels ? placeBlocks(placeDigits(amount), { columns: amount >= 100 ? [0, 1, 2] : [1, 2] }) : '')
      : tenFrame(amount, '⭐', 'star')}</div>`;
    return `<div class="sign-comparison">
      ${score(left, 0)}<strong class="sign-slot" aria-label="${state.roundDone ? signs[correctSign] : 'Missing sign'}">${state.roundDone ? signLabels[correctSign] : '?'}</strong>${score(right, 1)}
      </div>${state.roundDone ? '' : `<div class="choices comparison-choices" aria-label="Choose a comparison sign">${Object.keys(signs).map((sign, i) =>
      `<button class="number" id="sign-${i}" data-sign="${signLabels[sign]}" aria-label="${signs[sign]}">${signLabels[sign]}</button>`).join('')}</div>`}`;
  }

  function handle(button) {
    if (state.roundDone) return;
    const { team, sign } = button.dataset;
    if (team !== undefined) {
      const scores = task().teams;
      const remaining = scores.filter((_, i) => !ordered.includes(i));
      const index = Number(team);
      if (scores[index] !== Math.min(...remaining)) return error('Look at the teams still waiting. Which one has the fewest points?', `team-${team}`);
      ordered.push(index);
      if (ordered.length === teams.length) return finishRound(`You ordered ${ordered.map(i => scores[i]).join(', ')} from least to most.`);
      return report(`${teams[index].name} are in place.`, 'instruction');
    }
    if (sign !== undefined) {
      const [left, right] = task().pair;
      const correctSign = left === right ? '=' : left > right ? '>' : '<';
      if (sign !== correctSign) return error(task().gates
        ? 'Compare the hundreds, then tens and ones. The wide end faces the bigger number.'
        : 'Match the stars in the same spots. The open end of the sign faces the side with extra stars.', button.id);
      return finishRound(`${left} ${signs[sign]} ${right}.`);
    }
  }

  function hint() {
    return report(task().gates ? 'Compare the places from left to right. If the amounts match, use the equals sign.'
      : task().pair ? 'Pair the stars. If both sides have the same number, use the equals sign.'
      : 'Say the scores in order. Pick the smallest score still waiting.', 'hint');
  }

  return { reset: () => { ordered = []; }, prompt, board: () => task().pair ? signBoard() : scoreBoard(), handle, hint };
}
