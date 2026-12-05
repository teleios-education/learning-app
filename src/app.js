import { digitStrokes, lessons, shapeTiles, toys, units } from './lessons.js';
import { createProgress } from './accounts.js';
import { makeQuizQuestions, unitQuizzes } from './quizzes.js';

const activity = document.querySelector('#activity');
const trail = document.querySelector('#trail');
const guide = document.querySelector('#guide');
const unitPicker = document.querySelector('#unit-picker');
const unitList = document.querySelector('#unit-list');
const resumeLesson = document.querySelector('#resume-lesson');
document.querySelector('#unit-activities').open = !matchMedia('(max-width: 690px)').matches;
const ifeRecording = new Audio('./IfeMath.m4a');
ifeRecording.preload = 'none';
const quizLimits = Object.fromEntries(unitQuizzes.map(quiz => [quiz.id, quiz.skills.length]));
const progress = createProgress(lessons.map(entry => entry.id), quizLimits);
const openReleasedUnits = true; // Temporary access to the first unfinished activity in each released unit.
let completed = progress.count();

let index = Math.min(completed, lessons.length - 1);
let stage = completed === lessons.length ? 'complete' : 'intro';
let round = 0;
let alternate = false;
let items = [];
let selected = -1;
let counted = [];
let group = 0;
let message = '';
let needsFreshCheck = false;
let roundDone = false;
let chestOpened = false;
let placedCount = 0;
let portions = [];
let robotTile = 0;
let marketCoins = [];
const marketCurrencyKey = 'number-explorers:market-currency';
let marketCurrency = 'ng';
try {
  if (localStorage.getItem(marketCurrencyKey) === 'gb') marketCurrency = 'gb';
} catch { /* Use Nigerian naira by default. */ }
let towerCount = 0;
let storySignChosen = false;
let traceReady = false;

const phases = { intro: 'Meet it', guided: 'Practise together', check: 'Your turn', complete: 'Well done!' };
const sounds = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const voicePicker = document.querySelector('#narration-voice');
const voiceKey = 'number-explorers:narration-voice';
let voiceChoice = '';
try { voiceChoice = localStorage.getItem(voiceKey) || ''; } catch { /* Use the automatic voice. */ }

function voiceRank(voice) {
  const locale = voice.lang.toLowerCase().replace('_', '-');
  const quality = /natural|neural|premium|enhanced|wavenet|studio/i.test(voice.name) ? 100
    : /google|siri|shelley|sandy|ava|serena|kate|allison|susan/i.test(voice.name) ? 40 : 0;
  const accent = /^en-(ng|gb)$/.test(locale) ? 15 : 0;
  return quality + accent + (voice.localService ? 5 : 0);
}

function englishVoices() {
  return speechSynthesis.getVoices()
    .filter(voice => /^en(?:[-_]|$)/i.test(voice.lang))
    .sort((a, b) => voiceRank(b) - voiceRank(a));
}

function updateVoicePicker() {
  const options = englishVoices().map(voice => new Option(
    `${voice.name} (${voice.lang})`, voice.voiceURI,
  ));
  voicePicker.replaceChildren(new Option('Automatic', ''), ...options);
  if (options.some(option => option.value === voiceChoice)) voicePicker.value = voiceChoice;
}

function speak(text) {
  if (!sounds) return;
  stopIfe();
  speechSynthesis.cancel();
  const voices = englishVoices();
  const voice = voices.find(option => option.voiceURI === voiceChoice) ?? voices[0];
  const speech = new SpeechSynthesisUtterance(text);
  if (voice) speech.voice = voice;
  speech.lang = voice?.lang || 'en-GB';
  speech.rate = 0.94;
  speechSynthesis.speak(speech);
}

function stopIfe() {
  ifeRecording.pause();
  if (ifeRecording.currentTime > 0) ifeRecording.currentTime = 0;
  const button = document.querySelector('#hear-ife');
  if (button) button.textContent = 'Hear it with Ife';
}

ifeRecording.addEventListener('ended', stopIfe);

async function playIfe(button) {
  if (!ifeRecording.paused) return stopIfe();
  if (sounds) speechSynthesis.cancel();
  button.textContent = 'Stop recording';
  try {
    await ifeRecording.play();
  } catch (error) {
    if (error.name !== 'AbortError' && button.isConnected) {
      button.textContent = 'Try recording again';
    }
  }
}

function lesson() { return lessons[index]; }
function unitAt(i) { return lessons[i]?.id.split('-')[0]; }
const unitById = new Map(units.map(unit => [unit.id, unit]));
const lessonIndexesByUnit = new Map(units.map(unit => [unit.id, []]));
lessons.forEach((_, i) => lessonIndexesByUnit.get(unitAt(i)).push(i));

function isDone(i) {
  return progress.isComplete(lessons[i]?.id);
}

function firstUnfinishedInUnit(unitId) {
  return lessonIndexesByUnit.get(unitId).find(i => !isDone(i));
}

function canOpenLesson(i) {
  if (!lessons[i]) return false;
  const next = openReleasedUnits ? firstUnfinishedInUnit(unitAt(i)) : completed;
  return isDone(i) || i === next;
}

function openLesson(nextIndex) {
  if (!canOpenLesson(nextIndex) || (nextIndex === index && stage !== 'complete')) return;
  index = nextIndex;
  enter('intro');
}
function rounds() { return stage === 'guided' ? lesson().guided : alternate ? lesson().retry : lesson().check; }
function task() { return rounds()[round]; }
function groups() { return [...new Set(task())]; }
function initRound() {
  items = lesson().type === 'sort' ? task().map(type => ({ type, placed: false })) : [];
  selected = -1;
  counted = [];
  group = 0;
  roundDone = false;
  chestOpened = false;
  placedCount = task().start ?? 0;
  portions = Array(task().guests ?? 0).fill(0);
  robotTile = task().origin ?? 0;
  marketCoins = [];
  towerCount = 0;
  storySignChosen = false;
  traceReady = false;
  message = '';
}

function enter(next) {
  stopIfe();
  if (sounds) speechSynthesis.cancel();
  stage = next;
  round = 0;
  alternate = false;
  message = '';
  needsFreshCheck = false;
  if (next === 'guided' || next === 'check') initRound();
  render('activity-title');
}

function renderTrail() {
  const activeUnit = unitById.get(unitAt(index));
  const indexes = lessonIndexesByUnit.get(activeUnit.id);
  const done = indexes.filter(isDone).length;
  document.querySelector('#unit-code').textContent = `GRADE 1 · ${activeUnit.id}`;
  document.querySelector('#trail-heading').textContent = activeUnit.title;
  document.querySelector('#unit-progress').textContent = `${done} / ${indexes.length} done`;
  resumeLesson.hidden = completed >= lessons.length || index === completed
    || (stage === 'complete' && index + 1 === completed);
  trail.innerHTML = indexes.map((i, position) => {
    const entry = lessons[i];
    const finished = isDone(i);
    const locked = !canOpenLesson(i);
    const status = finished ? 'Done' : locked ? 'Locked' : 'Ready to play';
    return `<li><button type="button" class="trail-item" data-lesson="${i}" ${locked ? 'disabled' : ''} ${i === index ? 'aria-current="step"' : ''}>
      <span class="step-n" aria-hidden="true">${finished ? '✓' : position + 1}</span><span>${entry.short}<small>${status}</small></span></button></li>`;
  }).join('');
}

const quizDialog = document.querySelector('#quiz');
const quizContent = document.querySelector('#quiz-content');
const leaveQuizDialog = document.querySelector('#leave-quiz');
const quizById = new Map(unitQuizzes.map(quiz => [quiz.id, quiz]));
const quizAfter = new Map(unitQuizzes.map(quiz => [quiz.units.at(-1), quiz]));
let quizRun = null;

function canTakeQuiz(quiz) {
  const activities = quiz.units.map(id => lessonIndexesByUnit.get(id));
  return activities.every(indexes => indexes.length && (openReleasedUnits || indexes.every(isDone)));
}

function quizBestLabel(id) {
  const best = progress.bestQuizScore(id);
  return best === null ? '' : `Best score: ${best}/${quizLimits[id]}`;
}

function quizOption(quiz) {
  const label = `<span class="unit-id" aria-hidden="true">⭐</span><span><strong>${quiz.title}</strong>
    <small>${quiz.units.join(' + ')} · ${canTakeQuiz(quiz) ? `${quizLimits[quiz.id]} questions` : 'Finish both units to play'}</small>
    <small data-quiz-best="${quiz.id}">${quizBestLabel(quiz.id)}</small></span>`;
  return `<li class="quiz-unit-option">${canTakeQuiz(quiz)
    ? `<button class="unit-option" data-quiz="${quiz.id}">${label}</button>`
    : `<div class="unit-option unavailable">${label}</div>`}</li>`;
}

function warnBeforeUnload(event) {
  event.preventDefault();
  event.returnValue = true;
}

function startQuiz(quiz, fromPicker) {
  if (!quiz || !canTakeQuiz(quiz)) return;
  stopIfe();
  if (sounds) speechSynthesis.cancel();
  if (fromPicker) unitPicker.close();
  quizRun = { quiz, fromPicker, questions: makeQuizQuestions(quiz), index: 0, selected: null, score: 0, finished: false };
  window.addEventListener('beforeunload', warnBeforeUnload);
  document.querySelector('#quiz-title').textContent = quiz.title;
  if (!quizDialog.open) quizDialog.showModal();
  renderQuiz();
}

function renderQuiz() {
  const { quiz, questions, index, selected, score, finished } = quizRun;
  const task = questions[index];
  const leave = document.querySelector('#exit-quiz');
  leave.textContent = finished ? 'Close' : 'Leave quiz';
  if (!task) {
    quizContent.innerHTML = `<div class="quiz-results">
      <span aria-hidden="true">⭐</span><h3 id="quiz-step" tabindex="-1">Quiz complete!</h3>
      <p>You got <strong>${score} out of ${questions.length}</strong> correct.</p>
      <p data-quiz-best="${quiz.id}">${quizBestLabel(quiz.id)}</p>
      <div class="choices"><button class="primary" data-quiz-action="retry">Try a new quiz</button>
        <button class="quiet" data-quiz-action="exit">Back to Maths</button></div>
    </div>`;
    document.querySelector('#quiz-step').focus();
    return;
  }
  const answered = selected !== null;
  const correct = answered && task.choices[selected] === task.answer;
  quizContent.innerHTML = `<p class="quiz-number">Question ${index + 1} of ${questions.length}</p>
    <h3 id="quiz-step" tabindex="-1">${task.prompt}</h3>
    ${task.art.length ? `<div class="quiz-art" role="group" aria-label="Pictures for this question">${task.art.map(icon => `<span>${icon}</span>`).join('')}</div>` : ''}
    <div class="quiz-answers">${task.choices.map((choice, i) => {
      const result = !answered ? '' : choice === task.answer ? ' quiz-correct' : i === selected ? ' quiz-missed' : '';
      return `<button class="quiet${result}" data-quiz-answer="${i}" ${answered ? 'disabled' : ''}>${choice}</button>`;
    }).join('')}</div>
    ${answered ? `<div id="quiz-feedback" class="quiz-feedback" role="status" tabindex="-1">
      <strong>${correct ? 'That’s right!' : `The answer is ${task.answer}.`}</strong> ${task.explanation}
    </div><button class="primary" data-quiz-action="next">${index + 1 === questions.length ? 'See results' : 'Next question'}</button>`
    : sounds ? '<button class="quiet" data-quiz-action="hear">Hear it</button>' : ''}`;
  document.querySelector(answered ? '#quiz-feedback' : '#quiz-step').focus();
}

function closeQuiz(returnToActivity = true) {
  const { quiz, fromPicker } = quizRun;
  window.removeEventListener('beforeunload', warnBeforeUnload);
  if (sounds) speechSynthesis.cancel();
  if (leaveQuizDialog.open) leaveQuizDialog.close();
  quizRun = null;
  quizDialog.close();
  if (!returnToActivity) return;
  if (fromPicker) {
    showUnitPicker();
    unitList.querySelector(`[data-quiz="${quiz.id}"]`)?.focus();
  } else {
    (activity.querySelector('[data-quiz]') ?? document.querySelector('#activity-title'))?.focus();
  }
}

