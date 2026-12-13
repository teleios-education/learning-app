export function createSurveyCards({ lesson, state, task, choices, nearbyChoices, report, error, finishRound }) {
  let index;
  let collected;
  let value;

  const measuring = () => lesson().type === 'height-survey';
  const unit = () => measuring() ? 'cm' : 'years old';
  const count = () => (task().heights ?? task().values).length;
  const labels = () => task().groups.map(([low, high]) => low === high ? `${low} ${unit()}` : `${low} to ${high} ${unit()}`);

  function reset() {
    index = 0;
    collected = task().groups.map(() => []);
    value = !measuring() && state.stage === 'check' ? task().values[0] : null;
  }

  function prompt() {
    if (index === count()) return `How many cards are in the ${labels()[task().target]} group?`;
    if (value !== null) return measuring() ? `You wrote down ${value} ${unit()}. Which group does this card go in?`
      : `This card says ${value} years old. Tap the group it belongs in.`;
    if (!measuring()) return `Open birthday card ${index + 1} of ${count()} to find the age.`;
    return `Find the ruler mark at the top of the coloured strip. Tap the matching number below.`;
  }

  function ruler() {
    const [icon, name, height] = task().heights[index];
    const big = height >= 90;
    const floor = big ? 90 : 0;
    const top = big ? 130 : 8;
    const step = big ? 10 : 1;
    const pos = n => (n - floor) * 100 / (top - floor);
    return `<div class="survey-measure">
      <strong><span aria-hidden="true">${icon} </span>${name}${big ? ' · Pretend height card' : ''}</strong>
      <div class="survey-ruler ${big ? 'survey-chart' : ''}" role="img"
        aria-label="${name} reaches the ${height} centimetre line. ${big ? 'This chart shows the top part of a ruler that starts at the floor.' : 'The ruler starts at zero at the floor.'}">
        <div class="survey-height" style="--height:${pos(height)}%" aria-hidden="true"><span>${icon}</span></div>
        ${Array.from({ length: (top - floor) / step + 1 }, (_, i) => floor + i * step).map(mark =>
          `<span aria-hidden="true" class="survey-mark" style="--mark:${pos(mark)}%"><span>${mark} cm</span></span>`).join('')}
      </div>
      <small>${big ? 'Top part of the chart. The ruler starts at 0 cm on the floor.' : '0 cm at the floor'}</small>
    </div>`;
  }

  function labelGroups() {
    return `<div class="survey-groups" aria-label="Card groups">${labels().map((label, i) => `<div class="survey-group">
      ${value === null || state.roundDone ? `<strong>${label}</strong>`
        : `<button class="quiet" id="survey-group-${i}" data-survey-group="${i}">${label}</button>`}
      <div class="survey-cards">${collected[i].map(entry => `<span class="survey-card" aria-label="${entry} ${unit()}">${entry}</span>`).join('') || '<small>No cards yet</small>'}</div>
    </div>`).join('')}</div>`;
  }

  function board() {
    const groups = labelGroups();
    if (state.roundDone) return groups;
    if (index === count()) return groups + nearbyChoices(collected[task().target].length);
    if (value !== null) return `<div class="survey-current"><span aria-hidden="true">${measuring() ? '📏' : '🎂'}</span>
      <strong>${value} ${unit()}</strong></div>` + groups;
    if (!measuring()) {
      return '<div class="survey-current"><span aria-hidden="true">✉️</span><button class="primary" id="open-survey-card" data-action="open-survey-card">Open card</button></div>' + groups;
    }
    const height = task().heights[index][2];
    return ruler() + (height >= 90 ? choices([height + 10, height - 10, height]) : nearbyChoices(height)) + groups;
  }

  function answer(n) {
    if (index === count()) {
      if (n !== collected[task().target].length) return error('Find the group in the question. Count each card in that group once.', `answer-${n}`);
      return finishRound(`You counted ${n} ${n === 1 ? 'card' : 'cards'} in the ${labels()[task().target]} group.`);
    }
    if (!measuring() || value !== null) return;
    if (n !== task().heights[index][2]) return error('Find the line that meets the top of the coloured strip. Read the number beside that line.', `answer-${n}`);
    value = n;
    return report('Height written down. Put its card in a group.', 'instruction');
  }

  function handle(button) {
    if (state.roundDone || index === count()) return;
    if (button.dataset.action === 'open-survey-card') {
      value = task().values[index];
      return report('', 'instruction');
    }
    const { surveyGroup } = button.dataset;
    if (value === null || surveyGroup === undefined) return;
    const [low, high] = task().groups[Number(surveyGroup)];
    if (value < low || value > high) return error(`Look at the number on the card. Find a group that includes ${value}.`, button.id);
    collected[Number(surveyGroup)].push(value);
    index += 1;
    value = measuring() ? null : task().values[index] ?? null;
    return report('Card sorted.', 'instruction');
  }

  function hint() {
    const clue = index === count() ? 'Count only the cards in the group named above.'
      : value !== null ? 'Find a group that includes the number on your card.'
        : measuring() ? 'Look level with the top of the coloured strip. Read the number on the ruler.' : 'Open one card at a time.';
    return report(clue, 'hint');
  }

  return { reset, prompt, board, answer, handle, hint };
}
