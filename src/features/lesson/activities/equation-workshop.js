import { sumGroup, sumPockets } from './boards.js';

const signs = ['+', '−', '='];
const signNames = { '+': 'plus', '−': 'minus', '=': 'equals' };

function arrange(left, operation, right, reversed = false) {
  const total = operation === '+' ? left + right : left - right;
  return reversed ? [total, '=', left, operation, right] : [left, operation, right, '=', total];
}

function familyFacts([first, second]) {
  const whole = first + second;
  return [
    arrange(first, '+', second), arrange(second, '+', first),
    arrange(whole, '−', first), arrange(whole, '−', second),
  ];
}

export function createEquationWorkshop({ state, task, report, error, finishRound }) {
  let facts;
  let index;
  let blanks;
  let filled;
  let verifying;
  const tokens = () => facts[index];
  const pending = () => blanks[filled.length];

  function reset() {
    const round = task();
    facts = round.family ? familyFacts(round.family) : [arrange(round.left, round.operation, round.right, round.reversed)];
    index = 0;
    blanks = round.family ? [2, 4]
      : round.missing ? [round.reversed ? { left: 2, right: 4 }[round.missing] : { left: 0, right: 2 }[round.missing]]
        : round.blanks ?? [];
    filled = [];
    verifying = blanks.length === 0;
  }

  function prompt() {
    const round = task();
    if (verifying && round.missing) return 'The box now has your number. Work out the result to check it.';
    if (verifying) return round.family ? 'Why does taking away one part leave the other part?'
      : 'Choose the sentence that explains why both sides show the same amount.';
    if (round.family) return 'Look at the two groups and their total. Tap numbers below to fill the empty boxes.';
    if (round.missing) return 'Look at the picture or the numbers you know. Tap the number that belongs in the empty box.';
    if (typeof tokens()[pending()] === 'string') return 'Which sign goes in the next box?';
    return 'Count the objects in the picture. Tap the number for the next empty box.';
  }

  function model() {
    const { family, missing, left, operation, right } = task();
    if (family) {
      return `<div class="part-whole"><p class="frame-target">Whole <strong>${family[0] + family[1]}</strong></p>
        <div class="sum-pair">${sumGroup('🔵', family[0], `Part: ${family[0]}`)}${sumGroup('🟡', family[1], `Part: ${family[1]}`)}</div></div>`;
    }
    if (operation === '+') {
      if (missing && !verifying && !state.roundDone) {
        return `<div class="sum-frames">${sumPockets(left, right, right, '🧸')}</div>`;
      }
      return `<div class="sum-pair">${sumGroup('🧸', left, 'Start with')}${sumGroup('🧸', right, 'Join this group')}</div>`;
    }
    if (missing === 'left' && !verifying && !state.roundDone) {
      return `<div class="sum-pair">${sumGroup('🔵', left - right, 'Left over')}${sumGroup('🟡', right, 'Taken away')}</div>`;
    }
    if (missing === 'right' && !verifying && !state.roundDone) {
      return `<div class="sum-pair">${sumGroup('🔵', left, 'Start with')}${sumGroup('🔵', left - right, 'Left over')}</div>`;
    }
    return `<div class="equation-picture">${sumGroup('🧸', left, 'Start with')}${sumGroup('🧸', right, 'Take away')}</div>`;
  }

  function sentence() {
    return `<p class="sum-equation">${tokens().map((token, position) => {
      if (verifying && task().missing && !state.roundDone && position === (task().reversed ? 0 : 4)) return '<span aria-label="Result to check">?</span>';
      const slot = blanks.indexOf(position);
      if (slot < 0 || state.roundDone) return `<span>${token}</span>`;
      return `<span class="equation-cell ${position === pending() ? 'equation-cursor' : ''}">${filled[slot] ?? '<span aria-label="Blank">□</span>'}</span>`;
    }).join(' ')}</p>`;
  }

  function tilePalette() {
    const expected = tokens()[pending()];
    const numbers = tokens().filter(token => typeof token === 'number');
    const tiles = typeof expected === 'string' ? signs
      : [...new Set([...numbers, expected < 20 ? expected + 1 : expected - 1])].sort((a, b) => a - b);
    return `<div class="choices" aria-label="Choose a tile">${tiles.map((value, i) =>
      `<button class="number" id="equation-tile-${i}" data-equation-tile="${value}" aria-label="${signNames[value] ?? value}">${value}</button>`).join('')}</div>
      ${filled.length ? '<button class="quiet" id="undo-equation" data-action="undo-equation">Undo last tile</button>' : ''}`;
  }

  function verificationOptions() {
    const { family, missing, left, operation, right } = task();
    if (missing) {
      const result = operation === '+' ? left + right : left - right;
      return [String(result), String(result === 20 ? 19 : result + 1)];
    }
    if (family) {
      const [first, second] = family;
      return [`Take ${first} away from ${first + second} and the other part, ${second}, is left.`,
        `Take ${first} away and all ${first + second} are still there.`];
    }
    const total = operation === '+' ? left + right : left - right;
    return [`Both sides show ${total}.`, 'The side with a plus sign is always larger.'];
  }

  function verification() {
    const answers = verificationOptions();
    const order = state.round % 2 ? [1, 0] : [0, 1];
    return `<div class="equation-answers">${order.map(i =>
      `<button class="quiet" id="verify-equation-${i}" data-verify-equation="${i}">${answers[i]}</button>`).join('')}</div>`;
  }

  function board() {
    const completedFacts = facts.slice(0, index);
    return model() + (completedFacts.length
      ? `<ul class="fact-keys" aria-label="Facts you built">${completedFacts.map(fact => `<li>🔑 ${fact.join(' ')}</li>`).join('')}</ul>` : '')
      + sentence() + (state.roundDone ? '' : verifying ? verification() : tilePalette());
  }

  function handle(button) {
    if (state.roundDone) return;
    const { action, equationTile, verifyEquation } = button.dataset;
    if (action === 'undo-equation') {
      filled.pop();
      return report('', 'equation-tile-0');
    }
    if (verifyEquation !== undefined) {
      if (verifyEquation !== '0') return error('Check both sides again. Both sides of the equals sign should show the same amount.', button.id);
      return finishRound(task().missing ? 'That number fits. Both sides match!' : 'You showed that both sides match!');
    }
    if (equationTile === undefined || verifying) return;
    const expected = tokens()[pending()];
    if (equationTile !== String(expected)) return error('Check the picture or the numbers you already have. Then try the next tile again.', button.id);
    filled.push(expected);
    if (filled.length < blanks.length) return report('', 'equation-tile-0');
    if (index + 1 < facts.length) {
      index += 1;
      filled = [];
      return report('One key found! Finish the next fact.', 'instruction');
    }
    if (task().reason || task().missing) {
      verifying = true;
      return report('Now check why it works.', 'instruction');
    }
    return finishRound(task().family ? 'You made all four related facts!' : 'You wrote the number sentence!');
  }

  function hint() {
    const { missing, family } = task();
    if (verifying) return report('Work out each side of the equals sign. Both sides must make the same number.', 'hint');
    if (missing) return report('Look at the two numbers you know. Count up from the smaller number, or add the two numbers to find how many there were at the start.', 'hint');
    if (family) return report('The two parts join to make the whole. Start with the whole when you take one part away.', 'hint');
    return report('Start with the first picture. Choose plus to join, minus to take away, and equals when you show the result.', 'hint');
  }

  return { reset, prompt, board, handle, hint };
}