function requestQuizExit() {
  if (quizRun.finished) return closeQuiz();
  if (sounds) speechSynthesis.cancel();
  if (!leaveQuizDialog.open) leaveQuizDialog.showModal();
}

quizDialog.addEventListener('cancel', event => {
  event.preventDefault();
  requestQuizExit();
});

leaveQuizDialog.addEventListener('click', event => {
  if (event.target.closest('#discard-quiz')) closeQuiz();
});

window.addEventListener('pagehide', () => {
  if (quizRun) closeQuiz(false);
});

quizDialog.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !quizRun) return;
  const { quizAction, quizAnswer } = button.dataset;
  if (quizAnswer !== undefined && quizRun.selected === null) {
    quizRun.selected = Number(quizAnswer);
    const task = quizRun.questions[quizRun.index];
    if (task.choices[quizRun.selected] === task.answer) quizRun.score += 1;
    if (quizRun.index + 1 === quizRun.questions.length) {
      quizRun.finished = true;
      window.removeEventListener('beforeunload', warnBeforeUnload);
      progress.recordQuizScore(quizRun.quiz.id, quizRun.score);
    }
    return renderQuiz();
  }
  if (quizAction === 'exit') return requestQuizExit();
  if (quizAction === 'hear') {
    const task = quizRun.questions[quizRun.index];
    return speak(`${task.prompt} Your choices are ${task.choices.join(', ')}.`);
  }
  if (quizAction === 'next' && quizRun.selected !== null) {
    quizRun.index += 1;
    quizRun.selected = null;
    return renderQuiz();
  }
  if (quizAction === 'retry') startQuiz(quizRun.quiz, quizRun.fromPicker);
});

function renderUnitPicker() {
  unitList.innerHTML = units.map(unit => {
    const indexes = lessonIndexesByUnit.get(unit.id);
    const available = indexes.some(canOpenLesson);
    const done = indexes.filter(isDone).length;
    const active = unit.id === unitAt(index);
    const status = !indexes.length ? 'Coming later' : !available ? 'Locked'
      : done === indexes.length ? 'Complete' : `${done} / ${indexes.length} activities done`;
    const label = `<span class="unit-id">${unit.id}</span><span><strong>${unit.title}</strong><small>${status}</small></span>`;
    const quiz = quizAfter.get(unit.id);
    return `<li>${available
      ? `<button type="button" class="unit-option" data-unit="${unit.id}" ${active ? 'aria-current="true"' : ''}>${label}</button>`
      : `<div class="unit-option unavailable">${label}</div>`}</li>${quiz ? quizOption(quiz) : ''}`;
  }).join('');
}

function prompt() {
  if (stage === 'intro') return `${lesson().intro} ${lesson().model}`;
  if (roundDone) return 'You got it! Tap continue.';
  if (lesson().type === 'sort') {
    if (items.some(item => !item.placed)) return selected < 0
      ? 'Drag each toy into the basket with the same picture.'
      : `Now tap a basket for the ${toys[items[selected].type].label}.`;
    return `Touch each ${toys[groups()[group]].label} once. How many are in this basket?`;
  }
  if (lesson().type === 'count') return `Touch each ${toys[task().toy].label} once. How many are there altogether?`;
  if (lesson().type === 'zero') return placedCount > task().count
    ? 'Drag each egg from the nest into the basket.' : 'How many eggs are in the nest now?';
  if (lesson().type === 'frame') return `Put ${task().count} ${lesson().piecePlural} in the frame. Tap an empty space to add one.`;
  if (lesson().type === 'teen-bus') return `Make ${task().count} passengers. Start with ten and tap to add more.`;
  if (lesson().type === 'number-path') return 'Which number is missing from the trail?';
  if (lesson().type === 'compare') return `Which tray has ${task().question} stars? Choose “Equal” if both have the same number.`;
  if (lesson().type === 'number-order') return task().path ? 'Which number goes between the two stones?'
    : 'Tap the smallest number still left. Put the stones in order.';
  if (task().clue) return task().clue;
  if (lesson().type === 'count-by') return placedCount < task().groups
    ? `Tap each group and count in ${task().step}s.` : 'How many are there altogether?';
  if (lesson().type === 'place-value') return `Build ${task().count}. Add towers of ten and houses worth one.`;
  if (lesson().type === 'patterns') return 'Which shape belongs in the pattern?';
  if (lesson().type.startsWith('add-')) return additionPrompt();
  if (lesson().type.startsWith('subtract-')) return subtractionPrompt();
  if (isSharingRound()) return sharingPrompt();
  if (lesson().type.startsWith('fraction-')) return fractionPrompt();
  if (lesson().type.startsWith('home-')) return homePrompt();
  if (lesson().type === 'trace') return traceReady
    ? task().count === 5
      ? 'Start at the green dot. Go down and around, then draw the top dash.'
      : `Start at the green dot and trace the number ${task().count}.`
    : 'How many stars are in the frame? Choose the matching number.';
  return chestOpened
    ? 'Count the treasures. Choose the number that matches.'
    : 'Open the treasure chest to see what’s inside.';
}

function spokenPrompt() {
  if (stage === 'intro') {
    const introductions = [
      'Let’s tidy up together. Find a bear, and drag it into the basket with a bear on it. If you like, you can tap the bear, then tap its basket.',
      'Teddy’s ready for a picnic! Let’s pack some snacks. Touch one snack at a time, and count out loud. The last number you say tells you how many there are.',
      'Ready to hunt for treasure? Count what’s inside the box. If you see two stars, choose the number two. Now it’s your turn!',
    ];
    return introductions[index] ?? prompt();
  }
  if (roundDone) return 'You got it! Tap continue when you’re ready.';
  if (lesson().type === 'sort' && items.some(item => !item.placed) && selected < 0) {
    return 'Pick a toy. Can you find the basket with the same picture? Drag it over and let go.';
  }
  return prompt();
}

function counters(type, count) {
  return `<div class="tokens" aria-label="Objects to count">${Array.from({ length: count }, (_, i) => {
    const position = counted.indexOf(i);
    return `<button class="token ${position >= 0 ? 'counted' : ''}" data-count="${i}" id="count-${i}" aria-label="${toys[type].label} ${i + 1}${position >= 0 ? ', counted' : ''}" aria-pressed="${position >= 0}" ${roundDone ? 'disabled' : ''}><span aria-hidden="true">${toys[type].icon}</span>${position >= 0 && stage === 'guided' ? `<b aria-hidden="true">${position + 1}</b>` : ''}</button>`;
  }).join('')}</div>`;
}

function choices(numbers = [1, 2, 3, 4, 5]) {
  return `<div class="choices" aria-label="Choose a number">${numbers.map(n =>
    `<button class="number" id="answer-${n}" data-answer="${n}" ${roundDone ? 'disabled' : ''}>${n}</button>`
  ).join('')}</div>`;
}

function addends() {
  const type = lesson().type;
  if (type === 'add-story') return [task().left, task().right];
  if (type === 'add-bond') {
    const [target, known] = task();
    return [known, target - known];
  }
  if (type === 'add-rocket') return [...task()].sort((a, b) => b - a);
  return task();
}

function additionPrompt() {
  const type = lesson().type;
  const [first, extra] = addends();
  if (type === 'add-story') return task().story;
  if (type === 'add-bond') return placedCount < extra
    ? `Make ${first + extra}. Tap to add berries until the tray is full.`
    : 'How many berries did you add?';
  if (placedCount === extra) return type === 'add-rocket'
    ? 'Where did the rocket land?' : 'How many are there altogether?';
  if (type === 'add-parade') return 'Bring the two animal groups together.';
  if (type === 'add-rocket') return `Start at ${first}. Make ${extra} forward jumps, one at a time.`;
  if (type === 'add-treasure') return `Start with ${first}. Add the ${extra} extra gems. Fill the first frame before the second.`;
  return `Start with ${first}. Put ${extra} more ${extra === 1 ? 'apple' : 'apples'} on the plate.`;
}

function nearbyChoices(answer) {
  const numbers = answer === 20 ? [18, 19, 20] : [answer - 1, answer, answer + 1];
  const offset = (round + (stage === 'check' ? 1 : 0) + (alternate ? 1 : 0)) % numbers.length;
  return choices([...numbers.slice(offset), ...numbers.slice(0, offset)]);
}

function sumFrame(size, first, extra, icon) {
  return `<div class="sum-frame" role="group" aria-label="${first} to start, ${extra} added">
    ${Array.from({ length: size }, (_, i) => {
      const style = i < first ? 'base-counter' : i < first + extra ? 'added-counter' : '';
      return `<span class="${style}" aria-hidden="true">${style ? icon : ''}</span>`;
    }).join('')}
  </div>`;
}

function sumPockets(first, extra, filled, icon) {
  return sumFrame(10, Math.min(first, 10), Math.max(0, Math.min(filled, 10 - first)), icon)
    + (first + extra > 10 ? sumFrame(10, Math.max(0, first - 10), Math.max(0, filled - Math.max(0, 10 - first)), icon) : '');
}

function sumGroup(icon, count, label) {
  return `<div class="sum-group" role="group" aria-label="${label}: ${count}">
    <strong>${label}</strong>
    <div class="sum-objects" aria-hidden="true">${count ? `<span>${icon}</span>`.repeat(count) : '<small>None left</small>'}</div>
  </div>`;
}

function rocketTrack(first, extra) {
  const landed = first + placedCount;
  return `<div class="number-path rocket-path"><ol class="path-stones" aria-label="Rocket number line">
    ${Array.from({ length: Math.min(10, first + extra + 1) - first + 1 }, (_, i) => {
      const number = first + i;
      return `<li class="path-stone ${number === landed ? 'landed' : ''}">
        ${number === landed ? '<span class="path-friend" aria-hidden="true">🚀</span>' : ''}${number}</li>`;
    }).join('')}
  </ol></div>`;
}

function additionBoard() {
  const type = lesson().type;
  const [first, extra] = addends();
  const total = first + extra;
  const ready = type === 'add-story' ? storySignChosen : placedCount === extra;
  const [left, right] = type === 'add-rocket' ? task() : [first, extra];
  let board;
  let stepLabel;
  if (type === 'add-parade') {
    board = ready
      ? `<div class="sum-group"><strong>Animal parade</strong><div class="sum-objects" aria-label="${first} chicks and ${extra} frogs">
          ${'<span>🐥</span>'.repeat(first)}${'<span>🐸</span>'.repeat(extra)}</div></div>`
      : `<div class="sum-pair">${sumGroup('🐥', first, 'Chicks')}${sumGroup('🐸', extra, 'Frogs')}</div>`;
    stepLabel = 'Join the parade';
  } else if (type === 'add-snack' || type === 'add-treasure') {
    const snack = type === 'add-snack';
    const icon = snack ? '🍎' : '💎';
    board = `${sumGroup(icon, extra - placedCount, snack ? 'Apples to add' : 'Extra gems')}
      <div class="sum-frames ${snack ? 'snack-plate' : ''}">${snack ? '<strong>Snack plate</strong>' : ''}${sumPockets(first, extra, placedCount, icon)}</div>`;
    stepLabel = snack ? 'Put one apple on' : 'Move one gem';
  } else if (type === 'add-bond') {
    board = `<p class="frame-target"><span aria-hidden="true">👾</span> Make <strong>${total}</strong></p>
      <div class="sum-frames">${sumFrame(total, first, placedCount, '🫐')}</div>`;
    stepLabel = 'Add one berry';
  } else if (type === 'add-rocket') {
    board = rocketTrack(first, extra);
    stepLabel = 'Jump forward one';
  } else {
    board = stage === 'guided' || ready ? `<div class="sum-frames">${sumPockets(first, extra, extra, task().icon || '🧸')}</div>` : '';
    if (!ready) return board + `<p class="sum-equation">${left} ? ${right} = ?</p>
      <div class="choices" aria-label="Choose a sign">
        <button class="number" id="story-plus" data-action="story-plus" aria-label="Plus">+</button>
        <button class="number" id="story-minus" data-action="story-minus" aria-label="Minus">−</button>
      </div>`;
  }
  const sentence = type === 'add-bond'
    ? `${first} + ${roundDone ? extra : '?'} = ${total}`
    : `${left} + ${right} = ${roundDone ? total : '?'}`;
  return board + `<p class="sum-equation">${sentence}</p>`
    + (roundDone ? '' : ready ? nearbyChoices(type === 'add-bond' ? extra : total)
      : `<div class="frame-actions"><button class="quiet" id="step-addition" data-action="step-addition">${stepLabel}</button></div>`);
}

