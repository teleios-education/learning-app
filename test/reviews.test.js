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

import { firstReview } from '../src/curriculum/grade-1-maths/first-review.js';
import { storedScore, displayedScore, practiceQuestions } from '../src/features/quiz/review-rounds.js';

test('scores retain old bests and distinguish every mark through 25 questions', () => {
  assert.equal(displayedScore(9,20),18);
  assert.equal(storedScore(19,20),9.5);
  for (let total=1; total<=25; total++) {
    for (let i=0; i<=total; i++) assert.equal(displayedScore(storedScore(i,total),total),i);
  }
});

test('practice changes the missed example and never exceeds 25 questions in all', () => {
  const {slots,rounds} = firstReview;
  assert.equal(slots.length,rounds.length * 5);
  for (const [index,slot] of slots.entries()) {
    for (const item of slot) {
      const [next] = practiceQuestions(firstReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
    }
  }
  const missed = slots.map(([item],index) => ({item,index}));
  assert.equal(slots.length + practiceQuestions(firstReview,missed).length,25);
});

import { secondReview } from '../src/curriculum/grade-1-maths/second-review.js';

test('Units 3 and 4 provide a different example for every missed skill', () => {
  assert.equal(secondReview.rounds.length,4);
  assert.equal(secondReview.slots.length,20);
  const missed = secondReview.slots.map((slot,index) => ({ index, item:slot[0] }));
  assert.equal(practiceQuestions(secondReview,missed).length,5);
  for (const [index,slot] of secondReview.slots.entries()) {
    for (const item of slot) {
      const [next] = practiceQuestions(secondReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
      if (item.letters) assert.deepEqual([...item.letters].sort(),[...item.answer].sort());
      if (item.scene?.bundles) assert.equal(item.answer,10*item.scene.bundles+item.scene.sticks);
      if (item.scene?.path && typeof item.answer === 'number') {
        const path = item.scene.path.map(n => n === '?' ? item.answer : n);
        assert.ok(path.slice(1).every((n,i) => n-path[i] === path[1]-path[0]));
      }
    }
  }
});

import { thirdReview } from '../src/curriculum/grade-1-maths/third-review.js';

test('Units 5 and 6 keep retries on the missed skill and stay within 25 questions', () => {
  assert.equal(thirdReview.slots.length,20);
  assert.equal(thirdReview.rounds.length,4);
  const missed = thirdReview.slots.map(([item],index) => ({ index, item }));
  assert.equal(practiceQuestions(thirdReview,missed).length,5);
  for (const [index,slot] of thirdReview.slots.entries()) {
    for (const item of slot) {
      const [next] = practiceQuestions(thirdReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
      if (item.transfer) {
        assert.equal(item.transfer.a + item.answer,10);
        assert.ok(item.transfer.b > item.answer);
      }
      if (item.cards) {
        const pair = item.answer.split(' and ').map(Number);
        assert.equal(pair.length,2);
        assert.ok(pair.every(n => item.cards.includes(n)));
        assert.equal(pair[0]+pair[1],10);
      }
      if (item.scene?.path) {
        const path = item.scene.path;
        assert.equal(path.at(-1),'?');
        assert.equal(path.at(-2)+path[1]-path[0],item.answer);
      }
      if (item.scene?.equation) {
        const [left,right] = item.scene.equation.replace('□', item.answer).split(' = ');
        const value = expr => expr.replace(' − ',' + -').split(' + ').map(Number).reduce((a,b)=>a+b);
        assert.equal(value(left),value(right));
      }
    }
  }
});

import { fourthReview } from '../src/curriculum/grade-1-maths/fourth-review.js';

test('Units 7 and 8 change examples on a retry and check equal parts and shares', () => {
  assert.equal(fourthReview.slots.length,20);
  assert.equal(fourthReview.rounds.length,4);
  const missed = fourthReview.slots.map(([item],index) => ({ index, item }));
  assert.equal(practiceQuestions(fourthReview,missed).length,5);
  for (const [index,slot] of fourthReview.slots.entries()) {
    for (const item of slot) {
      const [next] = practiceQuestions(fourthReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
      if (item.picnicShare) {
        const {total,children} = item.picnicShare;
        assert.equal(total%children,0);
        assert.equal(item.answer,`${total/children} on each plate`);
      }
      if (item.scene?.cuts) {
        const correct = item.scene.cuts.map((sizes,i)=>sizes.every(n=>n===sizes[0])?'ABC'[i]:null).filter(Boolean);
        assert.deepEqual(correct,[item.answer]);
        for (const sizes of item.scene.cuts) assert.equal(sizes.length,index===10?2:4);
      }
      if (item.moneyCards) {
        const sum = item.moneyCards.reduce((s,c)=>s+Number(c.value.replace(/\D/g,'')),0);
        assert.equal(item.answer,item.moneyCards[0].code==='gb'?sum+'p':'₦'+sum);
      }
    }
  }
});

import { fifthReview } from '../src/curriculum/grade-1-maths/fifth-review.js';

test('Units 9 and 10 vary every skill and keep extra practice within 25 questions', () => {
  const {slots,rounds} = fifthReview;
  assert.equal(slots.length,20);
  assert.equal(rounds.length,4);
  const missed = slots.map(([item],index) => ({ index, item }));
  assert.equal(practiceQuestions(fifthReview,missed).length,5);
  for (const [index,slot] of slots.entries()) {
    for (const item of slot) {
      const [next] = practiceQuestions(fifthReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
      if (item.fill) {
        const parts = item.prompt.includes('quarter') ? 4 : 2;
        assert.equal(item.fill,parts*item.answer);
        assert.equal(item.scene.jug.reading,item.answer);
      }
      if (item.scene?.june) assert.equal(item.answer,item.scene.june+7);
      if (item.setClock) {
        const {hour,half} = item.scene.dial;
        assert.equal(item.answer,half ? `Half past ${hour}` : `${hour} o’clock`);
      }
      if (item.scene?.strips?.length === 2) {
        const [a,b] = item.scene.strips;
        assert.equal(item.answer,a<b?'Red':b<a?'Blue':'Same length');
      }
    }
  }
});

import { sixthReview } from '../src/curriculum/grade-1-maths/sixth-review.js';
import { basketMatches } from '../src/features/quiz/review-money.js';

test('Units 11 and 12 vary the missed money skill and cap each session at 25', () => {
  const {slots,rounds} = sixthReview;
  assert.equal(slots.length,20);
  assert.equal(rounds.length,4);
  const missed = slots.map(([item],index) => ({ index, item }));
  assert.equal(practiceQuestions(sixthReview,missed).length,5);
  for (const [index,slot] of slots.entries()) {
    for (const item of slot) {
      const [next] = practiceQuestions(sixthReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
    }
  }
});

test('each play till accepts all exact totals and rejects short or excess payments', () => {
  for (const {payment} of sixthReview.slots.flat().filter(q=>q.payment)) {
    const [a,b,c] = payment.values;
    for (let i=0;i<=payment.target/a+1;i++) {
      for (let j=0;j<=payment.target/b+1;j++) {
        for(let l=0;l<=payment.target/c+1;l++) {
          const pieces = [...Array(i).fill(a),...Array(j).fill(b),...Array(l).fill(c)];
          assert.equal(matchesMoneyBuild(pieces.join('+'),payment), i*a+j*b+l*c===payment.target);
        }
      }
    }
  }
});

test('the market accepts both fruit pairs in either order and rejects repeats', () => {
  for(const {basket:{price,items}} of sixthReview.slots[14]) {
    for (const pair of [[0,1],[1,0],[2,3],[3,2]]) assert.ok(basketMatches(items,pair,price));
    for (const pair of [[1],[0,2],[0,0],[0,1,2]]) assert.ok(!basketMatches(items,pair,price));
  }
});

import { seventhReview } from '../src/curriculum/grade-1-maths/seventh-review.js';
import { inspectRoute, stepsIn } from '../src/features/lesson/activities/treasure-map.js';

test('Units 13 and 14 vary every geometry skill and cap extra practice at five', () => {
  const {slots,rounds} = seventhReview;
  assert.equal(slots.length,20);
  assert.equal(rounds.length,4);
  const missed = slots.map(([item],index) => ({ index, item }));
  assert.equal(practiceQuestions(seventhReview,missed).length,5);
  for (const [index,slot] of slots.entries()) {
    for (const item of slot) {
      const [next] = practiceQuestions(seventhReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
      if (item.triangle!==undefined) {
        assert.equal(item.answer,[...'ABC'].filter((_,i)=>i!==item.triangle).join(' and '));
      }
      if (item.hunt) {
        assert.equal(stepsIn(item.hunt.short),item.hunt.limit);
        assert.ok(inspectRoute(item.hunt,item.hunt.short).success);
        assert.ok(!inspectRoute(item.hunt,item.hunt.short.slice(0,-1)).success);
        assert.ok(inspectRoute(item.hunt,'LR'+item.hunt.short).success);
      }
    }
  }
});

import { eighthReview } from '../src/curriculum/grade-1-maths/eighth-review.js';

test('Units 15 and 16 keep each retry on the same skill with a new example', () => {
  const {slots,rounds} = eighthReview;
  assert.equal(slots.length,5*rounds.length);
  const missed = slots.map(([item],index)=>({index,item}));
  assert.equal(practiceQuestions(eighthReview,missed).length,5);
  for (const [index,slot] of slots.entries()) {
    assert.ok(slot.length>=3);
    for (const item of slot) {
      const [next] = practiceQuestions(eighthReview,[{index,item}]);
      assert.ok(slot.includes(next));
      assert.notDeepEqual(next,item);
      if (item.editGraph) {
        assert.notDeepEqual(item.editGraph,item.recordFigure.counts);
        assert.deepEqual(item.recordFigure.original,item.recordFigure.counts);
      }
      if (index===6) assert.equal(item.recordFigure.counts[item.recordFigure.items.indexOf(item.answer)],0);
      if (index===7) assert.equal(item.answer,item.recordFigure.counts.reduce((a,b)=>a+b));
      if (index===8) assert.equal(item.answer,item.recordFigure.counts[0]-item.recordFigure.counts[1]);
      if (index===9) assert.equal(item.answer,item.recordFigure.counts[2]+1);
    }
  }
});
