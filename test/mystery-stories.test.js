import test from 'node:test';
import assert from 'node:assert/strict';
import { mystery,detectives } from '../src/curriculum/grade-1-maths/mystery-stories.js';
import { gradeOneRetryOrder } from '../src/curriculum/grade-1-maths/retry-order.js';
import { createMystery } from '../src/features/lesson/activities/mystery-box.js';
import { createDetectives } from '../src/features/lesson/activities/detectives.js';

function setup(factory,t) {
  const state={roundDone:false},errors=[];
  const game=factory({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('predict before uncovering and join both parts before earning credit',()=>{
  const g=setup(createMystery,mystery.check[0]);
  g.answer(3);
  assert.match(g.errors[0],/Count up to 11/);
  assert.match(g.board(),/cover-cup/);
  g.drop({answer:'4'},'box');
  assert.match(g.board(),/7 \+ 4 = □/);
  g.answer(10);
  assert.match(g.prompt(),/Join/);
  assert.equal(g.state.roundDone,false);
  g.answer(11);
  assert.equal(g.state.roundDone,true);
  g.state.roundDone=false;
  g.reset();
  assert.match(g.board(),/cover-cup/);
});

test('both positions of the missing addend and taking away are checked by joining',()=>{
  for(const t of [...mystery.guided,...mystery.check,...mystery.retry]){
    const g=setup(createMystery,t);
    const hidden=t.whole-t.shown;
    assert.ok(g.board().includes('id="answer-'+hidden+'"'));
    g.answer(hidden);
    assert.ok(g.board().includes('id="answer-'+t.whole+'"'));
    g.answer(t.whole);
    assert.ok(g.state.roundDone);
    assert.deepEqual(g.errors,[]);
  }
});

test('a sign alone cannot solve the story and a wrong answer keeps the correct sign',()=>{
  const g=setup(createDetectives,detectives.check[0]);
  g.tap({sign:'−'});
  g.answer(6);
  assert.match(g.board(),/reason-left/);
  g.tap({reason:'join'});
  g.tap({reason:'left'});
  g.tap({sign:'+'});
  assert.match(g.errors[1],/minus/);
  g.drop({sign:'−'},'clue');
  g.answer(12);
  assert.match(g.board(),/9 − 3 = \?/);
  assert.equal(g.state.roundDone,false);
  g.answer(6);
  assert.ok(g.state.roundDone);
});

test('solve each story and keep the same reasoning on fresh retries',()=>{
  for(const t of [...detectives.guided,...detectives.check,...detectives.retry]){
    const g=setup(createDetectives,t);
    const add=t.kind==='join';
    g.tap({reason:t.kind});
    g.tap({sign:add?'+':'−'});
    const answer=add?t.a+t.b:t.a-t.b;
    assert.ok(g.board().includes('id="answer-'+answer+'"'));
    g.drop({answer},'clue');
    assert.ok(g.state.roundDone);
    assert.deepEqual(g.errors,[]);
  }
  for(const [i,t] of detectives.check.entries()){
    const retry=detectives.retry[gradeOneRetryOrder[detectives.id][i]];
    assert.equal(t.kind,retry.kind);
    assert.notEqual(t.text,retry.text);
  }
});