function subtractionRound() {
  const type = lesson().type;
  if (type === 'subtract-story') {
    const { left, right, operation } = task();
    return { left, right, operation, expected: operation === '+' ? left + right : left - right };
  }
  if (type === 'subtract-mystery') {
    const model = task();
    return { ...model, expected: model[model.missing] };
  }
  const [first, second] = task();
  const compare = type === 'subtract-compare';
  const left = compare ? Math.max(first, second) : first;
  const right = compare ? Math.min(first, second) : second;
  return { left, right, operation: '−', expected: left - right };
}

function subtractionReady(model) {
  const type = lesson().type;
  if (type === 'subtract-story') return storySignChosen;
  if (type === 'subtract-mystery') return placedCount >= mysteryParts(model).known;
  return placedCount >= model.right;
}

function mysteryParts(model) {
  const addition = model.operation === '+';
  return { whole: addition ? model.total : model.left, known: addition ? model.total - model.expected : model.total };
}

function subtractionPrompt() {
  const type = lesson().type;
  const model = subtractionRound();
  const { left, right } = model;
  const ready = subtractionReady(model);
  if (type === 'subtract-story') return task().story;
  if (type === 'subtract-mystery') {
    if (roundDone) return 'You opened the mystery box!';
    if (ready) return 'Count the counters that are still in the box. What number was hiding?';
    const { whole, known } = mysteryParts(model);
    return `Start with ${whole} counters. Set aside ${known} to find the hidden part.`;
  }
  if (type === 'subtract-compare') {
    const [ada, tomi] = task();
    if (!ready) return 'Match one star from each row. Keep going until no more pairs can be made.';
    if (ada === tomi) return 'The rows match. How many stars are left without a partner?';
    return ada > tomi ? 'How many more stars does Ada have?' : 'How many more stars does Tomi have?';
  }
  if (type === 'subtract-rocket') return ready ? 'Where did the rocket land?'
    : `Start at ${left}. Jump back ${right} ${right === 1 ? 'space' : 'spaces'}.`;
  if (type === 'subtract-pond') return ready ? 'How many ducks are still in the pond?'
    : `There are ${left} ducks in the pond. Move ${right} to the reeds.`;
  return ready ? 'How many rocks are left on the trail?'
    : `Start with ${left} rocks. Move ${right} aside, one at a time.`;
}

function subtractionEquation(model) {
  const left = !roundDone && model.missing === 'left' ? '□' : model.left;
  const right = !roundDone && model.missing === 'right' ? '□' : model.right;
  const result = model.total ?? (roundDone ? model.expected : '?');
  const operation = lesson().type === 'subtract-story' && !storySignChosen ? '?' : model.operation;
  return `${left} ${operation} ${right} = ${result}`;
}

function takeAwayFrames(start, removed, icon) {
  const remaining = start - removed;
  return `<div class="sum-frames">${sumFrame(10, Math.min(remaining, 10), 0, icon)}
    ${start > 10 ? sumFrame(10, Math.max(remaining - 10, 0), 0, icon) : ''}</div>`;
}

function duckPond(start, goal) {
  const ducks = Array.from({ length: start - placedCount }, (_, i) => placedCount < goal
    ? `<button class="pond-duck" id="duck-${i}" data-action="step-subtraction" data-drag-icon="🦆" aria-label="Move duck ${i + 1} to the reeds">🦆</button>`
    : '<span aria-hidden="true">🦆</span>').join('');
  return `<div class="pond-zones"><div class="sum-group pond-water" role="group" aria-label="Pond with ${start - placedCount} ducks">
      <strong>Pond</strong><div class="sum-objects">${ducks || '<small>No ducks left</small>'}</div>
    </div><div class="sum-group duck-reeds" role="group" aria-label="Reeds with ${placedCount} ducks" data-basket="duck-reeds">
      <strong>Reeds</strong><div class="sum-objects" aria-hidden="true">${'<span>🦆</span>'.repeat(placedCount) || '<small>No ducks yet</small>'}</div>
    </div></div>`;
}

function backwardRocket(start) {
  const landed = start - placedCount;
  const first = Math.max(0, start - 5);
  return `<div class="number-path rocket-path"><ol class="path-stones" aria-label="Rocket number line, starting at ${start}">
    ${Array.from({ length: start - first + 1 }, (_, i) => {
      const number = first + i;
      return `<li class="path-stone ${number === landed ? 'landed' : ''} ${number === start ? 'rocket-start' : ''}"${number === landed ? ' aria-current="location"' : ''}>
        ${number === landed ? '<span class="path-friend" aria-hidden="true">🚀</span>' : ''}${number}</li>`;
    }).join('')}
  </ol></div>`;
}

function pairedRows(first, second, pairs, icon = '⭐') {
  const row = (name, count) => `<div class="pair-row" role="group" aria-label="${name}, ${count} items">
    <strong>${name}</strong><div class="pair-cells" aria-hidden="true">
      ${Array.from({ length: Math.max(first, second) }, (_, i) => {
        if (i >= count) return '<span></span>';
        const state = i < pairs ? 'paired' : i >= Math.min(first, second) ? 'unpaired' : '';
        return `<span class="${state}">${icon}</span>`;
      }).join('')}
    </div></div>`;
  return `<div class="star-pairs">${row('Ada', first)}${row('Tomi', second)}</div>`;
}

function subtractionBoard() {
  const type = lesson().type;
  const model = subtractionRound();
  const { left, right, expected } = model;
  const ready = subtractionReady(model);
  let board = '';
  let stepLabel;
  if (type === 'subtract-pond') {
    board = duckPond(left, right) + (ready ? '' : '<p class="sort-help">Tap a duck or drag it to the reeds.</p>');
  } else if (type === 'subtract-rocket') {
    board = backwardRocket(left);
    stepLabel = '← Jump back one';
  } else if (type === 'subtract-compare') {
    board = pairedRows(...task(), placedCount);
    stepLabel = 'Match one pair';
  } else if (type === 'subtract-trail') {
    board = takeAwayFrames(left, placedCount, '🪨') + sumGroup('🪨', placedCount, 'Rocks moved aside');
    stepLabel = 'Move one rock aside';
  } else if (type === 'subtract-mystery') {
    const { whole, known } = mysteryParts(model);
    board = `<div class="sum-group mystery-box"><strong>${roundDone ? 'Box opened!' : 'Mystery box'}</strong>
      ${takeAwayFrames(whole, placedCount, '🔵')}</div>` + sumGroup('🔵', placedCount, 'Counters set aside');
    stepLabel = `Set aside one counter (${placedCount} of ${known})`;
  } else if (ready) {
    const { icon, comparison, operation } = task();
    board = comparison ? pairedRows(left, right, right, icon)
      : operation === '+' ? `<div class="sum-frames">${sumPockets(left, right, right, icon)}</div>`
        : takeAwayFrames(left, right, icon) + sumGroup(icon, right, 'Taken away');
  }
  const equation = `<p class="sum-equation">${subtractionEquation(model)}</p>`;
  if (roundDone) return board + equation;
  if (ready) return board + equation + nearbyChoices(expected);
  if (type === 'subtract-story') return equation + `<div class="choices" aria-label="Choose a sign">
    <button class="number" id="detective-plus" data-action="detective-plus" aria-label="Plus">+</button>
    <button class="number" id="detective-minus" data-action="detective-minus" aria-label="Minus">−</button>
  </div>`;
  return board + equation + (stepLabel
    ? `<div class="frame-actions"><button class="quiet" id="subtraction-step" data-action="step-subtraction">${stepLabel}</button></div>`
    : '');
}

function subtractionHint() {
  const type = lesson().type;
  if (type === 'subtract-pond') return 'Count only the ducks that are still in the pond.';
  if (type === 'subtract-rocket') return 'Start on the marked number. Move one space left for every jump.';
  if (type === 'subtract-compare') return 'Match one star from each row. Count the stars without a partner.';
  if (type === 'subtract-mystery') return 'Set aside the part you know, then count what is still in the box.';
  if (type === 'subtract-trail') return 'Count the rocks still in the ten-frames.';
  return storySignChosen ? 'Use the pictures to count the total, the amount left, or the extra items.'
    : 'What happened in the story? Put together means add. Take away or find how many more means subtract.';
}

function stepSubtraction() {
  if (roundDone) return;
  const model = subtractionRound();
  if (subtractionReady(model)) return;
  placedCount += 1;
  const ready = subtractionReady(model);
  const type = lesson().type;
  const tally = type === 'subtract-pond' ? `${placedCount} of ${model.right} moved to the reeds.`
    : type === 'subtract-rocket' ? `${placedCount} of ${model.right} jumps.`
      : type === 'subtract-compare' ? `${placedCount} ${placedCount === 1 ? 'pair' : 'pairs'} made.`
        : type === 'subtract-trail' ? `${placedCount} of ${model.right} rocks moved aside.` : '';
  return report(tally, ready ? 'instruction' : type === 'subtract-pond' ? 'duck-0' : 'subtraction-step');
}

function isSharingRound() {
  return lesson().type.startsWith('share-') || task().kind === 'collection';
}

const picnicGuests = [
  { icon: '🐻', name: 'Bear' }, { icon: '🐰', name: 'Rabbit' },
  { icon: '🦊', name: 'Fox' }, { icon: '🐵', name: 'Monkey' },
];

function sharingModel() {
  const { count, guests } = task();
  const double = lesson().type === 'share-double';
  const half = task().kind === 'collection';
  const total = double ? count * guests : count;
  const perGuest = total / guests;
  return {
    double, half, total, perGuest,
    icon: double ? '🦴' : half ? '🍊' : '🍓',
    food: double ? 'biscuits' : half ? 'oranges' : 'strawberries',
    expected: double ? total : perGuest,
    guests: double ? [{ icon: '🐶', name: 'Puppy' }, { icon: '🐱', name: 'Kitten' }] : picnicGuests.slice(0, guests),
  };
}

function sharingReady(model) {
  return portions.every(portion => portion === model.perGuest);
}

function sharingPrompt() {
  const model = sharingModel();
  const { total, food, perGuest, guests, double, half } = model;
  if (sharingReady(model)) return double ? 'How many biscuits do the pets have altogether?'
    : half ? 'One plate has half the oranges. How many oranges are on that plate?' : 'How many strawberries did each guest get?';
  if (placedCount === total) return 'Some plates have more than others. Take one back and share again.';
  if (double) return `Give each pet ${perGuest} ${perGuest === 1 ? 'biscuit' : 'biscuits'}.`;
  return `Share ${total} ${food} equally between ${guests.length} ${half ? 'plates' : 'guests'}.`;
}

function sharingBoard() {
  const model = sharingModel();
  const { total, icon, guests, double, food, perGuest } = model;
  const ready = sharingReady(model);
  const plates = guests.map(({ name, icon: guest }, i) => {
    const label = model.half ? `Plate ${i + 1}` : name;
    const canGive = placedCount < total && (!double || portions[i] < perGuest);
    return `<div class="sharing-plate" role="group" aria-label="${label} has ${portions[i]} ${food}">
      <strong><span aria-hidden="true">${model.half ? '🍽️' : guest}</span> ${label}</strong>
      <div class="sharing-food" aria-hidden="true">${`<span>${icon}</span>`.repeat(portions[i]) || '<small>Empty</small>'}</div>
      ${ready ? '' : `<div class="plate-controls">
        <button class="quiet" id="give-${i}" data-portion="${i}" data-action="give-food" aria-label="Give one to ${label}" ${canGive ? '' : 'disabled'}>Give one</button>
        ${!double && portions[i] ? `<button class="quiet" id="take-${i}" data-portion="${i}" data-action="take-food" aria-label="Take one back from ${label}">Take one back</button>` : ''}
      </div>`}
    </div>`;
  }).join('');
  const math = double ? `<p class="sum-equation">${perGuest} + ${perGuest} = ${roundDone ? total : '?'}</p>` : '';
  return sumGroup(icon, total - placedCount, 'Food to share') + `<div class="sharing-plates">${plates}</div>`
    + (ready ? math + (roundDone ? '' : nearbyChoices(model.expected)) : '');
}

