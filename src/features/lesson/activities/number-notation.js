import { tenFrame } from './boards.js';
import { placeBlocks, placeDigits } from './place-blocks.js';

const smallNumbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
  'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen'];
const tens = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const wordsToTwenty = [...smallNumbers.slice(1), tens[0]];

export function numberWord(number) {
  if (number < 20) return smallNumbers[number];
  if (number >= 100) {
    const hundred = `${smallNumbers[Math.floor(number / 100)]} hundred`;
    return number % 100 ? `${hundred} and ${numberWord(number % 100)}` : hundred;
  }
  const tensWord = tens[Math.floor(number / 10) - 2];
  return number % 10 ? `${tensWord}-${smallNumbers[number % 10]}` : tensWord;
}

export function hundredChart(missing, done) {
  const cells = Array.from({ length: 100 }, (_, index) => {
    const number = index + 1;
    const isTarget = Array.isArray(missing) ? missing.includes(number) : number === missing;
    return `<span class="${isTarget ? 'chart-target' : ''}">${isTarget && !done ? '?' : number}</span>`;
  });
  return `<div class="hundred-chart" role="group" aria-label="Hundred chart">${cells.join('')}</div>`;
}

export function createNumberNotation({ activity, state, task, choices, narration, report, error, finishRound }) {
  let step = 1;
  const currentNumber = () => task().kind === 'bridge' ? task().path[step] : task().number;

  function prompt() {
    const { kind, path } = task();
    if (kind === 'match') return 'Read the envelope. Tap the number that matches.';
    if (kind === 'read') return 'Say the number on the card. Tap the words that match.';
    if (kind === 'figure') return 'Read the number word. Write it in digits.';
    if (kind === 'word') return 'Say the number shown. Then write it in words.';
    if (kind === 'chart') return 'Find the gap in the hundred chart. Write the missing number.';
    if (kind === 'make-hundred') return 'Here are nine tens and nine ones. Add one more to make 100.';
    if (kind === 'dictation') return 'Listen to the number. Then write it in digits.';
    return `Count ${path[0] < path[1] ? 'forwards' : 'backwards'} aloud. Write the next number to rebuild the bridge.`;
  }

  function spokenPrompt() {
    const { kind, number } = task();
    if (kind === 'dictation') return `Write the number ${numberWord(number)}.`;
    if (kind === 'word') return `Write ${numberWord(number)} in words.`;
    return prompt();
  }

  function numberMailCard(kind, number) {
    const address = kind === 'word' ? number : numberWord(number);
    const modelling = state.stage === 'guided' && kind === 'match' && number > 10;
    const showBlocks = state.stage === 'guided' && task().modelBundles;
    return `<div class="number-envelope"><span aria-hidden="true">✉️</span><strong>${address}</strong></div>
      ${showBlocks ? placeBlocks(placeDigits(number), { columns: number >= 100 ? [0, 1, 2] : [1, 2] })
        : modelling ? `<div class="bus-seating">
        <div class="seat-group">${tenFrame(10, '⭐', 'star')}<strong>One full ten</strong></div>
        <div class="seat-group">${tenFrame(number - 10, '⭐', 'star')}<strong>${number - 10} more</strong></div>
      </div>` : ''}`;
  }

  function writingGuide() {
    if (state.stage !== 'guided' || task().modelBundles) return '';
    return `<details class="number-writing-guide"><summary>Number word guide</summary>
      <dl>${wordsToTwenty.map((word, i) => `<div><dt>${i + 1}</dt><dd>${word}</dd></div>`).join('')}</dl>
    </details>`;
  }

  function board() {
    const { kind, number, path, options } = task();
    if (kind === 'make-hundred') return makeHundredBoard();
    if (kind === 'read') {
      return `<div class="number-envelope"><strong>${number}</strong></div>${state.roundDone
        ? `<p class="frame-target">${numberWord(number)}</p>`
        : `<div class="choices">${options.map(n => `<button class="quiet" type="button" id="read-word-${n}"
          data-read-word="${n}">${numberWord(n)}</button>`).join('')}</div>`}`;
    }
    const wordAnswer = kind === 'word';
    let clue;
    if (kind === 'chart') clue = hundredChart(number, state.roundDone);
    else if (kind === 'bridge') {
      clue = `<ol class="path-stones" aria-label="Number bridge">${path.map((n, i) =>
        `<li class="path-stone ${i >= step && !state.roundDone ? 'missing-stone' : ''}">${i < step || state.roundDone ? n : '?'}</li>`).join('')}</ol>`;
    } else if (kind === 'dictation') {
      clue = `<div class="dictation-clue">
        ${narration.available ? '<button class="quiet" type="button" data-action="hear-number">🔊 Hear the number</button>' : ''}
        <details ${narration.available ? '' : 'open'}><summary>Read the number clue</summary><strong>${numberWord(number)}</strong></details>
      </div>`;
    } else clue = numberMailCard(kind, number);

    if (state.roundDone) {
      return clue + (kind === 'bridge' || kind === 'chart' ? ''
        : `<p class="frame-target"><strong>${number}</strong> · ${numberWord(number)}</p>`);
    }
    if (kind === 'match') return clue + choices(options) + writingGuide();
    return `${clue}<form class="number-entry" id="number-entry">
      <label for="number-response">${wordAnswer ? 'Number in words' : 'Number in digits'}</label>
      <input id="number-response" name="answer" inputmode="${wordAnswer ? 'text' : 'numeric'}"
        maxlength="${wordAnswer ? 36 : 3}" autocomplete="off" autocapitalize="off" spellcheck="false">
      <button class="primary" type="submit">Check my answer</button>
    </form>${kind === 'word' || kind === 'figure' ? writingGuide() : ''}`;
  }

  function makeHundredBoard() {
    const extras = state.roundDone ? 0 : 9;
    const bundles = state.roundDone ? 10 : 9;
    return `<div class="hundred-exchange">
      <div class="bridge-bundles" role="img" aria-label="${bundles} tens" style="--bundles: ${bundles}">
        ${'<span aria-hidden="true"></span>'.repeat(bundles)}
      </div>
      <strong>${bundles} tens</strong>
      ${tenFrame(extras, '⭐', 'star', !state.roundDone)}
      <strong>${extras} ones</strong>
      <p class="frame-target"><strong>${state.roundDone ? 100 : 99}</strong></p>
    </div>`;
  }

  function answer(value) {
    const { kind, path } = task();
    const number = currentNumber();
    const expected = kind === 'word' ? numberWord(number) : String(number);
    const normaliseWords = text => text.replace(/[-–]/g, ' ').replace(/\band\b/g, '').replace(/\s+/g, ' ').trim();
    const entry = String(value).trim().toLowerCase();
    const focus = kind === 'match' ? `answer-${value}` : 'number-response';
    if (!entry) return report('Write your answer first.', focus);
    const matches = kind === 'word' ? normaliseWords(entry) === normaliseWords(expected) : entry === expected;
    if (!matches) {
      return error(kind === 'word' ? 'Say the number slowly. Check each letter and try again.'
        : kind === 'bridge' ? 'Start at the last number you wrote and move just one step.'
          : 'Read or hear the clue once more, then check the digits.', focus);
    }
    if (kind === 'bridge' && step < path.length - 1) {
      step += 1;
      return report(`${number} fits. Keep counting.`, 'number-response');
    }
    return finishRound(kind === 'bridge' ? 'You counted all the way across the bridge!'
      : kind === 'chart' ? `Yes! ${number} fits in that gap.` : `Yes! ${numberWord(number)} is ${number}.`);
  }

  function afterRender() {
    const form = activity.querySelector('#number-entry');
    form?.addEventListener('submit', event => {
      event.preventDefault();
      answer(new FormData(form).get('answer'));
    });
  }

  function handle(button) {
    if (button.dataset.readWord !== undefined && !state.roundDone) {
      const { number } = task();
      return Number(button.dataset.readWord) === number ? finishRound(`Yes. ${number} is ${numberWord(number)}.`)
        : error('Say the number slowly. Look at each digit in order.', button.id);
    }
    if (button.dataset.action === 'hear-number') narration.speak(numberWord(currentNumber()));
    if (button.dataset.action === 'add-piece') {
      return finishRound('Ten ones make another ten. Now you have ten tens. That makes 100!');
    }
  }

  function hint() {
    const { kind, path } = task();
    const number = currentNumber();
    if (kind === 'bridge') return report(`Say the next number after ${path[step - 1]} as you count ${path[0] < path[1] ? 'forwards' : 'backwards'}.`, 'number-response');
    if (kind === 'chart') return report('Count along the row. Each step to the right adds one.', 'number-response');
    if (kind === 'make-hundred') return report('Tap the empty space on the frame. Ten full bundles of ten make 100.', 'add-piece');
    if (kind === 'word') return report(`Say the word before you write it. It begins with “${numberWord(number)[0]}”.`, 'number-response');
    if (kind === 'match') return report('Say the word out loud. Which number matches the word?', 'hint');
    if (kind === 'read') return report('Read the boxes from left to right. A zero means there are none in that box.', 'hint');
    return report('Look at Tens first. Then look at Ones.', 'number-response');
  }

  return { reset: () => { step = 1; }, prompt, spokenPrompt, board, answer, afterRender, handle, hint };
}
