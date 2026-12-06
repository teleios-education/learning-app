export function createQuizAttempt(questions) {
  return { questions, index: 0, selected: null, score: 0, finished: false };
}

export function answerQuizQuestion(attempt, selected) {
  const question = attempt.questions[attempt.index];
  if (!question || attempt.selected !== null || !Number.isInteger(selected)
    || selected < 0 || selected >= question.choices.length) return attempt;

  const correct = question.choices[selected] === question.answer;
  return {
    ...attempt,
    selected,
    score: attempt.score + Number(correct),
    finished: attempt.index + 1 === attempt.questions.length,
  };
}

export function advanceQuizAttempt(attempt) {
  return attempt.selected === null ? attempt : { ...attempt, index: attempt.index + 1, selected: null };
}