function movePortion(plate, giving) {
  const model = sharingModel();
  if (roundDone || sharingReady(model) || !Number.isInteger(plate) || plate < 0 || plate >= portions.length) return;
  if (giving && (placedCount === model.total || (model.double && portions[plate] === model.perGuest))) return;
  if (!giving && portions[plate] === 0) return;
  const delta = giving ? 1 : -1;
  portions[plate] += delta;
  placedCount += delta;
  const ready = sharingReady(model);
  const message = ready ? 'Every plate has the same amount!'
    : `${model.total - placedCount} left to share.`;
  const focus = ready || placedCount === model.total ? 'instruction'
    : giving && model.double && portions[plate] === model.perGuest ? `give-${1 - plate}` : `give-${plate}`;
  return report(message, focus);
}

const fractionPartitions = {
  whole: { pieces: 1, label: 'one whole' },
  halves: { pieces: 2, label: 'two equal pieces' },
  'uneven-halves': { pieces: 2, label: 'two pieces of different sizes' },
  quarters: { pieces: 4, label: 'four equal pieces' },
  'uneven-quarters': { pieces: 4, label: 'four pieces of different sizes' },
};

function fractionPicture(shape, partition, shaded) {
  const { pieces } = fractionPartitions[partition];
  return `<span aria-hidden="true" class="fraction-shape fraction-${shape} fraction-${partition}">
    ${Array.from({ length: pieces }, (_, i) => `<span class="${i < shaded ? 'shaded-piece' : ''}"></span>`).join('')}
  </span>`;
}

function fractionOptions() {
  const quarter = lesson().type === 'fraction-quarter';
  const correct = { partition: quarter ? 'quarters' : 'halves', shaded: 1 };
  const options = quarter
    ? [{ partition: 'uneven-quarters', shaded: 1 }, { partition: 'quarters', shaded: 2 }]
    : [{ partition: 'uneven-halves', shaded: 1 }, { partition: 'quarters', shaded: 1 }];
  options.splice(task().correct, 0, correct);
  return options;
}

function fractionFoldCount() {
  return task().fold ? lesson().type === 'fraction-quarter' ? 2 : 1 : 0;
}

function fractionPrompt() {
  const { shape } = task();
  const quarter = lesson().type === 'fraction-quarter';
  if (placedCount < fractionFoldCount()) {
    if (shape === 'pizza') return 'Cut the pizza into two equal pieces.';
    return placedCount === 0 ? 'Fold the map in half.' : 'Fold it in half again. Then open the map to see the pieces.';
  }
  return `Which picture shows exactly one ${quarter ? 'quarter' : 'half'} in orange?`;
}

function fractionBoard() {
  const { shape, correct, fold } = task();
  const folds = fractionFoldCount();
  const partition = ['whole', 'halves', 'quarters'][placedCount];
  const example = fold ? `<div class="fraction-example">
    ${fractionPicture(shape, partition, 0)}<strong>${fractionPartitions[partition].label}</strong>
  </div>` : '';
  if (placedCount < folds) {
    const step = shape === 'pizza' ? 'Cut in half' : placedCount ? 'Fold again and open' : 'Fold in half';
    return example + `<div class="frame-actions"><button class="quiet" id="fold-fraction" data-action="fold-fraction">${step}</button></div>`;
  }
  return example + `<div class="fraction-choices" aria-label="Choose a picture">
    ${fractionOptions().map(({ partition, shaded }, i) => {
      const description = `Picture ${i + 1}: ${fractionPartitions[partition].label}, ${shaded === 1 ? 'one orange piece' : 'two orange pieces'}`;
      return `<button class="fraction-choice ${roundDone && i === correct ? 'fraction-correct' : ''}" id="answer-${i}" data-answer="${i}"
        aria-label="${description}" ${roundDone ? 'disabled' : ''}>${fractionPicture(shape, partition, shaded)}</button>`;
    }).join('')}
  </div>`;
}

function groupsAndFractionsHint() {
  if (isSharingRound()) {
    const model = sharingModel();
    return model.double ? 'Put the same number on both plates. Count all the biscuits to find the double.'
      : 'Give one to each, then go around again. Check that the plates have the same number.';
  }
  const pieces = lesson().type === 'fraction-quarter' ? 'four' : 'two';
  return `Look for ${pieces} pieces of the same size, with exactly one piece in orange.`;
}

function answerGroupsAndFractions(n) {
  if (isSharingRound()) {
    const model = sharingModel();
    if (!sharingReady(model)) return;
    if (n !== model.expected) return error(groupsAndFractionsHint(), `answer-${n}`);
    const feedback = model.double ? `Double ${model.perGuest} is ${n}.`
      : model.half ? `Half of ${model.total} is ${n}.` : `Each guest gets ${n}. That’s a fair share!`;
    return finishRound(feedback);
  }
  if (placedCount < fractionFoldCount()) return;
  if (n !== task().correct) return error(groupsAndFractionsHint(), `answer-${n}`);
  return finishRound(lesson().type === 'fraction-quarter' ? 'One of four equal pieces is one quarter.'
    : 'One of two equal pieces is one half.');
}

function homeChoices(labels, unavailable = []) {
  return `<div class="choices home-choices">${labels.map((label, i) =>
    `<button class="quiet" id="answer-${i}" data-answer="${i}" ${roundDone || unavailable.includes(i) ? 'disabled' : ''}>${label}</button>`
  ).join('')}</div>`;
}

function homeStep(label, action) {
  return `<div class="frame-actions"><button class="quiet" id="${action}" data-action="${action}">${label}</button></div>`;
}

const bridgeNames = ['Green bridge', 'Blue bridge', 'Gold bridge'];

function lengthBoard() {
  const { kind, sizes } = task();
  const measure = kind === 'measure';
  const lines = sizes.map((size, i) => `<div class="bridge-line bridge-${i}">
    <strong>${bridgeNames[i]}${counted.includes(i) ? ` · ${counted.indexOf(i) + 1}` : ''}</strong>
    <div class="bridge-track" role="img" aria-label="${bridgeNames[i]}: ${size} block lengths${measure ? `, ${placedCount} blocks placed` : ''}">
      ${Array.from({ length: 7 }, (_, j) => `<span class="${j < size ? 'bridge-plank' : ''} ${measure && j < placedCount ? 'bridge-block' : ''}"></span>`).join('')}
    </div></div>`).join('');
  return `<div class="bridge-lines">${lines}</div>` + (measure
    ? placedCount < sizes[0] ? homeStep('Lay one block', 'lay-block') : roundDone ? '' : nearbyChoices(sizes[0])
    : homeChoices(bridgeNames.slice(0, sizes.length), counted));
}

function capacityBoard() {
  const { kind, objects } = task();
  const liquid = kind.startsWith('holds');
  const firstHeavier = objects[0][2] > objects[1][2];
  const cards = objects.map(([icon, name, size], i) => {
    const heavier = i === (firstHeavier ? 0 : 1);
    const tilt = placedCount && !liquid ? heavier ? 'scale-lower' : 'scale-higher' : '';
    return `<div class="measure-card ${tilt}">
      <strong>${name}</strong><span class="home-object" aria-hidden="true">${icon}</span>
      ${liquid && placedCount ? `<span class="scoops" aria-hidden="true">${'💧'.repeat(size)}</span><strong>${size} scoops</strong>` : ''}
      ${!liquid ? `<span class="scale-pan"></span>${placedCount ? `<small>${heavier ? 'Side went down' : 'Side went up'}</small>` : ''}` : ''}
    </div>`;
  }).join('');
  return `<div class="measure-pair" aria-label="${liquid ? 'Containers' : 'Balance scale'}">${cards}</div>`
    + (placedCount ? homeChoices(objects.map(([, name]) => name))
      : homeStep(liquid ? 'Fill with equal scoops' : 'Try the balance', 'test-measure'));
}

function clockFace(hour, half) {
  return `<div class="lesson-clock" role="img" aria-label="Analogue clock. Long hand points to ${half ? '6' : '12'}. Short hand ${half ? `is between ${hour} and ${hour + 1}` : `points to ${hour}`}.">
    ${Array.from({ length: 12 }, (_, i) => `<span class="clock-number clock-n${i + 1}" aria-hidden="true">${i + 1}</span>`).join('')}
    <span class="clock-hand hour-hand clock-hour-${hour}${half ? '-half' : ''}"></span>
    <span class="clock-hand minute-hand${half ? ' clock-minute-half' : ''}"></span>
    <span class="clock-centre"></span>
  </div>`;
}

function timeBoard() {
  const { kind, events, event, hour, half, options } = task();
  if (kind === 'clock') return clockFace(hour, half) + homeChoices(options);
  if (kind === 'part') return `<p class="home-scene"><span aria-hidden="true">${event[0]}</span></p>` + homeChoices(options);
  const timeline = counted.length
    ? `<ol class="routine-events">${counted.map(i => `<li><span aria-hidden="true">${events[i][0]}</span> ${events[i][1]}</li>`).join('')}</ol>`
    : '';
  return timeline + homeChoices(events.map(([icon, label]) => `<span aria-hidden="true">${icon}</span> ${label}`), counted);
}

const currencies = {
  ng: { label: 'Nigerian naira', sign: '₦', name: () => 'naira' },
  gb: { label: 'British pounds', sign: '£', name: n => n === 1 ? 'pound' : 'pounds' },
};

function moneyName(value) {
  return `${value} ${currencies[marketCurrency].name(value)}`;
}

function moneyValue(value) {
  return currencies[marketCurrency].sign + value;
}

function moneyTotal() {
  return marketCoins.reduce((sum, value) => sum + value, 0);
}

function playCoin(value) {
  return `<span class="play-coin coin-${value}" aria-hidden="true">${moneyValue(value)}</span>`;
}

function moneyBoard() {
  const { kind, value, product } = task();
  const currencyPicker = `<div class="choices market-currencies" aria-label="Play coin currency">
    ${Object.entries(currencies).map(([code, currency]) => `<button class="quiet" id="market-${code}" data-action="market-currency"
      data-code="${code}" aria-pressed="${code === marketCurrency}" ${roundDone ? 'disabled' : ''}>${currency.label}</button>`).join('')}
  </div>`;
  if (kind === 'coin') {
    return currencyPicker + `<div class="choices">${[1, 2].map(coin => `<button class="coin-button" data-answer="${coin}" id="answer-${coin}" aria-label="${moneyName(coin)} coin" ${roundDone ? 'disabled' : ''}>${playCoin(coin)}</button>`).join('')}</div>`;
  }
  const tally = moneyTotal();
  const cart = `<div class="market-tray"><strong>On the counter: ${moneyValue(tally)}</strong>
    <div class="choices">${marketCoins.map((coin, i) => roundDone ? playCoin(coin)
    : `<button class="coin-button" data-action="remove-coin" data-coin="${i}" aria-label="Remove ${moneyName(coin)} coin">${playCoin(coin)}</button>`).join('')}</div>
  </div>`;
  const offer = `<div class="market-product"><span aria-hidden="true">${product[0]}</span><strong>${product[1]} · ${moneyValue(value)}</strong></div>`;
  const wallet = `<div class="choices" aria-label="Add a play coin">${[1, 2].map(coin =>
    `<button class="coin-button" id="add-coin-${coin}" data-action="add-coin" data-coin="${coin}" aria-label="Add ${moneyName(coin)} coin" ${tally >= value ? 'disabled' : ''}>${playCoin(coin)}</button>`).join('')}</div>`;
  return currencyPicker + offer + cart + (roundDone ? '' : wallet
    + `<div class="frame-actions"><button class="primary" data-action="pay-coins" id="pay-coins" ${tally === 0 ? 'disabled' : ''}>Pay</button></div>`);
}

const safariObjects = {
  'Floor tile': '🟩', Dice: '🎲',
  'Cereal box': '📦', Football: '⚽', 'Food tin': '🥫', Orange: '🍊', Battery: '🔋',
  'Sticky note': '🟨', 'Shoe box': '📦', 'Clock outline': '🕒',
};

