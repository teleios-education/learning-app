import { drawAttempt, matchesMoneyBuild, matchesReviewAnswer } from './attempt.js';
import { mountDigitTracing } from '../lesson/activities/digit-tracing.js';
import { useWritingPad } from '../lesson/activities/writing-pad.js';
import { lessonUnit } from '../../curriculum/lesson-unit.js';
import { equalArray, sumFrame } from '../lesson/activities/boards.js';
import { shownFractions } from '../lesson/activities/fraction-boards.js';
import { playMoney, shownMoney } from '../lesson/activities/money-models.js';
import { measurementPicture } from '../lesson/activities/measurement-boards.js';
import { timeOnClock } from '../lesson/activities/time-boards.js';
import { shapeLessonPicture } from '../lesson/activities/geometry-boards.js';
import { robotReviewPicture } from '../lesson/activities/route-boards.js';
import { patternStrip } from '../lesson/activities/rotated-pattern.js';
import { dataPicture } from '../lesson/activities/data-boards.js';

export function mountReviews(course, progress, narration, showAccount) {
  if (!course.quizzes?.length) return;
  const launcher = document.querySelector('#open-reviews');
  const dialog = document.querySelector('#review-dialog');
  const title = document.querySelector('#review-title');
  const content = document.querySelector('#review-content');
  const leave = document.querySelector('#review-close');
  let attempt;
  let result;
  const guard = event => {
    event.preventDefault();
    event.returnValue = true;
  };
  const owner = () => progress.snapshot().account?.id;
  const allowed = quiz => Boolean(owner()) && course.lessons.filter(lesson => quiz.units.includes(lessonUnit(lesson)))
    .every(lesson => progress.isComplete(lesson.id));

  function add(tag, text, parent = content) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }

  function button(text, callback, parent = content, style = 'quiet') {
    const element = add('button', text, parent);
    element.type = 'button';
    element.className = style;
    element.addEventListener('click', callback);
    return element;
  }

  function hearQuestion(prompt) {
    if (!narration.available) return;
    const usesRecording = narration.hasClip(prompt);
    const controls = usesRecording ? add('div', '') : content;
    if (usesRecording) controls.className = 'narration-controls';
    button('Hear it', () => narration.speak(prompt), controls);
    if (usesRecording) add('small', 'AI-generated voice', controls);
  }

  function showList() {
    title.textContent = 'Unit reviews';
    content.replaceChildren();
    if (!owner()) {
      add('p', 'Sign in to unlock unit reviews.');
      if (showAccount) button('Sign in', () => {
        dialog.close();
        showAccount('signin');
      }, content, 'primary');
      return;
    }
    for (const quiz of course.quizzes) {
      const card = add('section', '');
      card.className = 'review-option';
      add('h3', quiz.title, card);
      const best = progress.bestQuizScore(quiz.id);
      if (best !== undefined) add('p', `Best score: ${best} / 10`, card);
      if (allowed(quiz)) button('Start ten-question review', () => start(quiz), card, 'primary');
      else add('p', `Finish ${quiz.units.join(' and ')} to open this review.`, card);
    }
  }

  function start(quiz) {
    if (!allowed(quiz)) return;
    attempt = { quiz, questions: drawAttempt(course.id, quiz), index: 0, score: 0, firstCorrect: null, owner: owner() };
    result = null;
    window.addEventListener('beforeunload', guard);
    showQuestion();
  }

  function score(correct, explanation) {
    if (correct) attempt.score += 1;
    content.replaceChildren();
    const heading = add('h3', correct ? 'That fits!' : 'Keep practising');
    add('p', explanation);
    heading.tabIndex = -1;
    heading.focus();
    button('Continue', () => {
      attempt.index += 1;
      attempt.firstCorrect = null;
      if (attempt.index < 10) return showQuestion();
      const { quiz, score: final } = attempt;
      progress.completeQuiz(quiz.id, final);
      result = { quiz, score: final, owner: attempt.owner };
      clearAttempt();
      showResult();
    }, content, 'primary');
  }

  function showResult() {
    const { quiz, score: final } = result;
    title.textContent = 'Review complete';
    content.replaceChildren();
    add('h3', `You scored ${final} out of 10`);
    add('p', `Best score: ${progress.bestQuizScore(quiz.id)} / 10`);
    const actions = add('div', '');
    actions.className = 'choices';
    button('Try new questions', () => start(quiz), actions, 'primary');
    button('All reviews', () => { result = null; showList(); }, actions);
  }

  function showQuestion() {
    narration.stop();
    const item = attempt.questions[attempt.index];
    title.textContent = attempt.quiz.title;
    content.replaceChildren();
    add('p', `Question ${attempt.index + 1} of 10`);
    if (item.numeral !== undefined) return showTrace(item.numeral);

    const question = attempt.firstCorrect === null ? item : item.followUp;
    const heading = add('h3', question.prompt);
    heading.tabIndex = -1;
    heading.focus();
    if (question.routeFigure) add('div', '').innerHTML = robotReviewPicture(question.routeFigure);
    if (question.patternFigure) add('div', '').innerHTML = patternStrip(question.patternFigure);
    if (question.dataFigure) add('div', '').innerHTML = dataPicture(question.dataFigure);
    if (question.counterFrame) {
      const { size, filled } = question.counterFrame;
      add('div', '').innerHTML = sumFrame(size, filled, 0, '🟠');
    }
    if (question.timePicture) add('div', '').innerHTML = timeOnClock(question.timePicture.hour, question.timePicture.minute);
    if (question.shapeFigure) add('div', '').innerHTML = shapeLessonPicture(question.shapeFigure);
    if (question.measurePicture) add('div', '').innerHTML = measurementPicture(question.measurePicture);
    if (question.moneyCards) add('div', '').innerHTML = shownMoney(question.moneyCards);
    if (question.fractionStrips) add('div', '').innerHTML = shownFractions(question.fractionStrips);
    if (question.rows) {
      const [rows, size] = question.rows;
      const tray = add('div', '');
      tray.className = 'group-workshop';
      tray.innerHTML = equalArray(Array(rows).fill(size), '🥐', 'Tray of rolls');
    }
    hearQuestion(question.prompt);
    const submit = value => {
      const correct = question.moneyBuild ? matchesMoneyBuild(value, question.moneyBuild) : matchesReviewAnswer(value, question.answer);
      if (question === item && item.followUp) {
        attempt.firstCorrect = correct;
        return showQuestion();
      }
      const allCorrect = correct && attempt.firstCorrect !== false;
      return score(allCorrect, allCorrect ? 'You found the answer.' : `Answer: ${item.answer}${item.followUp ? '. Check: ' + item.followUp.answer : ''}. ${question.hint}`);
    };
    if (question.options) {
      const choices = add('div', '');
      choices.className = 'choices';
      question.options.forEach(option => {
        const choice = button(option, () => submit(option), choices);
        if (question.moneyOptions) {
          choice.className = 'coin-button';
          choice.setAttribute('aria-label', option);
          choice.innerHTML = playMoney(option, question.moneyOptions, { reverse: question.reverse });
        }
      });
    } else {
      const form = add('form', '');
      form.className = 'number-entry';
      const label = add('label', 'Your answer', form);
      label.htmlFor = 'review-answer';
      const input = add('input', '', form);
      input.id = 'review-answer';
      input.required = true;
      input.autocomplete = 'off';
      input.inputMode = typeof question.answer === 'number' ? 'numeric' : 'text';
      const check = add('button', 'Check my answer', form);
      check.className = 'primary';
      form.addEventListener('submit', event => { event.preventDefault(); if (input.value.trim()) submit(input.value); });
    }
  }

  function pad(label) {
    const canvas = add('canvas', '');
    canvas.className = 'numeral-pad';
    canvas.width = 360;
    canvas.height = 180;
    canvas.setAttribute('aria-label', label);
    return canvas;
  }

  function showTrace(number) {
    const tracingPrompt = `Say and trace ${number}.`;
    add('h3', tracingPrompt);
    if (course.narration) hearQuestion(tracingPrompt);
    const canvas = pad(`Trace ${number}`);
    const status = add('p', 'Start at the green dot.');
    status.setAttribute('role', 'status');
    const written = () => {
      narration.stop();
      canvas.remove();
      status.remove();
      content.replaceChildren();
      add('p', `Question ${attempt.index + 1} of 10`);
      add('h3', 'Write the number you just traced.');
      if (course.narration) hearQuestion('Write the number you just traced.');
      const writing = pad('Write from memory');
      let ink = false;
      let paper = false;
      useWritingPad(writing, () => { ink = true; });
      const message = add('p', '');
      message.setAttribute('role', 'status');
      const paperButton = button('Use paper instead', () => {
        paper = true;
        message.textContent = 'Write the number on paper, then compare it.';
      });
      const check = button('Compare my number', () => {
        if (!ink && !paper) {
          message.textContent = 'Write the number first.';
          return;
        }
        check.disabled = paperButton.disabled = true;
        add('p', `Compare with ${number}. Check each digit and its place.`);
        button('My number matches', () => score(true, 'You wrote the number in the right order.'));
        button('My number is different', () => score(false, `The number was ${number}. Trace it again after the review.`));
      });
    };
    mountDigitTracing(canvas, { numeral: number, digitStrokes: course.visuals.digitStrokes, status, onDone: written });
    button('I traced it on paper', written);
  }

  function clearAttempt() {
    attempt = null;
    window.removeEventListener('beforeunload', guard);
  }

  function requestClose() {
    if (attempt && !window.confirm('Leave this review? Your progress on this attempt will be lost.')) return;
    clearAttempt();
    result = null;
    narration.stop();
    dialog.close();
  }

  launcher.hidden = false;
  launcher.addEventListener('click', () => { showList(); dialog.showModal(); });
  leave.addEventListener('click', requestClose);
  dialog.addEventListener('cancel', event => { event.preventDefault(); requestClose(); });
  progress.subscribe(() => {
    const currentReview = attempt ?? result;
    if (currentReview && currentReview.owner !== owner()) {
      clearAttempt();
      result = null;
      narration.stop();
    }
    if (dialog.open && !attempt && !result) showList();
  });
}
