import { readBrowserJSON, writeBrowserJSON } from '../../integrations/browser-storage.js';

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const priorQuizSets = new Map();

export function makeQuizQuestions(quiz, courseId = 'grade-1-maths') {
  const scope = courseId === 'grade-1-maths' ? quiz.id : `${courseId}:${quiz.id}`;
  const key = `number-explorers:quiz-variants:${scope}`;
  const previous = priorQuizSets.get(scope) ?? readBrowserJSON(key);
  const picked = quiz.skills.map((pool, i) => {
    const prior = previous?.[i];
    const candidates = pool.map((_, index) => index).filter(index => index !== prior);
    return candidates[Math.floor(Math.random() * candidates.length)];
  });
  priorQuizSets.set(scope, picked);
  writeBrowserJSON(key, picked);
  return shuffle(quiz.skills.map((pool, i) => {
    const task = pool[picked[i]];
    return { ...task, choices: shuffle(task.choices) };
  }));
}