function shapeSafari() {
  const { object, shape, options } = task();
  const icon = safariObjects[object];
  return `<div class="safari-object"><span class="safari-sample safari-${shape}" aria-hidden="true">${icon ?? ''}</span><strong>${object}</strong></div>`
    + homeChoices(options.map(option => option[0].toUpperCase() + option.slice(1)));
}

const robotDirections = {
  up: { arrow: '↑', delta: -3 }, down: { arrow: '↓', delta: 3 },
  left: { arrow: '←', delta: -1 }, right: { arrow: '→', delta: 1 },
};

function robotBoard() {
  const model = task();
  if (model.kind === 'pattern') return patternBridge();
  const goal = model.goal ?? model.toy;
  const robot = robotTile;
  const map = `<div class="robot-map" role="img" aria-label="Three by three map. Robot at row ${Math.floor(robot / 3) + 1}, column ${robot % 3 + 1}. Toy at row ${Math.floor(goal / 3) + 1}, column ${goal % 3 + 1}.">
    ${Array.from({ length: 9 }, (_, i) => `<span class="${i === goal ? 'robot-goal' : ''}" aria-hidden="true">
      ${i === robot ? '🤖' : i === goal ? '🧸' : ''}</span>`).join('')}
  </div>`;
  if (model.kind === 'position') return map + homeChoices(model.options);
  return map + (roundDone ? '' : `<div class="choices robot-controls" aria-label="Move the robot">
    ${Object.entries(robotDirections).map(([direction, { arrow }]) => `<button class="quiet" id="robot-${direction}" data-action="move-robot"
      data-direction="${direction}"><span aria-hidden="true">${arrow}</span> ${direction}</button>`).join('')}
  </div>`);
}

function homePrompt() {
  const model = task();
  switch (lesson().type) {
    case 'home-length':
      if (model.kind === 'measure') return placedCount < model.sizes[0]
        ? 'Start at the left edge. Lay equal blocks end to end.' : 'How many blocks long is the bridge?';
      if (model.kind === 'order') return 'Tap the bridges in order, from shortest to longest.';
      return `Which bridge is ${model.kind}?`;
    case 'home-capacity':
      if (model.kind.startsWith('holds')) return `Which container ${model.kind}? ${placedCount ? '' : 'Make a guess, then fill them to check.'}`;
      return `Which object is ${model.kind}? ${placedCount ? '' : 'Make a guess, then test the balance.'}`;
    case 'home-time':
      if (model.kind === 'sequence') return 'Tap each event in order. What happens first? What comes next?';
      return model.kind === 'clock' ? 'What time does the clock show?' : `${model.event[1]} What part of the day is it?`;
    case 'home-money':
      return model.kind === 'coin' ? `Tap the ${moneyName(model.value)} coin.`
        : `Put ${moneyName(model.value)} on the counter. Tap a coin on the counter to take it back.`;
    case 'home-shapes':
      return `What shape is the ${model.object.toLowerCase()}?`;
    case 'home-robot':
      if (model.kind === 'pattern') return 'Which shape comes next in the repeating pattern?';
      if (model.kind === 'position') return 'Where is the toy compared with the robot?';
      return `Step ${placedCount + 1} of ${model.moves.length}. Move one tile ${model.moves[placedCount]}.`;
  }
}

function homeBoard() {
  switch (lesson().type) {
    case 'home-length': return lengthBoard();
    case 'home-capacity': return capacityBoard();
    case 'home-time': return timeBoard();
    case 'home-money': return moneyBoard();
    case 'home-shapes': return shapeSafari();
    case 'home-robot': return robotBoard();
  }
}

function homeHint() {
  const { kind, shape, moves, half } = task();
  switch (lesson().type) {
    case 'home-length': return 'Start at the same edge and compare the number of blocks each bridge can fit.';
    case 'home-capacity': return kind.startsWith('holds') ? 'Compare the number of equal scoops each container can hold.'
      : 'The heavier object makes its side of the balance go down.';
    case 'home-time':
      if (kind === 'clock') return half ? 'The long hand at 6 means half past. The short hand has just passed the hour.'
        : 'The long hand at 12 means o’clock. Read the number at the short hand.';
      return 'Think about your own day, starting with when you wake up.';
    case 'home-money': return kind === 'pay' ? 'Count the value of the coins on the counter and compare it with the price.'
      : 'Look at the number on each coin.';
    case 'home-shapes': return ['cube', 'cuboid', 'sphere', 'cylinder'].includes(shape)
      ? 'Look for flat faces and curved surfaces.' : 'Look at the outline and count any sides or corners.';
    case 'home-robot': return kind === 'pattern' ? 'Find the group of shapes that repeats.'
      : kind === 'route' ? `Use the ${moves[placedCount]} arrow to move one tile.` : 'Find the robot first, then look where the toy is.';
  }
}

function answerHome(n) {
  const model = task();
  const { kind, sizes, objects, order, options } = model;
  const type = lesson().type;
  let expected = model.right;
  let success = 'You got it!';
  if (type === 'home-length') {
    if (kind === 'measure') {
      if (placedCount < sizes[0]) return;
      expected = sizes[0];
      success = `The bridge is ${expected} blocks long.`;
    } else if (kind === 'order') {
      const bySize = sizes.map((_, i) => i).sort((a, b) => sizes[a] - sizes[b]);
      expected = bySize[counted.length];
    } else {
      expected = sizes.indexOf(kind === 'longer' ? Math.max(...sizes) : Math.min(...sizes));
      success = `Yes! The ${bridgeNames[expected].toLowerCase()} is ${kind}.`;
    }
  } else if (type === 'home-capacity') {
    if (!placedCount) return;
    const findGreater = kind === 'heavier' || kind === 'holds more';
    expected = (objects[0][2] > objects[1][2]) === findGreater ? 0 : 1;
    success = `The ${objects[expected][1].toLowerCase()} is the right choice.`;
  } else if (type === 'home-time') {
    expected = kind === 'sequence' ? order[counted.length] : model.right;
    if (kind === 'clock') success = `Yes! The clock shows ${options[expected].toLowerCase()}.`;
  } else if (type === 'home-money') {
    if (kind !== 'coin') return;
    expected = model.value;
    success = `Yes! That coin is worth ${moneyName(expected)}.`;
  } else if (type === 'home-shapes') {
    expected = options.indexOf(model.shape);
    success = `Yes! That shape is a ${model.shape}.`;
  }
  if (n !== expected) return error(homeHint(), `answer-${n}`);
  if (kind === 'order' || kind === 'sequence') {
    counted.push(n);
    const targetCount = kind === 'order' ? sizes.length : order.length;
    if (counted.length < targetCount) return report('In place! What goes next?', 'instruction');
    success = kind === 'order' ? 'The bridges are in order from shortest to longest.' : 'You put the day in order!';
  }
  return finishRound(success);
}

function emptyNest() {
  const moving = placedCount > task().count;
  const eggs = Array.from({ length: placedCount }, (_, i) => moving
    ? `<button class="egg" id="egg-${i}" data-action="remove-egg" data-drag-icon="🥚" aria-label="Move egg ${i + 1} to the basket">🥚</button>`
    : '<span aria-hidden="true">🥚</span>').join('');
  const moved = task().start - placedCount;
  const transfer = task().start > task().count;
  const nest = `<div class="nest" role="group" aria-label="Nest with ${placedCount} eggs">${eggs || '<span class="nest-empty">Empty nest</span>'}</div>`;
  if (!transfer) return nest + choices([0, 1, 2, 3]);
  return `<div class="egg-transfer">
    <div class="egg-place">${nest}<strong>Nest</strong></div>
    <div class="egg-place egg-basket" data-basket="egg-storage" role="group" aria-label="Egg basket with ${moved} eggs">
      <span class="basket-art" aria-hidden="true"><span class="basket-handle"></span><span class="basket-opening"></span>
        <span class="packed">${'<span>🥚</span>'.repeat(moved)}</span><span class="basket-weave"></span><span class="basket-rim"></span>
      </span><strong>Egg basket</strong>
    </div>
  </div>${moving ? '<p class="sort-help">Or tap an egg to move it into the basket.</p>' : choices([0, 1, 2, 3])}`;
}

function tenFrame(count, piece, name, interactive = false) {
  const cells = Array.from({ length: 10 }, (_, i) => {
    if (interactive && i === count) {
      return `<button class="frame-cell next-slot" id="add-piece" data-action="add-piece" aria-label="Add one ${name}">+</button>`;
    }
    return `<span class="frame-cell ${i < count ? 'filled' : ''}" aria-hidden="true">${i < count ? piece : ''}</span>`;
  });
  return `<div class="ten-frame" ${interactive ? 'role="group"' : 'role="img"'} aria-label="Ten-frame with ${count} ${name} ${count === 1 ? 'counter' : 'counters'}">${cells.join('')}</div>`;
}

function parcelBoard() {
  const { piece, pieceName, piecePlural } = lesson();
  const isTreasure = task().count === 10;
  const destination = isTreasure
    ? (roundDone ? '🔓 Treasure gate unlocked!' : '🔒 Treasure gate')
    : (roundDone ? '📬 Parcels delivered!' : '🏡 Parcel delivery');
  return `<p class="frame-destination">${destination}</p><p class="frame-target">Make <strong>${task().count}</strong></p>
    ${tenFrame(placedCount, piece, pieceName, !roundDone)}
    ${stage === 'guided' ? `<p class="frame-tally">${placedCount} ${placedCount === 1 ? pieceName : piecePlural} in the frame</p>` : ''}
    ${roundDone ? '' : `<div class="frame-actions">
      <button class="quiet" id="undo-piece" data-action="undo-piece" ${placedCount <= task().start ? 'disabled' : ''}>Undo</button>
      <button class="quiet" id="check-frame" data-action="check-frame">Check my frame</button>
    </div>`}`;
}

function teenBus() {
  const total = 10 + placedCount;
  const seats = Array.from({ length: 10 }, (_, i) => {
    if (!roundDone && i === placedCount) {
      return '<button class="frame-cell next-slot" id="board-passenger" data-action="board-passenger" aria-label="Board one more passenger">+</button>';
    }
    return `<span class="frame-cell ${i < placedCount ? 'filled' : ''}" aria-hidden="true">${i < placedCount ? '🧒' : ''}</span>`;
  }).join('');
  return `<div class="teen-bus">
    <p class="bus-title"><span aria-hidden="true">🚌</span> Boarding for <strong>${task().count}</strong></p>
    <div class="bus-seating">
      <div class="seat-group">${tenFrame(10, '🧒', 'passenger')}<strong>One full ten</strong></div>
      <div class="seat-group"><div class="ten-frame" role="group" aria-label="Seats for extra passengers">${seats}</div><strong>Extra ones</strong></div>
    </div>
    ${stage === 'guided' || roundDone ? `<p class="bus-tally">10 + ${placedCount} = <strong>${total}</strong></p>` : ''}
  </div>
  ${roundDone ? '' : `<div class="frame-actions">
    <button class="quiet" id="undo-passenger" data-action="undo-passenger" ${placedCount === 0 ? 'disabled' : ''}>Undo</button>
    <button class="quiet" id="check-bus" data-action="check-bus">Check the bus</button>
  </div>`}`;
}

function numberPath() {
  const { path, options, count } = task();
  const ordering = !path;
  const numbers = ordering ? [...options].sort((a, b) => a - b) : null;
  const stones = ordering ? numbers.map((n, i) => i < placedCount ? n : null) : path;
  const lastFilled = ordering ? placedCount - 1 : stones.indexOf(null);
  const trail = stones.map((n, i) => {
    const number = n ?? (roundDone && !ordering ? count : null);
    const stepping = roundDone && lastFilled === i;
    const traveller = { 'number-path': '🐸', 'number-neighbour': '🏡', patterns: '✨' }[lesson().type] ?? '🐇';
    return `<li class="path-stone ${number === null ? 'missing-stone' : ''} ${stepping ? 'landed' : ''}">
      ${stepping ? `<span class="path-friend" aria-hidden="true">${traveller}</span>` : ''}
      ${number === null ? '<span aria-label="Missing number">?</span>' : number}
    </li>`;
  }).join('');
  const remaining = ordering ? options.filter(n => !numbers.slice(0, placedCount).includes(n)) : options;
  return `<div class="number-path"><ol class="path-stones" aria-label="Number path">${trail}</ol></div>
    ${roundDone ? '' : choices(remaining)}`;
}

