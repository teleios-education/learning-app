import { makeQuizQuestions } from './questions.js';
import { advanceQuizAttempt, answerQuizQuestion, createQuizAttempt } from './attempt.js';

export function mountQuizPlayer({ courseId, definitions, progress, narration, canTakeQuiz }) {
  const quizDialog = document.querySelector('#quiz');
  const quizContent = document.querySelector('#quiz-content');
  const leaveQuizDialog = document.querySelector('#leave-quiz');
  const quizById = new Map(definitions.map(quiz => [quiz.id, quiz]));
  const quizAfter = new Map(definitions.map(quiz => [quiz.units.at(-1), quiz]));
  let quizRun = null;
  const questionCount = id => quizById.get(id).skills.length;

  function quizBestLabel(id) {
    const best = progress.bestQuizScore(id);
    return best === null ? '' : `Best score: ${best}/${questionCount(id)}`;
  }

  function quizOption(quiz) {
    const label = `<span class="unit-id" aria-hidden="true">⭐</span><span><strong>${quiz.title}</strong>
      <small>${quiz.units.join(' + ')} · ${canTakeQuiz(quiz) ? `${questionCount(quiz.id)} questions` : 'Finish both units to play'}</small>
      <small data-quiz-best="${quiz.id}">${quizBestLabel(quiz.id)}</small></span>`;
    return `<li class="quiz-unit-option">${canTakeQuiz(quiz)
      ? `<button class="unit-option" data-quiz="${quiz.id}">${label}</button>`
      : `<div class="unit-option unavailable">${label}</div>`}</li>`;
  }

  function warnBeforeUnload(event) {
    event.preventDefault();
    event.returnValue = true;
  }

  function startQuiz(id, onReturn) {
    const quiz = quizById.get(id);
    if (!quiz || !canTakeQuiz(quiz)) return;
    narration.stop();
    quizRun = { quiz, onReturn, ...createQuizAttempt(makeQuizQuestions(quiz, courseId)) };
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
      : narration.available ? '<button class="quiet" data-quiz-action="hear">Hear it</button>' : ''}`;
    document.querySelector(answered ? '#quiz-feedback' : '#quiz-step').focus();
  }

  function closeQuiz(returnToActivity = true) {
    const { onReturn } = quizRun;
    window.removeEventListener('beforeunload', warnBeforeUnload);
    narration.stop();
    if (leaveQuizDialog.open) leaveQuizDialog.close();
    quizRun = null;
    quizDialog.close();
    if (returnToActivity) onReturn?.();
  }

  function requestQuizExit() {
    if (quizRun.finished) return closeQuiz();
    narration.stop();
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
      quizRun = answerQuizQuestion(quizRun, Number(quizAnswer));
      if (quizRun.finished) {
        window.removeEventListener('beforeunload', warnBeforeUnload);
        progress.recordQuizScore(quizRun.quiz.id, quizRun.score);
      }
      return renderQuiz();
    }
    if (quizAction === 'exit') return requestQuizExit();
    if (quizAction === 'hear') {
      const task = quizRun.questions[quizRun.index];
      return narration.speak(`${task.prompt} Your choices are ${task.choices.join(', ')}.`);
    }
    if (quizAction === 'next' && quizRun.selected !== null) {
      quizRun = advanceQuizAttempt(quizRun);
      return renderQuiz();
    }
    if (quizAction === 'retry') startQuiz(quizRun.quiz.id, quizRun.onReturn);
  });

  function updateBestLabels() {
    document.querySelectorAll('[data-quiz-best]').forEach(label => {
      label.textContent = quizBestLabel(label.dataset.quizBest);
    });
  }

  return { start: startQuiz, option: quizOption, afterUnit: id => quizAfter.get(id), canTake: canTakeQuiz, updateBestLabels };
}
