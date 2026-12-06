import assert from 'node:assert/strict';
import test from 'node:test';
import { makeQuizQuestions } from '../src/features/quiz/questions.js';
import { unitQuizzes } from '../src/curriculum/grade-1-maths/quizzes.js';

const signature = ({ prompt, art }) => JSON.stringify([prompt, art]);

for (const quiz of unitQuizzes) {
  test(`${quiz.id} has ten skills with valid, distinct question variants`, () => {
    assert.equal(quiz.skills.length, 10);
    const seen = new Set();

    for (const pool of quiz.skills) {
      assert.ok(pool.length >= 2, 'Each skill needs a different question for a retry');

      for (const task of pool) {
        const key = signature(task);
        assert.ok(!seen.has(key), `Duplicate question: ${task.prompt}`);
        seen.add(key);
        assert.ok(task.prompt.trim());
        assert.ok(task.explanation.trim());
        assert.ok(task.choices.length >= 2, task.prompt);
        assert.equal(new Set(task.choices).size, task.choices.length, task.prompt);
        assert.equal(task.choices.filter(choice => choice === task.answer).length, 1, task.prompt);
      }
    }
  });

  test(`${quiz.id} draws one question per skill and changes them all on a retry`, () => {
    const first = makeQuizQuestions(quiz);
    const next = makeQuizQuestions(quiz);
    const previous = new Set(first.map(signature));

    assert.equal(first.length, 10);
    assert.equal(next.length, 10);
    for (const task of next) {
      assert.ok(!previous.has(signature(task)), `Repeated question: ${task.prompt}`);
    }

    for (const attempt of [first, next]) {
      for (const pool of quiz.skills) {
        const variants = new Map(pool.map(task => [signature(task), task]));
        const drawn = attempt.filter(task => variants.has(signature(task)));
        assert.equal(drawn.length, 1, 'Expected one question from this skill');
        const original = variants.get(signature(drawn[0]));
        assert.equal(drawn[0].answer, original.answer);
        assert.deepEqual(new Set(drawn[0].choices), new Set(original.choices));
        assert.notStrictEqual(drawn[0].choices, original.choices);
      }
    }
  });
}

test('a new quiz session avoids the variants recorded in browser storage', t => {
  const id = 'test-persisted-variants';
  const key = `number-explorers:quiz-variants:${id}`;
  const variant = (prompt, answer) => ({ prompt, answer, choices: [answer, 3], art: [] });
  const quiz = { id, skills: [[variant('First variant', 1), variant('Second variant', 2)]] };
  const saved = new Map([[key, '[0]']]);
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: name => saved.get(name) ?? null,
      setItem: (name, value) => saved.set(name, value),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });

  assert.equal(makeQuizQuestions(quiz)[0].prompt, 'Second variant');
  assert.equal(saved.get(key), '[1]');
  assert.equal(makeQuizQuestions(quiz)[0].prompt, 'First variant');
  assert.equal(saved.get(key), '[0]');
});