function countByGroups() {
  const { step, groups } = task();
  const groupName = { 2: 'pair of shoes', 5: 'hand of five', 10: 'fuel pack of ten' }[step];
  const pieces = step === 10
    ? `<span class="fuel-dots" aria-hidden="true">${'<i></i>'.repeat(10)}</span>`
    : `<span class="group-icon" aria-hidden="true">${step === 2 ? '👟👟' : '🖐️'}</span>`;
  const cards = Array.from({ length: groups }, (_, i) => {
    const countedGroup = i < placedCount;
    const next = i === placedCount;
    const tally = (i + 1) * step;
    const label = countedGroup ? (stage === 'guided' || roundDone ? tally : '✓') : '·';
    return `<button class="group-card ${countedGroup ? 'group-counted' : ''}" id="group-${i}" data-action="count-group"
      aria-label="${groupName} ${i + 1}${countedGroup ? ', counted' : ''}" ${next ? '' : 'disabled'}>
      ${pieces}<span class="group-tally">${label}</span></button>`;
  }).join('');
  const total = step * groups;
  const alternatives = total === 100 ? [80, 90, total] : [total - step, total, total + step];
  const offset = (round + (alternate ? 1 : 0)) % alternatives.length;
  return `<div class="count-groups" role="group" aria-label="Groups to count">${cards}</div>`
    + (placedCount === groups && !roundDone ? choices([...alternatives.slice(offset), ...alternatives.slice(0, offset)]) : '');
}

function cityBoard() {
  const total = towerCount * 10 + placedCount;
  return `<p class="frame-target">Build <strong>${task().count}</strong></p>
    <div class="number-city">
      <div class="city-zone"><strong>Towers of ten</strong>
        <div class="city-buildings" role="img" aria-label="${towerCount} towers">${'<span class="tower" aria-hidden="true"></span>'.repeat(towerCount)}</div>
        ${roundDone ? '' : `<button class="quiet" id="add-tower" data-action="add-tower" ${towerCount >= 10 ? 'disabled' : ''}>Add a tower</button>
        <button class="quiet" id="undo-tower" data-action="undo-tower" ${towerCount === 0 ? 'disabled' : ''}>Remove a tower</button>`}</div>
      <div class="city-zone"><strong>Houses of one</strong>
        <div class="city-buildings" role="img" aria-label="${placedCount} houses">${'<span aria-hidden="true">🏠</span>'.repeat(placedCount)}</div>
        ${roundDone ? '' : `<button class="quiet" id="add-house" data-action="add-house" ${placedCount >= 9 ? 'disabled' : ''}>Add a house</button>
        <button class="quiet" id="undo-house" data-action="undo-house" ${placedCount === 0 ? 'disabled' : ''}>Remove a house</button>`}</div>
    </div>
    ${stage === 'guided' || roundDone ? `<div>${towerCount} tens and ${placedCount} ones make <strong>${total}</strong></div>` : ''}
    ${roundDone ? '' : '<div class="frame-actions"><button class="quiet" id="check-city" data-action="check-city">Check my city</button></div>'}`;
}

function patternBridge() {
  const { tiles, shape, options } = task();
  return `<div class="number-path"><ol class="path-stones" aria-label="Shape pattern">
    ${tiles.map(tile => {
      const current = tile ?? (roundDone ? shape : null);
      return `<li class="path-stone ${current ? 'tile-' + current : 'missing-stone'}" aria-label="${current ?? 'Missing shape'}">${current ? shapeTiles[current] : '?'}</li>`;
    }).join('')}
  </ol></div>${roundDone ? '' : `<div class="choices" aria-label="Choose a shape">
    ${options.map(tile => `<button class="number tile-${tile}" id="tile-${tile}" data-shape="${tile}" aria-label="${tile}">${shapeTiles[tile]}</button>`).join('')}
  </div>`}`;
}

function compareTrays() {
  const { top, bottom } = task();
  const tray = (name, count) => `<div class="star-tray ${name.toLowerCase()}-tray">
    <strong>${name} tray</strong>${stage === 'guided' || roundDone ? ` <span>· ${count} stars</span>` : ''}
    <div class="tray-grid" role="img" aria-label="${count} stars">
      ${Array.from({ length: 20 }, (_, i) => `<span class="${i < count ? 'star-filled' : ''}" aria-hidden="true">${i < count ? '⭐' : ''}</span>`).join('')}
    </div></div>`;
  return tray('Top', top) + tray('Bottom', bottom)
    + (roundDone ? '' : `<div class="frame-actions" aria-label="Choose a tray or equal">
      <button class="quiet" id="compare-top" data-compare="top">Top tray</button>
      <button class="quiet" id="compare-bottom" data-compare="bottom">Bottom tray</button>
      <button class="quiet" id="compare-equal" data-compare="equal">Equal</button>
    </div>`);
}

function numeralBoard() {
  const n = task().count;
  if (!traceReady) {
    const numbers = [n, (n + 2) % 11, (n + 5) % 11];
    const rotation = (round + (stage === 'check' ? 1 : 0) + (alternate ? 1 : 0)) % numbers.length;
    return tenFrame(n, '⭐', 'star') + choices([...numbers.slice(rotation), ...numbers.slice(0, rotation)]);
  }
  return `<p class="trace-target">Write <strong>${n}</strong></p>
    <canvas id="trace-pad" width="360" height="180" aria-label="Draw the number ${n}"></canvas>
    <p id="trace-status" class="trace-status" role="status">${n === 5 ? (roundDone ? '' : 'Go down and around first.') : 'Follow one line at a time.'}</p>
    <div class="frame-actions">
      ${roundDone ? '' : '<button class="quiet" id="clear-trace" data-action="clear-trace">Start over</button><button class="quiet" data-action="paper-trace">Use paper instead</button>'}
    </div>
    <div id="paper-trace" hidden>
      <p>Copy the number onto paper. Ask a grown-up to look at it with you.</p>
      <button class="quiet" data-action="finish-trace">I wrote it on paper</button>
    </div>`;
}

function drawLine(ctx, points) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.stroke();
}

function strokeCheckpoints(points) {
  const checkpoints = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const [endX, endY] = points[i];
    const steps = Math.ceil(Math.hypot(endX - x, endY - y) / 11);
    for (let step = 1; step <= steps; step++) {
      checkpoints.push([x + (endX - x) * step / steps, y + (endY - y) * step / steps]);
    }
  }
  return checkpoints;
}

function setupTrace() {
  const canvas = document.querySelector('#trace-pad');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const digits = [...String(task().count)];
  const strokes = digits.flatMap((digit, i) => digitStrokes[digit].map(points =>
    points.map(([x, y]) => [(digits.length === 1 ? 90 : i * 180) + x * 1.8, y * 1.8])));
  const checkpoints = strokes.map(strokeCheckpoints);
  const ink = [];
  let strokeIndex = 0;
  let pointIndex = 0;
  let pointer = null;
  let previous;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = '#d1dfd0';
    ctx.lineWidth = 17;
    for (const stroke of strokes) drawLine(ctx, stroke);
    ctx.strokeStyle = '#287452';
    ctx.lineWidth = 7;
    for (const line of ink) drawLine(ctx, line);
    const next = checkpoints[strokeIndex]?.[pointIndex];
    if (next && !roundDone) {
      ctx.fillStyle = '#19704b';
      ctx.beginPath();
      ctx.arc(...next, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (roundDone) {
    ink.push(...strokes);
    draw();
    return;
  }

  function coordinates(event) {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) * canvas.width / rect.width,
      (event.clientY - rect.top) * canvas.height / rect.height];
  }

  function visit(point) {
    const next = checkpoints[strokeIndex]?.[pointIndex];
    if (next && Math.hypot(point[0] - next[0], point[1] - next[1]) <= 18) pointIndex += 1;
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    const next = checkpoints[strokeIndex]?.[pointIndex];
    const point = coordinates(event);
    if (!next || Math.hypot(point[0] - next[0], point[1] - next[1]) > 23) {
      document.querySelector('#trace-status').textContent = 'Put your finger or mouse on the green dot.';
      return;
    }
    pointer = event.pointerId;
    previous = point;
    ink.push([point]);
    canvas.setPointerCapture(pointer);
    visit(point);
    draw();
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const point = coordinates(event);
    const steps = Math.ceil(Math.hypot(point[0] - previous[0], point[1] - previous[1]) / 5);
    for (let step = 1; step <= steps; step++) {
      visit([previous[0] + (point[0] - previous[0]) * step / steps,
        previous[1] + (point[1] - previous[1]) * step / steps]);
    }
    ink.at(-1).push(point);
    previous = point;
    draw();
  });
  function finishStroke(event) {
    if (pointer !== event.pointerId) return;
    pointer = null;
    if (pointIndex < checkpoints[strokeIndex].length) {
      document.querySelector('#trace-status').textContent = 'Keep going from the green dot.';
      return;
    }
    strokeIndex += 1;
    pointIndex = 0;
    if (strokeIndex === strokes.length) return finishRound('You wrote the number!');
    document.querySelector('#trace-status').textContent = task().count === 5
      ? 'Start at the green dot and draw the dash across from left to right.'
      : 'Start the next line at the green dot.';
    draw();
  }
  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);
  canvas.addEventListener('lostpointercapture', finishStroke);
  draw();
}

function treasureChest() {
  return '<span class="chest-art" aria-hidden="true"><span class="chest-lid"></span><span class="chest-inside"></span><span class="chest-body"></span><span class="chest-lock"></span></span>';
}

function treasureBoard(reveal) {
  if (!chestOpened) {
    return `<button class="chest-button" id="open-chest" data-action="open-chest">${treasureChest()}<span class="chest-label">Open the chest</span></button>`;
  }
  return `<div class="treasure-reveal ${reveal ? 'just-opened' : ''}">
    ${counters(task().toy, task().count)}
    <div class="open-chest">${treasureChest()}</div>
  </div>${choices()}`;
}

function sortBoard() {
  if (!items.some(item => !item.placed)) {
    const type = groups()[group];
    return counters(type, items.filter(item => item.type === type).length) + choices();
  }
  return `<div class="sort-board"><div class="tokens toy-tray" aria-label="Toys to sort">${items.map((item, i) => item.placed ? '' :
    `<button class="token sort-toy ${selected === i ? 'selected' : ''}" id="toy-${i}" data-toy="${i}" data-drag-icon="${toys[item.type].icon}" aria-label="Pick ${toys[item.type].label} ${i + 1}" aria-pressed="${selected === i}"><span aria-hidden="true">${toys[item.type].icon}</span></button>`
  ).join('')}</div><div class="baskets">${groups().map(type => {
    const packed = items.filter(item => item.type === type && item.placed);
    return `<button id="basket-${type}" class="basket" data-basket="${type}" aria-label="${toys[type].plural} basket, ${packed.length} inside">
      <span class="basket-art" aria-hidden="true"><span class="basket-handle"></span><span class="basket-opening"></span><span class="packed">${packed.map(() => `<span>${toys[type].icon}</span>`).join('')}</span><span class="basket-weave"></span><span class="basket-rim"></span><span class="basket-tag">${toys[type].icon}</span></span>
      <span class="basket-title">${toys[type].plural}</span></button>`;
  }).join('')}</div><p class="sort-help">Or tap a toy, then tap its basket.</p></div>`;
}

