import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseVariants, matchesReviewAnswer } from '../src/features/quiz/attempt.js';
import { gradeTwoReviews } from '../src/curriculum/grade-2-maths/reviews.js';

test('each new ten-question attempt changes every slot from the last attempt', () => {
  for (const quiz of gradeTwoReviews) {
    const first = chooseVariants(quiz.slots, [], () => 0);
    const second = chooseVariants(quiz.slots, first, () => 0);
    assert.equal(first.length, 10);
    assert.ok(second.every((variant, i) => variant !== first[i] && quiz.slots[i][variant]));
  }
});

test('review answers accept natural word and list spacing', () => {
  assert.ok(matchesReviewAnswer('160 116 106', '160,116,106'));
  assert.ok(matchesReviewAnswer('One hundred two', 'one hundred and two'));
  assert.ok(matchesReviewAnswer('sixty two', 'sixty-two'));
  assert.equal(matchesReviewAnswer('160 106 116', '160,116,106'), false);
});
