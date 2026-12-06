import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceQuizAttempt, answerQuizQuestion, createQuizAttempt } from '../src/features/quiz/attempt.js';

const questions = [{ choices: [1, 2], answer: 2 }, { choices: ['yes', 'no'], answer: 'yes' }];

test('a quiz attempt cannot be advanced unanswered or score the same answer twice', () => {
  const initial = createQuizAttempt(questions);
  assert.strictEqual(advanceQuizAttempt(initial), initial);
  assert.strictEqual(answerQuizQuestion(initial, -1), initial);

  const first = answerQuizQuestion(initial, 1);
  assert.equal(first.score, 1);
  assert.equal(first.finished, false);
  assert.strictEqual(answerQuizQuestion(first, 1), first);
  assert.equal(initial.score, 0);
});

test('the last answer completes an attempt and the results keep its score', () => {
  const initial = createQuizAttempt(questions);
  const second = advanceQuizAttempt(answerQuizQuestion(initial, 0));
  const finished = answerQuizQuestion(second, 0);
  const results = advanceQuizAttempt(finished);

  assert.equal(finished.score, 1);
  assert.equal(finished.finished, true);
  assert.equal(results.index, questions.length);
  assert.equal(results.score, 1);
  assert.strictEqual(answerQuizQuestion(results, 0), results);
});