function render(focus, reveal = false) {
  renderTrail();
  const entry = lesson();
  const heading = stage === 'complete' ? (completed === lessons.length && index === lessons.length - 1 ? 'You’re a Number Explorer!' : 'You did it!') : entry.title;
  const step = stage === 'check' && rounds().length > 1 ? ` · ${round + 1} of ${rounds().length}` : '';
  const art = entry.art.map(icon => `<span>${icon}</span>`).join('');
  const hasRecording = stage === 'intro' && entry.id === 'M01-L003';
  let body;
  if (stage === 'intro') {
    const illustration = entry.type === 'match' ? treasureChest() : art;
    body = `<div class="hero-art" aria-hidden="true">${illustration}</div><p class="model">${entry.model}</p>
        <button class="primary" data-action="guided">Let’s play</button>`;
  } else if (stage === 'complete') {
    const nextUnit = unitAt(index + 1);
    const nextAvailable = canOpenLesson(index + 1);
    const nextLabel = unitAt(index) !== nextUnit ? `Start ${nextUnit}` : 'Next activity';
    const quiz = unitAt(index) !== nextUnit ? quizAfter.get(unitAt(index)) : null;
    const showQuiz = quiz && canTakeQuiz(quiz);
    body = `<div class="hero-art victory" aria-hidden="true"><span>⭐</span><span>🏆</span><span>✨</span></div>
      <div class="choices">${showQuiz ? `<button class="primary" data-quiz="${quiz.id}">Take the quiz</button>` : ''}
        <button class="${showQuiz ? 'quiet' : 'primary'}" data-action="${nextAvailable ? 'next' : nextUnit ? 'choose-unit' : 'replay'}">${nextAvailable ? nextLabel : nextUnit ? 'Choose a unit' : `Play ${unitAt(index)} again`}</button></div>`;
  } else {
    const board = entry.type === 'sort' ? sortBoard()
      : entry.type === 'match' ? treasureBoard(reveal)
      : entry.type === 'zero' ? emptyNest()
      : entry.type === 'frame' ? parcelBoard()
      : entry.type === 'teen-bus' ? teenBus()
      : task().path || entry.type === 'number-order' ? numberPath()
      : entry.type === 'count-by' ? countByGroups()
      : entry.type === 'place-value' ? cityBoard()
      : entry.type === 'patterns' ? patternBridge()
      : entry.type.startsWith('add-') ? additionBoard()
      : entry.type.startsWith('subtract-') ? subtractionBoard()
      : isSharingRound() ? sharingBoard()
      : entry.type.startsWith('fraction-') ? fractionBoard()
      : entry.type.startsWith('home-') ? homeBoard()
      : entry.type === 'compare' ? compareTrays()
      : entry.type === 'trace' ? numeralBoard()
      : counters(task().toy, task().count) + choices();
    body = `<div class="play-board">${board}</div>
      <div class="feedback" role="status">${message}</div>
      <div class="controls">${roundDone
        ? '<button class="primary" id="continue" data-action="continue">Continue</button>'
        : entry.type === 'match' && !chestOpened ? ''
          : '<button class="quiet" id="hint" data-action="hint">Hint</button>'}</div>`;
  }
  const instruction = promptForStage();
  const hearButton = hasRecording
    ? '<button class="quiet hear" id="hear-ife" data-action="ife">Hear it with Ife</button>'
    : sounds && stage !== 'complete'
      ? '<button class="quiet hear" id="hear" data-action="hear">◖)) Hear it</button>'
      : '';
  activity.innerHTML = `<div class="card ${stage}">
    <div class="card-meta"><span class="pill">${phases[stage]}${step}</span>${hearButton}</div>
    <h1 id="activity-title" tabindex="-1">${heading}</h1>
    <p id="instruction" class="instruction" tabindex="-1">${instruction}</p>${body}</div>`;
  setupTrace();
  if (focus) document.getElementById(focus)?.focus();
}

function promptForStage() {
  if (stage === 'complete') {
    const currentUnit = unitById.get(unitAt(index));
    const nextUnit = unitById.get(unitAt(index + 1));
    if (!nextUnit) return currentUnit.celebration ?? `You finished ${currentUnit.title}!`;
    if (currentUnit !== nextUnit && canOpenLesson(index + 1)) return `You finished ${currentUnit.title}! Next up: ${nextUnit.title}.`;
    return `You finished ${lesson().title}. Ready to try the next activity?`;
  }
  return stage === 'intro' ? lesson().intro : prompt();
}

function error(text, focus) {
  if (stage === 'check') needsFreshCheck = true;
  report(text, focus);
}

function report(text, focus) {
  message = text;
  render(focus);
}

function moveToy(type) {
  if (selected < 0) return report('Drag a toy here, or tap a toy first.', `basket-${type}`);
  if (items[selected].type !== type) return error('Look at your toy. Find the basket with the same picture.', `basket-${type}`);
  const label = toys[type].label;
  items[selected].placed = true;
  selected = -1;
  const next = items.findIndex(item => !item.placed);
  report(next < 0 ? 'All sorted! Now count each group.' : `The ${label} is in its basket!`, next < 0 ? 'instruction' : `toy-${next}`);
}

function moveEgg() {
  if (lesson().type !== 'zero' || placedCount <= task().count) return;
  placedCount -= 1;
  const moved = task().start - placedCount;
  const basketTotal = moved === 1 ? '1 egg in the basket.' : `${moved} eggs in the basket.`;
  report(placedCount === 0 ? `${basketTotal} The nest is empty!` : basketTotal,
    placedCount === 0 ? 'instruction' : 'egg-0');
}

function countItem(i) {
  if (counted.includes(i)) return report('You already touched that one. Try another object.', `count-${i}`);
  counted.push(i);
  report(stage === 'guided' ? `Count along: ${counted.length}.` : '', `count-${i}`);
}

function answer(n) {
  const type = lesson().type;
  if (roundDone || (type === 'match' && !chestOpened)) return;
  if (type.startsWith('add-')) {
    const [first, extra] = addends();
    if (type === 'add-story' ? !storySignChosen : placedCount !== extra) return;
    const expected = type === 'add-bond' ? extra : first + extra;
    if (n !== expected) return error(type === 'add-bond' ? 'Count only the berries you added.' : 'Count the starting group and all the extras.', `answer-${n}`);
    const [left, right] = type === 'add-rocket' ? task() : [first, extra];
    return finishRound(`Yes! ${left} plus ${right} equals ${first + extra}.`);
  }
  if (isSharingRound() || type.startsWith('fraction-')) return answerGroupsAndFractions(n);
  if (type.startsWith('home-')) return answerHome(n);
  if (type.startsWith('subtract-')) {
    const model = subtractionRound();
    if (!subtractionReady(model)) return;
    if (n !== model.expected) return error(subtractionHint(), `answer-${n}`);
    const sign = model.operation === '+' ? 'plus' : 'minus';
    return finishRound(`Yes! ${model.left} ${sign} ${model.right} equals ${model.total ?? model.expected}.`);
  }
  if (task().path) {
    const reminder = type === 'patterns' ? 'Look at the gap between each pair of numbers. How big is each jump?'
      : 'Try counting along the stones, one step at a time.';
    if (n !== task().count) return error(reminder, `answer-${n}`);
    return finishRound(`Yes! ${n} belongs on that stone.`);
  }
  if (type === 'count-by') {
    if (placedCount !== task().groups) return;
    if (n !== task().groups * task().step) return error(`Try again. Count in ${task().step}s, once for each group.`, `answer-${n}`);
    return finishRound(`Yes! ${task().groups} groups of ${task().step} make ${n}.`);
  }
  if (type === 'number-order') {
    const numbers = [...task().options].sort((a, b) => a - b);
    if (n !== numbers[placedCount]) return error('Look for the smallest number still left.', `answer-${n}`);
    placedCount += 1;
    if (placedCount === numbers.length) return finishRound('All the stones are in order!');
    return report(`${n} is in place. Which comes next?`, `answer-${task().options.find(option => !numbers.slice(0, placedCount).includes(option))}`);
  }
  if (type === 'zero') {
    if (n !== placedCount) return error('Look inside the nest. Count only the eggs that are still there.', `answer-${n}`);
    return finishRound(n === 0 ? 'Zero eggs. The nest is empty!' : `Yes! The nest has ${n} ${n === 1 ? 'egg' : 'eggs'}.`);
  }
  if (type === 'trace') {
    if (n !== task().count) return error('Count the stars one at a time. Then choose their number.', `answer-${n}`);
    traceReady = true;
    return report('You found it! Now write the number.', 'instruction');
  }
  const sorting = type === 'sort';
  const expected = sorting ? items.filter(item => item.type === groups()[group]).length : task().count;
  if (type !== 'match' && counted.length !== expected) {
    return report('Touch every object once before choosing a number.', 'count-0');
  }
  if (n !== expected) return error('Try counting again. The last number you say tells how many.', `answer-${n}`);
  if (sorting && group + 1 < groups().length) {
    group += 1;
    counted = [];
    return report('You counted that group! Now try the other basket.', 'instruction');
  }
  finishRound('You got it!');
}

function finishRound(text) {
  roundDone = true;
  report(text, 'continue');
}

function compareAnswer(choice) {
  if (roundDone) return;
  const { top, bottom, question } = task();
  const expected = top === bottom ? 'equal'
    : (question === 'more' ? top > bottom : top < bottom) ? 'top' : 'bottom';
  if (choice !== expected) return error('Match the stars in the same spots, then look for extras.', `compare-${choice}`);
  return finishRound(expected === 'equal' ? 'Both trays have the same number. They are equal!'
    : `Yes! ${expected === 'top' ? 'The top' : 'The bottom'} tray has ${question} stars.`);
}

function nextRound() {
  if (!roundDone) return;
  if (round + 1 < rounds().length) {
    round += 1;
    initRound();
    return render('instruction');
  }
  if (stage === 'guided') return enter('check');
  if (needsFreshCheck) {
    alternate = !alternate;
    round = 0;
    initRound();
    needsFreshCheck = false;
    return report('Nice practice! Try this set by yourself to finish.', 'instruction');
  }
  progress.complete(lesson().id);
  completed = progress.count();
  enter('complete');
}

// Pointer events give mouse, touch and pen the same drag behaviour.
// The ordinary buttons also work by tapping or with the keyboard.
let drag = null;
let ignoreDragClick = false;

activity.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || drag) return;
  ignoreDragClick = false;
  const source = event.target.closest('[data-drag-icon]');
  if (!source) return;
  drag = { source, id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null, target: null };
  source.setPointerCapture(event.pointerId);
});

function basketAt(event) {
  return document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-basket]') ?? null;
}

activity.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  if (!drag.ghost) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    drag.ghost = document.createElement('span');
    drag.ghost.className = 'drag-toy';
    drag.ghost.setAttribute('aria-hidden', 'true');
    drag.ghost.textContent = drag.source.dataset.dragIcon;
    document.body.append(drag.ghost);
    drag.source.classList.add('lifting');
  }
  drag.ghost.style.left = `${event.clientX}px`;
  drag.ghost.style.top = `${event.clientY}px`;
  const target = basketAt(event);
  if (target !== drag.target) {
    drag.target?.classList.remove('drop-hover');
    target?.classList.add('drop-hover');
    drag.target = target;
  }
});

function clearDrag() {
  const current = drag;
  drag = null;
  current?.target?.classList.remove('drop-hover');
  current?.source.classList.remove('lifting');
  current?.ghost?.remove();
  return current;
}

activity.addEventListener('pointerup', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const target = basketAt(event);
  const current = clearDrag();
  if (!current.ghost) return;
  ignoreDragClick = true;
  if (!target) return;
  if (current.source.dataset.action === 'remove-egg') {
    if (target.dataset.basket === 'egg-storage') moveEgg();
    return;
  }
  if (current.source.dataset.action === 'step-subtraction') {
    if (target.dataset.basket === 'duck-reeds') stepSubtraction();
    return;
  }
  selected = Number(current.source.dataset.toy);
  moveToy(target.dataset.basket);
});

for (const name of ['pointercancel', 'lostpointercapture']) {
  activity.addEventListener(name, event => {
    if (drag?.id === event.pointerId) clearDrag();
  });
}

