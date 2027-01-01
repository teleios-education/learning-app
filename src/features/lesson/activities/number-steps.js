import { depotExample, houseRoute } from './depot.js';
import { stepExample, hopAlong } from './step-examples.js';
import { digitModel } from './digit-tracing.js';
import { createCountingActivities } from './counting.js';
import { createDigitRecognizer } from './digit-recognition.js';
import { useWritingPad } from './writing-pad.js';

export function createNumberSteps(context) {
  const { activity, state, lesson, task, choices, report, error, finishRound, visuals } = context;
  const depotSort = createCountingActivities({ ...context, lesson: () => ({ type: 'sort', depot: true, speech: lesson().speech }) });
  const inkByBox = new Map();
  const retry = new Set();
  const confirmed = new Set();
  const pads = new Map();
  const recognizeDigit = createDigitRecognizer(visuals.digitStrokes);
  const sorting = () => Array.isArray(task());
  const depot = () => lesson().type === 'parcel-depot';
  let stars;
  let ordered;
  let labels;
  const descending = () => task().descending;
  const gap = () => descending().indexOf(null);
  let steps;
  let writing;
  let revealed;
  let paper;
  let active;
  const attempts = new Map();
  const counted = new Set();
  const houses = () => task().houses;
  const firstOpen = () => labels.findIndex((_,i)=>!confirmed.has(i));

  function reset() {
    if (sorting()) return depotSort.reset();
    stars = 0;
    active = 0;
    attempts.clear();
    counted.clear();
    ordered = descending() ? [descending()[gap() - 1] - 1] : [...task().numbers].sort((a, b) => a - b);
    if (task().reverse) ordered.reverse();
    labels = task().steps && !depot() ? ordered.filter((_, i) => task().steps[i] === null) : ordered;
    steps = task().steps ? [...task().steps] : ordered.map(() => null);
    writing = revealed = paper = false;
    inkByBox.clear();
    retry.clear();
    confirmed.clear();
    pads.clear();
  }

  function prompt() {
    if (sorting()) return depotSort.prompt();
    if (revealed) return 'Look at the number shown beside each writing box. Does your number match?';
    if (writing && !paper && retry.has(active)) {
      if (attempts.get(active)>=2) return 'Watch the line. Tap Try again to write the number.';
      if (depot()) return 'Tap each parcel once to count. Then tap Try again.';
      return labels[active] ? 'How many stars are in the yellow box?' : 'How many stars are in the empty box?';
    }
    if (houses()) return 'Help the postman deliver the letters. Arrange the house numbers from smallest to biggest.';
    if (descending()) return writing ? lesson().labelPrompt :
      `Count back. What number goes between ${descending()[gap()-1]} and ${descending()[gap()+1]}? Put that many stars on the yellow step.`;
    if (!writing && !depot() && task().steps) {
      const i = steps.indexOf(null);
      return `Which number comes between ${steps[i-1]} and ${steps[i+1]}? Count the stars on the yellow step.`;
    }
    if (writing && depot() && !paper) return 'Count the parcels in the yellow box. Write how many. Then tap Check.';
    if (writing) return depot() ? 'Count each group of parcels. Write how many on paper.'
      : lesson().writingPrompt;
    return depot() ? lesson().speech[task().reverse ? 'down' : 'up']
      : 'Arrange the numbers in order from smallest to biggest. Tap a number below to fill the next empty step.';
  }

  function staircase(values, focus = -1, built = null) {
    return `<ol class="star-stairs" aria-label="Number steps">${values.map((n, i) => {
      const current = i === focus;
      const count = n ?? (current && built !== null ? built : state.stage === 'guided' ? i : null);
      return `<li style="--level:${count ?? 0}" class="${current ? 'next-step' : ''}"
        ${current && n === null && built === null ? 'data-basket="next-step"' : ''}
        aria-label="${count === null ? 'Empty step' : count + (count === 1 ? ' star' : ' stars')}${current ? ', next step' : ''}">
        <b>${n ?? (current ? '?' : '')}</b>
        <span aria-hidden="true">${'⭐'.repeat(count ?? 0)}</span></li>`;
    }).join('')}</ol>`;
  }

  function teachingArt(scene) {
    if (depot()) return depotExample(scene);
    return stepExample(scene, staircase, visuals.digitStrokes);
  }

  function backSteps() {
    const row = [...descending()];
    if (state.roundDone) row[gap()] = stars;
    const picture = staircase(row, gap(), stars);
    if (writing || state.roundDone) return picture;
    return picture + `<p class="step-help">Tap Add a star for each star you need. Then tap Check.</p><div class="frame-actions">
      <button class="quiet" id="remove-star" data-action="remove-star" ${stars ? '' : 'disabled'}>Take one away</button>
      <button class="quiet" id="add-star" data-action="add-star" ${stars >= 5 ? 'disabled' : ''}>Add a star</button>
      <button class="primary" id="check-stars" data-action="check-stars">Check</button>
    </div>`;
  }

  function changeStars(action) {
    if (writing || state.roundDone) return;
    if (action === 'check-stars') {
      if (stars !== labels[0]) {
        const difference = labels[0]-stars;
        const help = difference > 0 ? `Add ${difference} more` : `Take ${-difference} away`;
        return error(`You have ${stars} ${stars===1?'star':'stars'}. ${help} to make ${labels[0]}.`, 'check-stars');
      }
      if (state.alternate) return finishRound('You found the missing step!');
      writing = true;
      return report('', 'instruction');
    }
    if (action === 'add-star' && stars < 5) stars++;
    if (action === 'remove-star' && stars > 0) stars--;
    report(state.stage === 'guided' ? stars + (stars === 1 ? ' star.' : ' stars.') : '', stars === 5 || stars === 0 ? 'check-stars' : action);
  }

  function board() {
    if (sorting()) return depotSort.board();
    if (houses()) return `<div class="post-route">
      <strong>📬 House Number Adventure</strong>
      ${houseRoute(steps, task().numbers)}
      ${state.roundDone ? '✉️ ✉️ ✉️ ✉️ ✉️' : '<p class="step-help">Tap a number or drag it to the yellow house.</p>'}
    </div>`;
    if (descending() && !writing) return backSteps();
    if (!writing && !depot()) {
      if (state.roundDone) return staircase(steps);
      const cards = task().numbers.filter(n => !steps.includes(n));
      return staircase(steps, steps.indexOf(null)) + `<div class="choices step-cards">${cards.map(n =>
        `<button class="number" id="answer-${n}" data-answer="${n}" data-drag-icon="${n}">${n}</button>`).join('')}</div>
        <p class="step-help">Tap a number or drag it to the yellow step.</p>`;
    }
    if (!writing) return (state.stage==='check' ? '<strong>🚚 '+(task().reverse?'Drive back home':'Plan your route')+'</strong>' : '') + houseRoute(steps, task().numbers,state.stage==='guided');

    const icon = depot() ? '📦' : '⭐';
    const groups = (descending() ? backSteps() : '') + `<div class="write-steps star-writing${depot() ? ' parcel-writing' : ''}" aria-label="${depot() ? 'Parcel groups' : 'Star groups'}">${labels.map((n, i) => {
      const checked = state.roundDone || confirmed.has(i);
      const large = !paper && !checked && i===active;
      const small = !paper && !checked && !large;
      const recount = large && retry.has(i);
      const stars = Array.from({length:n},(_,j) => {
        if (!recount) return '<span aria-hidden="true">'+icon+'</span>';
        const order = [...counted].indexOf(j);
        return `<button class="recount-star" id="star-${j}" data-action="count-star" data-star="${j}" aria-label="${depot()?'Parcel':'Star'} ${j+1}" aria-pressed="${order>=0}">${icon}${order<0?'':`<b>${order+1}</b>`}</button>`;
      }).join('');
      return `<div class="write-step${checked ? ' write-step-confirmed' : ''}${large ? ' current-group' : ''}${small ? ' choose-group' : ''}">
        ${small ? `<button class="select-group" data-action="select-group" data-writing-index="${i}" aria-label="Write in box ${i+1}">✏️</button>` : ''}
        ${descending() && !recount ? '' : `<div class="step-dots" ${recount?'':`role="img" aria-label="${n} ${depot() ? 'parcels' : 'stars'}"`}>${stars}</div>`}
        ${recount && attempts.get(i)>=2 ? `<div class="step-model">${digitModel(n,visuals.digitStrokes)}<button class="quiet" data-action="watch-stroke">Watch again</button></div>` : ''}
        <canvas height="180" width="225" data-write-step="${i}" aria-label="Write the number for group ${i + 1}"></canvas>
        <strong class="writing-reference" data-reference ${checked || (!paper && retry.has(i)) || (paper && revealed) ? '' : 'hidden'}>${n}</strong>
        ${checked ? '<span class="writing-confirmed">✓ Checked</span>' : paper ? '' :
          retry.has(i) ? `<button class="quiet" id="retry-box-${i}" data-writing-index="${i}" data-action="retry-box"
            aria-label="Try group ${i + 1} again">Try again</button>` :
          `<button class="quiet" id="check-box-${i}" data-writing-index="${i}" data-action="check-box"
            aria-label="Check group ${i + 1}" ${inkByBox.has(i) ? '' : 'disabled'}>Check</button>`}
      </div>`;
    }).join('')}</div>`;
    if (state.roundDone) return groups;
    return `${groups}<div class="frame-actions">
        <button class="quiet" id="clear-steps" data-action="clear-steps">Clear unchecked boxes</button>
        <button class="quiet" id="paper-steps" data-action="paper-steps" ${paper ? 'hidden' : ''}>Use paper instead</button>
        <button class="primary" id="check-writing" data-action="check-writing" ${paper && !revealed ? '' : 'hidden'}>I wrote the numbers on paper</button>
      </div>
      <p id="writing-status" class="sort-help" role="status" tabindex="-1">${paper ? '' : 'Tap Check after you write each number.'}</p>
      <button class="primary" id="confirm-writing" data-action="confirm-writing" ${paper && revealed ? '' : 'hidden'}>My numbers match</button>`;
  }

  function answer(n) {
    if (sorting()) return depotSort.answer(n);
    if (writing || descending()) return;
    const next = steps.indexOf(null);
    if (n !== ordered[next]) {
      if (houses()) return error(`Look at house ${steps[next-1]}. Which number comes after ${steps[next-1]}?`, 'answer-'+n);
      if (!depot()) return error(next === 0 ? 'Start with no stars. Which number means none?'
        : 'Which number comes after ' + steps[next - 1] + '?', 'answer-' + n);
      const direction = task().reverse ? 'less' : 'more';
      return error(next ? `Which number is one ${direction} than ${steps[next-1]}?` :
        task().reverse ? 'Which number is the biggest? Put it first.' : 'Which number is the smallest? Put it first.', `answer-${n}`);
    }
    steps[next] = n;
    writing = !steps.includes(null);
    if (houses()) {
      if (!writing) return report(`Letter delivered to house ${n}!`, 'instruction');
      writing = false;
      return finishRound('All the letters are delivered! The houses go from 1 to 5.');
    }
    // Only ordering errors trigger this retry. Handwriting has already been checked.
    if (writing && (state.alternate || task().reverse)) {
      writing = false;
      return finishRound('You put the numbers in order!');
    }
    report(writing ? '' : `${n} is in place.`, 'instruction');
  }

  function afterRender() {
    if (state.stage==='intro' && !depot()) return hopAlong(activity);
    if (state.stage === 'intro' || state.stage === 'complete' || sorting() || !writing) return;
    const current = activity.querySelector('.current-group');
    if (current) {
      const feedback = activity.querySelector('.feedback');
      const instructions = activity.querySelector('#writing-status');
      if (feedback.textContent) current.prepend(feedback);
      if (retry.has(active)) instructions.textContent = '';
      current.append(instructions);
    }
    activity.querySelectorAll('[data-write-step]').forEach(canvas => {
      const index = Number(canvas.dataset.writeStep);
      const saved = pads.get(index);
      const pad = saved ?? canvas;
      if (saved) canvas.replaceWith(saved);
      const locked = state.roundDone || confirmed.has(index);
      pad.setAttribute('aria-label', locked ? `Checked number for group ${index + 1}` : `Write the number for group ${index + 1}`);
      pad.setAttribute('aria-disabled', String(locked || paper || retry.has(index)));
      if (saved) return;
      pads.set(index, pad);
      useWritingPad(pad, segment => {
        if (!inkByBox.has(index)) {
          inkByBox.set(index, []);
          activity.querySelector(`#check-box-${index}`).disabled = false;
        }
        inkByBox.get(index).push(segment);
      }, () => !paper && !confirmed.has(index) && !retry.has(index));
    });
  }

  function status(text) {
    activity.querySelector('#writing-status').textContent = text;
  }

  function eraseBox(index) {
    const pad = pads.get(index);
    pad.getContext('2d').clearRect(0, 0, pad.width, pad.height);
    inkByBox.delete(index);
    retry.delete(index);
  }

  function checkBox(index) {
    if (paper || confirmed.has(index) || retry.has(index) || !inkByBox.has(index)) return;
    const digit = recognizeDigit(inkByBox.get(index), labels[index]);
    if (digit !== labels[index]) {
      retry.add(index);
      attempts.set(index,(attempts.get(index)??0)+1);
      const help = labels[index]===0 ? 'No stars means zero. Try writing 0.' :
          digit===null ? 'Try writing one clear number like the example.' : 'Tap each star once. Then try again.';
      return report(depot() ? 'Start with the 5 parcels in the top row.' : help, 'retry-box-'+index);
    }
    confirmed.add(index);
    active = firstOpen();
    counted.clear();
    if (confirmed.size === labels.length) return finishWriting();
    report('', 'writing-status');
    status('Checked! Write in the big box.');
  }

  function finishWriting() {
    if (descending()) return finishRound('You found the missing step and wrote ' + stars + '!');
    return finishRound('You put the numbers in order and checked your writing!');
  }

  function handle(button) {
    if (sorting()) return depotSort.handle(button);
    const { action, writingIndex } = button.dataset;
    if (descending() && ['add-star', 'remove-star', 'check-stars'].includes(action)) return changeStars(action);
    if (action === 'select-group') {
      active = Number(writingIndex);
      counted.clear();
      return report('', 'instruction');
    }
    if (action === 'watch-stroke') {
      activity.querySelectorAll('.step-model .pencil-line').forEach(line => {
        for (const animation of line.getAnimations()) {
          animation.cancel();
          animation.play();
        }
      });
      return;
    }
    if (action === 'count-star') {
      const j = Number(button.dataset.star);
      if (counted.has(j)) return status(depot()?'You counted this parcel already.':'You counted this star already.');
      counted.add(j);
      button.setAttribute('aria-pressed','true');
      button.insertAdjacentHTML('beforeend',`<b>${counted.size}</b>`);
      const done = counted.size===labels[active];
      const text = done ? `You counted ${counted.size} ${depot()?'parcels':counted.size===1?'star':'stars'}. Tap Try again.` : depot()?'Tap another parcel.':'Tap another star.';
      status('');
      activity.querySelector('.feedback').textContent = text;
      return;
    }
    if (action === 'check-box') return checkBox(Number(writingIndex));
    if (action === 'retry-box') {
      counted.clear();
      eraseBox(Number(writingIndex));
      report('', 'writing-status');
      return status('Write your number again, then tap Check.');
    }
    if (action === 'clear-steps') {
      for (const index of pads.keys()) if (!confirmed.has(index)) eraseBox(index);
      active = firstOpen();
      counted.clear();
      paper = revealed = false;
      report('', 'clear-steps');
      return status(confirmed.size ? 'Checked numbers stayed in their boxes.' : 'Write your numbers again.');
    }
    if (action === 'paper-steps') {
      paper = true;
      report('', 'check-writing');
      return status('Write the numbers you still need to check on paper. Then tap the button to compare.');
    }
    if (action === 'check-writing' && paper) {
      revealed = true;
      report('', 'confirm-writing');
      return status('Compare the numbers you wrote on paper with the numbers shown.');
    }
    if (action === 'confirm-writing' && paper && revealed) return finishWriting();
  }

  function hint() {
    if (sorting()) return depotSort.hint();
    if (houses()) return report('Look at the house before the yellow one. Count up one.', 'hint');
    if (descending() && !writing) return report('Look at the step before the yellow one. Count its stars. Take one away.', 'hint');
    if (writing && !depot()) return status(descending() ? 'Count only the stars on the yellow step.' : 'Count each star once. No stars means zero.');
    if (writing) return status('Touch the objects one at a time. Write the last number you say.');
    if (depot() && !task().reverse) return report('Start with the smallest number. Count on by one.', 'hint');
    if (task().reverse) return report('Start with the biggest number. Count back one each time.', 'hint');
    if (!depot() && steps[0] === null) return report('Which number means no stars? Put it on the first step.', 'hint');
    return report('Look below the steps. Which of those numbers would you say first when counting?', 'hint');
  }

  return {
    teachingArt, reset, prompt, board, answer, handle, hint, afterRender,
    spokenPrompt: () => depot() && !sorting() && writing && !paper && !retry.has(active) ? lesson().speech.write : prompt(),
    continueInBoard: () => !sorting() && writing,
    drop(source, target) {
      if (sorting()) return depotSort.drop(source, target);
      if (!writing && !state.roundDone && target === 'next-step' && source.answer !== undefined) answer(Number(source.answer));
    },
  };
}
