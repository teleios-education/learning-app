export function createAnswerChoices(state) {
  function choices(numbers = [1, 2, 3, 4, 5]) {
    return `<div class="choices" aria-label="Choose a number">${numbers.map(n =>
      `<button class="number" id="answer-${n}" data-answer="${n}" ${state.roundDone ? 'disabled' : ''}>${n}</button>`
    ).join('')}</div>`;
  }

  function nearbyChoices(answer) {
    const numbers = answer === 0 ? [0, 1, 2] : answer === 20 ? [18, 19, 20] : [answer - 1, answer, answer + 1];
    const offset = (state.round + (state.stage === 'check' ? 1 : 0) + (state.alternate ? 1 : 0)) % numbers.length;
    return choices([...numbers.slice(offset), ...numbers.slice(0, offset)]);
  }

  return { choices, nearbyChoices };
}