activity.addEventListener('click', event => {
  if (ignoreDragClick && event.detail > 0) {
    ignoreDragClick = false;
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.quiz) return startQuiz(quizById.get(button.dataset.quiz), false);
  const { action, toy, basket, count, answer: number, compare, shape } = button.dataset;
  if (toy !== undefined) {
    selected = Number(toy);
    return report('', `toy-${toy}`);
  }
  if (basket !== undefined) return moveToy(basket);
  if (count !== undefined) return countItem(Number(count));
  if (number !== undefined) return answer(Number(number));
  if (compare !== undefined) return compareAnswer(compare);
  if (shape !== undefined) {
    if (shape !== task().shape) return error('Look for the shapes that repeat, then try again.', `tile-${shape}`);
    return finishRound(task().rule ?? 'You kept the pattern going!');
  }
  if (action === 'guided') return enter('guided');
  if (action === 'open-chest' && !chestOpened) {
    chestOpened = true;
    return render('instruction', true);
  }
  if (action === 'ife') return playIfe(button);
  if (action === 'hear') return speak(spokenPrompt());
  if (action === 'remove-egg') return moveEgg();
  if (action === 'story-minus') return error('More toys joined. Which sign tells us to add?', 'story-plus');
  if (action === 'story-plus') {
    storySignChosen = true;
    return report('Plus tells us to put the groups together. Choose the total.', 'instruction');
  }
  if (action === 'give-food' || action === 'take-food') {
    return movePortion(Number(button.dataset.portion), action === 'give-food');
  }
  if (action === 'fold-fraction' && placedCount < fractionFoldCount()) {
    placedCount += 1;
    return report('', placedCount < fractionFoldCount() ? 'fold-fraction' : 'instruction');
  }
  if (action === 'lay-block' && placedCount < task().sizes[0]) {
    placedCount += 1;
    const ready = placedCount === task().sizes[0];
    return report(stage === 'guided' ? `${placedCount} in place.` : '', ready ? 'instruction' : 'lay-block');
  }
  if (action === 'test-measure') {
    placedCount = 1;
    return report('', 'instruction');
  }
  if (action === 'market-currency' && !roundDone) {
    const { code } = button.dataset;
    if (marketCurrency !== code && Object.hasOwn(currencies, code)) {
      marketCurrency = code;
      marketCoins = [];
      try { localStorage.setItem(marketCurrencyKey, code); } catch { /* Use the selection for this visit. */ }
      return report('', `market-${code}`);
    }
    return;
  }
  if (action === 'add-coin' && moneyTotal() < task().value) {
    const coin = Number(button.dataset.coin);
    marketCoins.push(coin);
    const total = moneyTotal();
    return report(total > task().value ? 'That is too much. Tap a coin on the counter to take it back.' : '',
      total > task().value ? 'instruction' : total === task().value ? 'pay-coins' : `add-coin-${coin}`);
  }
  if (action === 'remove-coin') {
    const coin = marketCoins[Number(button.dataset.coin)];
    marketCoins.splice(Number(button.dataset.coin), 1);
    return report('', moneyTotal() >= task().value ? 'pay-coins' : `add-coin-${coin}`);
  }
  if (action === 'pay-coins') {
    const total = moneyTotal();
    if (total !== task().value) return error(total < task().value ? 'Add more coins to make the price.' : 'Take back a coin. You have too much.', 'pay-coins');
    return finishRound(`You paid exactly ${moneyName(total)}!`);
  }
  if (action === 'move-robot') {
    const { direction } = button.dataset;
    if (direction !== task().moves[placedCount]) return error(homeHint(), `robot-${direction}`);
    robotTile += robotDirections[direction].delta;
    placedCount += 1;
    if (placedCount === task().moves.length) return finishRound('The robot reached its toy!');
    return report('', 'instruction');
  }
  if (action === 'step-subtraction') return stepSubtraction();
  if (action === 'detective-plus' || action === 'detective-minus') {
    const sign = action === 'detective-plus' ? '+' : '−';
    if (sign !== task().operation) return error(subtractionHint(), action);
    storySignChosen = true;
    return report('You found the sign! Now choose the answer.', 'instruction');
  }
  if (action === 'step-addition') {
    const [first, extra] = addends();
    placedCount = lesson().type === 'add-parade' ? extra : Math.min(extra, placedCount + 1);
    const tally = stage === 'guided' && lesson().type !== 'add-bond' ? `${first + placedCount} so far.` : '';
    return report(tally, placedCount === extra ? 'instruction' : 'step-addition');
  }
  if (action === 'count-group') {
    placedCount += 1;
    return report(stage === 'guided' ? `${placedCount * task().step} so far.` : '',
      placedCount === task().groups ? 'instruction' : `group-${placedCount}`);
  }
  if (action === 'add-tower' || action === 'undo-tower') {
    towerCount += action === 'add-tower' ? 1 : -1;
    return report('', towerCount >= 10 ? 'check-city' : 'add-tower');
  }
  if (action === 'add-house' || action === 'undo-house') {
    placedCount += action === 'add-house' ? 1 : -1;
    return report('', placedCount >= 9 ? 'check-city' : 'add-house');
  }
  if (action === 'check-city') {
    const total = towerCount * 10 + placedCount;
    if (total !== task().count) return error(`Your city shows ${total}. Count each tower as ten and each house as one.`, 'check-city');
    return finishRound(total === 100 ? 'Ten towers of ten make one hundred!' : `Yes! ${towerCount} tens and ${placedCount} ones make ${total}.`);
  }
  if (action === 'board-passenger') {
    placedCount += 1;
    return report('', placedCount < 10 ? 'board-passenger' : 'check-bus');
  }
  if (action === 'undo-passenger') {
    placedCount -= 1;
    return report('', 'board-passenger');
  }
  if (action === 'check-bus') {
    const total = 10 + placedCount;
    if (total < task().count) return error('The bus needs more passengers. Count on from ten.', 'board-passenger');
    if (total > task().count) return error('Too many passengers. Tap Undo and count again.', 'undo-passenger');
    return finishRound(`Ten and ${placedCount} more make ${total}!`);
  }
  if (action === 'add-piece' && placedCount < 10) {
    placedCount += 1;
    return report('', placedCount < 10 ? 'add-piece' : 'check-frame');
  }
  if (action === 'undo-piece' && placedCount > task().start) {
    placedCount -= 1;
    return report('', 'add-piece');
  }
  if (action === 'check-frame') {
    if (placedCount < task().count) return error('The frame needs more. Count what’s there and add one at a time.', 'add-piece');
    if (placedCount > task().count) return error('There are too many. Tap Undo and count again.', 'undo-piece');
    return finishRound(placedCount === 10 ? 'Ten! Every space is filled.' : `Yes! You made ${placedCount}.`);
  }
  if (action === 'clear-trace') return render('clear-trace');
  if (action === 'paper-trace') {
    const paper = document.querySelector('#paper-trace');
    paper.hidden = false;
    paper.querySelector('button').focus();
    return;
  }
  if (action === 'finish-trace') return finishRound('Well done for writing it on paper!');
  if (action === 'continue') return nextRound();
  if (action === 'choose-unit') return showUnitPicker();
  if (action === 'next' || action === 'replay') {
    return openLesson(action === 'next' ? index + 1 : lessonIndexesByUnit.get(unitAt(index))[0]);
  }
  if (action === 'hint') {
    if (lesson().type.startsWith('subtract-')) return error(subtractionHint(), 'hint');
    if (lesson().type.startsWith('home-')) return error(homeHint(), 'hint');
    if (isSharingRound() || lesson().type.startsWith('fraction-')) return error(groupsAndFractionsHint(), 'hint');
    if (lesson().type.startsWith('add-')) {
      const type = lesson().type;
      const [first] = addends();
      if (type === 'add-bond') return error('Count the empty spaces first. They show how many berries are missing.', 'hint');
      if (type === 'add-story' && !storySignChosen) return error('Use plus when groups join or more toys arrive.', 'hint');
      return error(`Start at ${first}. Count on one time for each extra item or jump.`, 'hint');
    }
    if (lesson().type === 'number-neighbour') return error('One more is one step right. One less is one step left.', 'hint');
    if (lesson().type === 'number-hops') return error('Look at the first two stones. Are the numbers going up or down?', 'hint');
    if (lesson().type === 'count-by') return error(`Say only one number for each group. Start with ${task().step}, then ${task().step * 2}.`, 'hint');
    if (lesson().type === 'place-value') return error('Add a tower for every group of ten. Use houses for the ones left over.', 'hint');
    if (lesson().type === 'patterns') return error(task().path ? 'Compare two neighbouring numbers to find the size of one jump.'
      : 'Say the shapes from left to right. Listen for the part that repeats.', 'hint');
    if (lesson().type === 'teen-bus') return error('The first group already has ten. Say eleven when the next passenger gets on.', 'hint');
    if (lesson().type === 'number-path' || (lesson().type === 'number-order' && task().path)) {
      return error('Say the numbers in order. Pause at the stone with the question mark.', 'hint');
    }
    if (lesson().type === 'number-order') return error('Look at the numbers left below the stones. Which one would you say first when counting?', 'hint');
    if (lesson().type === 'compare') return error(`The top has ${task().top} stars and the bottom has ${task().bottom}. Which has ${task().question}, or do they match?`, 'hint');
    if (lesson().type === 'zero') return error('An empty nest has no eggs. We show that with zero.', 'hint');
    if (lesson().type === 'frame') return error('The top row has five spaces. Count on as you fill the second row.', 'hint');
    if (lesson().type === 'trace') {
      if (traceReady) {
        document.querySelector('#trace-status').textContent = 'Start at the green dot. Follow the wide line slowly.';
        return;
      }
      return error('Point to one star at a time. If there are no stars, the number is zero.', 'hint');
    }
    const sorting = lesson().type === 'sort' && items.some(item => !item.placed);
    return error(sorting ? 'Match the picture on the toy to the picture on a basket.'
      : 'Start at one side. Touch each object once and say one number for each touch.', 'hint');
  }
});

trail.addEventListener('click', event => {
  const button = event.target.closest('[data-lesson]');
  if (!button || button.disabled) return;
  openLesson(Number(button.dataset.lesson));
});

function showUnitPicker() {
  renderUnitPicker();
  unitPicker.showModal();
  unitList.querySelector('[aria-current]')?.focus();
}

document.querySelector('#open-units').addEventListener('click', showUnitPicker);

unitList.addEventListener('click', event => {
  const quizButton = event.target.closest('[data-quiz]');
  if (quizButton) return startQuiz(quizById.get(quizButton.dataset.quiz), true);
  const button = event.target.closest('[data-unit]');
  if (!button) return;
  const unitId = button.dataset.unit;
  unitPicker.close();
  if (unitId === unitAt(index)) return;
  const indexes = lessonIndexesByUnit.get(unitId);
  const next = firstUnfinishedInUnit(unitId);
  openLesson(canOpenLesson(next) ? next : indexes.find(canOpenLesson));
});

resumeLesson.addEventListener('click', () => openLesson(completed));

if (sounds) {
  document.querySelector('#voice-settings').hidden = false;
  updateVoicePicker();
  speechSynthesis.addEventListener('voiceschanged', updateVoicePicker);
  voicePicker.addEventListener('change', () => {
    voiceChoice = voicePicker.value;
    try { localStorage.setItem(voiceKey, voiceChoice); } catch { /* Keep the choice for this session. */ }
  });
  document.querySelector('#preview-voice').addEventListener('click', () => {
    speak('Hello! I’m here to help you count. Let’s find three toys together.');
  });
  guide.addEventListener('close', () => speechSynthesis.cancel());
}

document.querySelector('#grown').addEventListener('click', () => {
  stopIfe();
  if (sounds) updateVoicePicker();
  guide.showModal();
});
const install = document.querySelector('#install');
let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  install.hidden = false;
});
install.addEventListener('click', async () => {
  if (!installPrompt) return;
  const result = await installPrompt.prompt().catch(() => null);
  installPrompt = null;
  install.hidden = true;
  if (result?.outcome === 'accepted') guide.close();
});

render();
progress.wire((saved, reset) => {
  document.querySelectorAll('[data-quiz-best]').forEach(label => {
    label.textContent = quizBestLabel(label.dataset.quizBest);
  });
  const previous = completed;
  completed = saved;
  if (reset || !canOpenLesson(index) || (saved !== previous && stage === 'intro' && index === previous)) {
    index = Math.min(saved, lessons.length - 1);
    if (reset) {
      stopIfe();
      if (sounds) speechSynthesis.cancel();
      stage = saved === lessons.length ? 'complete' : 'intro';
      message = '';
      render();
    } else {
      enter(saved === lessons.length ? 'complete' : 'intro');
    }
  } else renderTrail();
});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* Online play remains available. */ });
}
