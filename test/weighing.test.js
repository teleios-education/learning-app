import test from 'node:test';
import assert from 'node:assert/strict';
import { parcelBalance, weighingChallenge } from '../src/curriculum/grade-1-maths/weighing.js';
import { createWeighing } from '../src/features/lesson/activities/weighing.js';

function play(task) {
  const state = { stage:'check', roundDone:false, errors:0 };
  const game = createWeighing({
    task:()=>task, state, report(){},
    error(){ state.errors++; },
    finishRound(){ state.roundDone=true; },
  });
  game.reset();
  return {game,state};
}

test('Both weight lessons give a fresh example for each missed skill',()=>{
  for (const lesson of [parcelBalance,weighingChallenge]) {
    lesson.check.forEach((question,i)=>{
      assert.equal(lesson.retry[i].kind,question.kind);
      assert.notDeepEqual(lesson.retry[i],question);
    });
  }
});

test('Reject mixed blocks and explain why lighter blocks take more to balance',()=>{
  for (const [,match,units] of [parcelBalance.check,parcelBalance.retry]) {
    for (const task of [match,units]) {
      const {game,state}=play(task);
      const correct=task===match?match.sets.findIndex(set=>set!=='mixed'):units.reason;
      game.answer(1-correct);
      assert.equal(state.errors,1);
      assert.equal(state.roundDone,false);
      game.answer(correct);
      assert.ok(state.roundDone);
    }
  }
});

test('Unscored prediction, saved labels, and lightest-first packing',()=>{
  for (const tasks of [weighingChallenge.guided,weighingChallenge.check,weighingChallenge.retry]) {
    const [read,pack,light,heavy,why]=tasks;
    const sizes=read.objects.map(item=>item[2]);
    const first=sizes.indexOf(Math.min(...sizes));
    const last=sizes.indexOf(Math.max(...sizes));
    const {game,state}=play(read);
    game.answer(first);
    assert.equal(state.errors,0);
    game.drop({answer:sizes[0]},'label-0');
    game.answer(sizes[1]-1);
    assert.equal(state.errors,1);
    assert.ok(game.board().includes('<b>'+sizes[0]+' blocks</b>'));
    game.answer(sizes[1]);
    game.answer(sizes[2]);
    assert.ok(state.roundDone);
    const bag=play(pack);
    bag.game.drop({answer:first},'bag');
    bag.game.answer(last);
    assert.equal(bag.state.errors,1);
    assert.ok(!bag.game.board().includes('id="answer-'+first+'"'));
    bag.game.answer(3-first-last);
    bag.game.answer(last);
    assert.ok(bag.state.roundDone);
    for (const [task,correct,wrong] of [[light,first,last],[heavy,last,first],[why,why.reason,1-why.reason]]) {
      const round=play(task);
      round.game.answer(wrong);
      assert.equal(round.state.errors,1);
      assert.equal(round.state.roundDone,false);
      round.game.answer(correct);
      assert.ok(round.state.roundDone);
    }
  }
});
