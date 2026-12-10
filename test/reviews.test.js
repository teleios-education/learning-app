import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseVariants, matchesMoneyBuild, matchesReviewAnswer } from '../src/features/quiz/attempt.js';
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

test('money reviews accept equivalent bundles and require a genuinely different second set', () => {
  const exchange = { code:'ng', values: [20,10,5], target: 50, ways: 1 };
  assert.ok(matchesMoneyBuild('₦20 + 20 + ₦ 10', exchange));
  assert.ok(matchesMoneyBuild('10+10+10+10+10', exchange));
  assert.equal(matchesMoneyBuild('20+20+5', exchange), false);
  assert.equal(matchesMoneyBuild('£20+£20+£10', exchange), false);
  assert.equal(matchesMoneyBuild('50', exchange), false);
  const twoWays = { code:'pence', values: [20,10,5], target: 35, ways: 2 };
  assert.ok(matchesMoneyBuild('20p+10p+5p, 5p+10p+10p+10p', twoWays));
  assert.equal(matchesMoneyBuild('20+10+5, 5+10+20', twoWays), false);
});
