import { playMoney, noteValues } from './money-models.js';

function picture(value, reverse = false) {
  if (noteValues.includes(value)) {
    const motif = reverse ? '🌻' : '🦋';
    return `<span class="currency-note ${reverse ? 'note-alt' : 'note-front'}">
      <strong>${value}</strong><span aria-hidden="true">${motif}</span><small>Play note</small></span>`;
  }
  return playMoney(value, value.startsWith('₦') ? 'ng' : 'gb', { reverse });
}

function clue(value) {
  if (value.endsWith('p')) return 'Look for a little p after the number.';
  if (value.startsWith('₦')) return 'Look for the naira sign (₦) before the number.';
  return 'Look for the pound sign (£) before the number.';
}

export function createBritishMoney({ state, task, error, report, finishRound }) {
  function teachingArt({cards, reveal}) {
    const examples = cards.map(({value,name}) =>
      `<div data-money="${value}">${picture(value, reveal && noteValues.includes(value))}
        <strong ${reveal ? 'hidden' : ''}>${name}</strong></div>`).join('');
    return `<div class="gb-tray">${examples}</div>` + (reveal ?
      `<button class="quiet" data-action="show-money" data-value="${reveal}">Show me</button>
       <p role="status" class="gb-result"></p>` : '');
  }

  function handle(button) {
    if (button.dataset.action !== 'show-money') return;
    const value = button.dataset.value;
    const tray = button.previousElementSibling;
    tray.querySelectorAll('div > strong').forEach(label => { label.hidden = false; });
    const target = tray.querySelector('[data-money="' + value + '"]');
    target.classList.add('gb-match');
    button.nextElementSibling.textContent = value + ' means ' + target.lastElementChild.textContent + '. ' + clue(value);
    button.hidden = true;
  }

  function board() {
    const {choices, value, item} = task();
    const tag = item ? `<p class="gb-price">${item} · ${value}</p>` : '';
    if (state.roundDone) return tag + picture(value);
    const help = state.stage === 'guided' ? '<p>' + clue(value) + '</p>' : '';
    return tag + help + '<div class="gb-tray">' + choices.map((v,i) =>
      `<button class="quiet" id="answer-${i}" data-answer="${i}" aria-label="${v}">${picture(v,state.alternate)}</button>`).join('') + '</div>';
  }

  function answer(index) {
    const {choices,value,name} = task();
    const choice = choices[index];
    if (choice === value) return finishRound(value + ' means ' + name + '.');
    const sameUnit = choice.endsWith('p') ? value.endsWith('p') : choice[0] === value[0];
    return error(sameUnit ? 'Look at the number again. Find ' + name + '.' : clue(value), 'answer-' + index);
  }

  return { teachingArt, handle, board, answer, reset() {}, prompt: () => task().prompt,
    spokenPrompt: () => task().speech, hint: () => report(clue(task().value), 'hint') };
}
