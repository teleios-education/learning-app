import { lessonUnit } from '../../curriculum/lesson-unit.js';
import { createActivityRegistry } from './activities/index.js';
import { createAnswerChoices } from './answer-choices.js';
import { bindDrag } from './drag.js';

export function mountLessonRunner({ course, progress, narration, openReleasedUnits, showUnits, showAccount }) {
  const { lessons, units, grade, visuals, retryOrder } = course;
  const activity = document.querySelector('#activity');
  const trail = document.querySelector('#trail');
  const resumeLesson = document.querySelector('#resume-lesson');
  const picker = document.querySelector('#lesson-picker');
  const previous = document.querySelector('#previous-activity');
  const next = document.querySelector('#next-activity');
  const positionButton = document.querySelector('#activity-position');

  function showActivities() {
    narration.stop();
    picker.showModal();
    trail.querySelector('[aria-current]')?.focus();
  }

  positionButton.addEventListener('click', showActivities);
  picker.addEventListener('click', event => {
    const link = event.target.closest('[data-link]');
    if (!link) return;
    picker.close();
    document.getElementById(link.dataset.link).click();
  });

  const unitById = new Map(units.map(unit => [unit.id, unit]));
  const lessonIndexesByUnit = new Map(units.map(unit => [unit.id, []]));
  lessons.forEach((_, i) => lessonIndexesByUnit.get(unitAt(i)).push(i));
  // The display order may include upcoming lessons. Navigation skips those slots.
  const outlines = new Map(units.map(unit => {
    const indexes = lessonIndexesByUnit.get(unit.id);
    const released = new Map(indexes.map(i => [lessons[i].id, i]));
    const entries = unit.outline ?? indexes.map(i => lessons[i]);
    return [unit.id, entries.map(entry => ({ entry, index: released.get(entry.id) }))];
  }));
  const lastReleasedUnit = unitAt(lessons.length - 1);
  const nextPlannedUnit = units[units.findIndex(unit => unit.id === lastReleasedUnit) + 1];

  let completed = progress.count();
  const restoredIndex = selectedIndex();
  let index = restoredIndex ?? resumeIndex();
  let stage = restoredIndex === undefined ? resumeStage()
    : history.state.activitySelection.complete && isDone(index) ? 'complete' : 'intro';
  let round = 0;
  let alternate = false;
  let message = '';
  let needsFreshCheck = false;
  let missedRounds = [];
  let roundDone = false;
  let givingHint = false;

  const phases = { intro: 'Meet it', guided: 'Practise together', check: 'Your turn', complete: 'Well done!' };
  const state = {
    get stage() { return stage; },
    get round() { return round; },
    get alternate() { return alternate; },
    get roundDone() { return roundDone; },
  };
  const { choices, nearbyChoices } = createAnswerChoices(state);
  const activities = createActivityRegistry({
    activity, state, lesson, task, choices, nearbyChoices, report, error, finishRound, render, visuals, narration, progress, saveMission,
  });

  function currentActivity() {
    const roundType = stage === 'guided' || stage === 'check' ? task().activityType : undefined;
    return activities.get(roundType ?? lesson().type);
  }

  function lesson() { return lessons[index]; }
  function unitAt(i) { return lessons[i] && lessonUnit(lessons[i]); }

  function isDone(i) {
    return progress.isComplete(lessons[i]?.id);
  }

  function firstUnfinishedInUnit(unitId) {
    return lessonIndexesByUnit.get(unitId).find(i => !isDone(i));
  }

  function signedIn() {
    return Boolean(progress.snapshot().account);
  }

  function resumeIndex() {
    return signedIn() ? Math.min(completed, lessons.length - 1) : 0;
  }

  function resumeStage() {
    return (signedIn() ? completed === lessons.length : isDone(0)) ? 'complete' : 'intro';
  }

  function canOpenLesson(i) {
    if (!lessons[i]) return false;
    if (!signedIn()) return i === 0;
    const next = openReleasedUnits ? firstUnfinishedInUnit(unitAt(i)) : completed;
    return isDone(i) || i === next;
  }

  function selectedIndex() {
    const selection = history.state?.activitySelection;
    if (selection?.courseId !== course.id || selection.accountId !== progress.snapshot().account?.id) return;
    const savedIndex = lessons.findIndex(entry => entry.id === selection.lessonId);
    if (canOpenLesson(savedIndex)) return savedIndex;
  }

  function openLesson(nextIndex) {
    if (!canOpenLesson(nextIndex) || (nextIndex === index && stage !== 'complete')) return;
    index = nextIndex;
    enter('intro');
  }
  function rounds() {
    if (stage === 'guided') return lesson().guided;
    if (!alternate) return lesson().check;
    if (!retryOrder) return lesson().retry;
    const order = retryOrder[lesson().id];
    const questions = new Set(missedRounds.map(i => order?.[i] ?? i));
    return [...questions].map(i => lesson().retry[i]);
  }
  function task() { return rounds()[round]; }


  function initRound() {
    roundDone = false;
    message = '';
    currentActivity().reset();
  }

  function teachingStep() {
    return stage === 'intro' ? lesson().teaching?.[round] : undefined;
  }

  function spokenPrompt() {
    const example = teachingStep();
    if (example?.spoken) return example.spoken;
    if (example && !example.useIntroVoice) return `${example.title.replace(/\?$/, '')}. ${example.text}`;
    if (stage === 'intro') return lesson().narration ?? `${lesson().intro} ${lesson().model}`;
    if (roundDone) return 'You got it! Tap continue when you’re ready.';
    return currentActivity().spokenPrompt?.() ?? currentActivity().prompt();
  }

  // Partial missions belong to this learner and device. Only finishing the lesson
  // writes course completion, including any required fresh questions.
  function checkpoint(){
    if(!lesson().saveMissions)return;
    const saved=progress.readPractice(lesson().id);
    if(!saved||!['guided','check'].includes(saved.stage)||!Array.isArray(saved.missed))return;
    if(saved.missed.some(i=>!Number.isInteger(i)||!lesson().check[i]))return;
    const length=saved.alternate?saved.missed.length:lesson()[saved.stage].length;
    if(Number.isInteger(saved.round)&&saved.round>=0&&saved.round<length)return saved;
  }

  function resumeMissions(){
    const saved=checkpoint();
    if(!saved)return enter('guided');
    narration.stop();
    stage=saved.stage;
    round=saved.round;
    alternate=saved.alternate;
    missedRounds=saved.missed;
    if(saved.finished){
      roundDone=true;
      return nextRound();
    }
    initRound();
    currentActivity().restorePractice?.(saved.practice);
    render('instruction');
  }

  function enter(next, focus = 'activity-title', startRound = 0) {
    narration.stop();
    stage = next;
    history.replaceState({
      ...history.state,
      activitySelection: {
        courseId: course.id,
        accountId: progress.snapshot().account?.id,
        lessonId: lesson().id,
        complete: stage === 'complete',
      },
    }, '');
    round = startRound;
    alternate = false;
    message = '';
    needsFreshCheck = false;
    missedRounds = [];
    roundDone = false;
    if (next === 'guided') round = currentActivity().resumeGuided?.() ?? startRound;
    if (next === 'guided' || next === 'check') initRound();
    render(focus);
  }

  function renderTrail() {
    const activeUnit = unitById.get(unitAt(index));
    const indexes = lessonIndexesByUnit.get(activeUnit.id);
    const done = indexes.filter(isDone).length;
    document.querySelector('#unit-code').textContent = `GRADE ${grade} · ${activeUnit.id}`;
    document.querySelector('#trail-heading').textContent = activeUnit.title;
    document.querySelector('#current-unit').textContent = activeUnit.title;
    document.querySelector('#mobile-unit').textContent = `Unit ${units.indexOf(activeUnit) + 1}`;
    const position = indexes.indexOf(index);
    const outline = outlines.get(activeUnit.id);
    const displayPosition = outline.findIndex(slot => slot.index === index);
    const count = `${displayPosition + 1} of ${outline.length}`;
    document.querySelector('#activity-count').textContent = count;
    positionButton.setAttribute('aria-label', `Activity ${count}. Choose an activity in ${activeUnit.title}`);
    previous.disabled = !canOpenLesson(indexes[position - 1]);
    next.disabled = !canOpenLesson(indexes[position + 1]);
    const guest = !signedIn();
    document.querySelector('#unit-progress').textContent = guest ? 'Sign in to unlock more' : `${done} / ${outline.length} done`;
    resumeLesson.hidden = guest || completed >= lessons.length || index === completed
      || (stage === 'complete' && index + 1 === completed);
    trail.innerHTML = outline.map(({ entry, index: i }, position) => {
      if (entry.planned) return `<li><button type="button" class="trail-item upcoming" disabled>
        <span class="step-n" aria-hidden="true">${position + 1}</span><span class="lesson-picture" aria-hidden="true">⌛</span><span>${entry.title}<small>Coming soon</small></span></button></li>`;
      const finished = (!guest || i === 0) && isDone(i);
      const locked = !canOpenLesson(i);
      const status = finished ? 'Done' : locked ? (guest ? 'Sign in to unlock' : 'Locked') : 'Ready to play';
      return `<li><button type="button" class="trail-item" data-lesson="${i}" ${locked ? 'disabled' : ''} ${i === index ? 'aria-current="step"' : ''}>
        <span class="step-n" aria-hidden="true">${finished ? '✓' : position + 1}</span><span class="lesson-picture" aria-hidden="true">${entry.art[0]}</span><span>${entry.short}<small>${status}</small></span></button></li>`;
    }).join('');
  }

  function render(focus, reveal = false) {
    renderTrail();
    const entry = lesson();
    const finishedCourse = courseFinished();
    const heading = stage === 'complete' ? (finishedCourse ? course.completionTitle ?? 'You finished the course!' : 'You did it!') : entry.title;
    const example = teachingStep();
    const phase = example ? `Let’s learn · ${round + 1} of ${entry.teaching.length}` : stage === 'check' && retryOrder && alternate ? 'Try another' : phases[stage];
    const step = stage === 'check' && !entry.challengeProgress && rounds().length > 1 ? ` · ${round + 1} of ${rounds().length}` : '';
    const art = entry.art.map(icon => `<span>${icon}</span>`).join('');
    let body;
    if (example) {
      const last = round === entry.teaching.length - 1;
      const practise = entry.practiseEachStep;
      const resume=checkpoint() ? `<button class="primary" data-action="resume-missions">${entry.resumeLabel ?? 'Continue the party'}</button>` : '';
      body = `${currentActivity().teachingArt(example.scene)}
        <div class="lesson-steps">
          ${round===0?resume:''}
          ${round && !practise ? '<button class="quiet" data-action="teach-back">Back</button>' : ''}
          ${entry.replayStep ? '<button class="quiet" data-action="teach-repeat">Watch again</button>'
            : last && !practise ? '<button class="quiet" data-action="teach-replay">See again</button>' : ''}
          ${practise && resume && round === 0 ? '' : practise ? '<button class="primary" data-action="guided">My turn</button>'
            : last ? '<button class="primary" data-action="guided">Let’s play</button>'
            : '<button class="primary" data-action="teach-next">Next →</button>'}
        </div>`;
    } else if (stage === 'intro') {
      const illustration = currentActivity().introArt?.() ?? art;
      body = `<div class="hero-art" aria-hidden="true">${illustration}</div><p class="model">${entry.model}</p>
          <button class="primary" data-action="guided">Let’s play</button>`;
    } else if (stage === 'complete') {
      const nextUnit = unitAt(index + 1);
      const canContinue = !finishedCourse && canOpenLesson(index + 1);
      const nextLabel = unitAt(index) !== nextUnit ? `Start ${nextUnit}` : 'Next activity';
      body = `<div class="hero-art victory" aria-hidden="true"><span>⭐</span><span>🏆</span><span>✨</span></div>
        <div class="choices">${signedIn()
          ? `<button class="primary" data-action="${canContinue ? 'next' : 'choose-unit'}">${canContinue ? nextLabel : 'Choose a unit'}</button>`
          : `${showAccount ? '<button class="primary" data-action="signin">Sign in</button><button class="quiet" data-action="signup">Create an account</button>' : ''}
             <button class="quiet" data-action="replay">Play again</button>`}</div>`;
    } else {
      const game = currentActivity();
      const board = game.board(reveal);
      const feedback = `<div class="feedback" role="status">${message}</div>`;
      const controls = `<div class="controls">${roundDone
          ? game.breakControls?.() || '<button class="primary" id="continue" data-action="continue">Continue</button>'
          : game.canHint?.() === false ? ''
            : '<button class="quiet" id="hint" data-action="hint">Hint</button>'}</div>`;
      body = roundDone && game.continueInBoard?.()
        ? `<div class="play-board">${board}${feedback}${controls}</div>`
        : `<div class="play-board">${board}</div>${feedback}${controls}`;
    }
    const instruction = promptForStage();
    const clip = stage !== 'complete' && course.narration && narration.hasClip(spokenPrompt());
    const hearButton = (clip || narration.available) && stage !== 'complete'
      ? '<button class="quiet hear" id="hear" data-action="hear"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 4q7 8 0 16"/></svg> Hear it</button>'
      : '';
    const voiceControls = `${hearButton}${clip ? '<small>AI-generated voice</small>' : ''}`;
    activity.innerHTML = `<div class="card ${stage}">
      <div class="card-meta"><span class="pill">${phase}${step}</span>${clip ? `<div class="narration-controls">${voiceControls}</div>` : voiceControls}</div>
      <h1 id="activity-title" tabindex="-1">${heading}</h1>
      <p id="instruction" class="instruction" tabindex="-1">${instruction}</p>${body}</div>`;
    currentActivity().afterRender?.();
    if (focus) document.getElementById(focus)?.focus();
  }

  function courseFinished() {
    return signedIn() && completed === lessons.length && !nextPlannedUnit;
  }

  function promptForStage() {
    if (stage === 'complete') {
      if (!signedIn()) return 'You finished the first activity! Ask a grown-up to sign in or create an account to keep learning.';
      if (courseFinished()) return `You finished all ${units.length} units of Grade ${grade} ${course.subject}!`;
      const currentUnit = unitById.get(unitAt(index));
      const nextUnit = unitById.get(unitAt(index + 1));
      if (!nextUnit) {
        const celebration = currentUnit.celebration ?? `You finished ${currentUnit.title}!`;
        return nextPlannedUnit ? `${celebration} Coming later: ${nextPlannedUnit.title}.` : celebration;
      }
      if (currentUnit !== nextUnit && canOpenLesson(index + 1)) return `You finished ${currentUnit.title}! Next up: ${nextUnit.title}.`;
      return `You finished ${lesson().title}. Ready to try the next activity?`;
    }
    const example = teachingStep();
    if (example) return `<strong class="lesson-question">${example.title}</strong>${example.text}`;
    if (stage === 'intro') return lesson().intro;
    return roundDone ? currentActivity().donePrompt?.() || 'You got it! Tap continue.' : currentActivity().prompt();
  }

  function error(text, focus) {
    if (stage === 'check') {
      if (!retryOrder) needsFreshCheck = true;
      else if (!alternate && !givingHint && missedRounds.at(-1) !== round) {
        missedRounds.push(round);
        saveMission(false);
      }
    }
    report(text, focus);
  }

  function report(text, focus) {
    message = text;
    render(focus);
  }

  function saveMission(finished) {
    if(lesson().saveMissions)progress.savePractice(lesson().id,{stage,round,alternate,missed:missedRounds,finished,
      practice:finished?undefined:currentActivity().practiceSnapshot?.()});
  }

  function finishRound(text) {
    saveMission(true);
    roundDone = true;
    report(text, 'continue');
  }

  function nextRound() {
    if (!roundDone) return;
    if (round + 1 < rounds().length) {
      if (stage === 'guided' && lesson().practiseEachStep) return enter('intro', 'instruction', round + 1);
      narration.stop();
      round += 1;
      initRound();
      return render('instruction');
    }
    if (stage === 'guided') return enter('check');
    if (retryOrder && !alternate && missedRounds.length) {
      narration.stop();
      alternate = true;
      round = 0;
      initRound();
      return report(rounds().length === 1 ? 'Try one more like the question you missed.'
        : 'Try a few more like the questions you missed.', 'instruction');
    }
    if (needsFreshCheck) {
      alternate = !alternate;
      round = 0;
      initRound();
      needsFreshCheck = false;
      return report('Nice practice! Try this set by yourself to finish.', 'instruction');
    }
    if(lesson().saveMissions)progress.savePractice(lesson().id,null);
    progress.complete(lesson().id);
    completed = progress.count();
    enter('complete');
  }

  const consumedClick = bindDrag(activity, (source, basket) => currentActivity().drop?.(source, basket));

  activity.addEventListener('click', event => {
    if (consumedClick(event)) return;
    const button = event.target.closest('button');
    if (!button) return;
    const { action, answer, shape } = button.dataset;
    if (teachingStep() && action?.startsWith('teach-')) {
      narration.stop();
      if (action === 'teach-repeat') return render('instruction');
      round = action === 'teach-replay' ? 0 : round + (action === 'teach-next' ? 1 : -1);
      return render('instruction');
    }
    if (action === 'resume-missions'||(action==='guided'&&(!lesson().practiseEachStep||round===0)&&checkpoint()))return resumeMissions();
    if (action === 'guided') return enter('guided', 'activity-title', lesson().practiseEachStep ? round : 0);
    if (action === 'hear') return narration.speak(spokenPrompt());
    if (action === 'continue') return nextRound();
    if (action === 'choose-unit') return showUnits();
    if (action === 'next') return openLesson(index + 1);
    if (action === 'replay') return openLesson(index);
    if (action === 'signin' || action === 'signup') return showAccount?.(action);

    const game = currentActivity();
    if (action === 'hint') {
      givingHint = true;
      try {
        return game.hint();
      } finally {
        givingHint = false;
      }
    }
    if (answer !== undefined && !roundDone) return game.answer(Number(answer));
    if (shape !== undefined) {
      if (shape !== task().shape) return error('Look for the shapes that repeat, then try again.', `tile-${shape}`);
      return finishRound(task().rule ?? 'You kept the pattern going!');
    }
    game.handle(button);
  });

  function moveWithinUnit(direction) {
    const indexes = lessonIndexesByUnit.get(unitAt(index));
    openLesson(indexes[indexes.indexOf(index) + direction]);
  }

  previous.addEventListener('click', () => moveWithinUnit(-1));
  next.addEventListener('click', () => moveWithinUnit(1));

  trail.addEventListener('click', event => {
    const button = event.target.closest('[data-lesson]');
    if (!button || button.disabled) return;
    picker.close();
    openLesson(Number(button.dataset.lesson));
  });
  resumeLesson.addEventListener('click', () => openLesson(completed));

  function openUnit(id) {
    if (id === unitAt(index)) return;
    const indexes = lessonIndexesByUnit.get(id) ?? [];
    const next = firstUnfinishedInUnit(id);
    openLesson(canOpenLesson(next) ? next : indexes.find(canOpenLesson));
  }

  function unitStatus(id) {
    const indexes = lessonIndexesByUnit.get(id);
    return {
      active: id === unitAt(index),
      available: indexes.some(canOpenLesson),
      total: outlines.get(id).length,
      guest: !signedIn(),
      done: indexes.filter(isDone).length,
    };
  }

  function updateProgress(saved, reset) {
    const previous = completed;
    completed = saved;
    const wasAtResume = index === (signedIn() ? previous : 0);
    const shouldResume = saved !== previous && stage === 'intro' && wasAtResume && selectedIndex() !== index;
    if (reset || !canOpenLesson(index) || shouldResume) {
      index = resumeIndex();
      enter(resumeStage(), reset ? null : 'activity-title');
    } else renderTrail();
  }

  render();
  return { openUnit, unitStatus, updateProgress };
}
