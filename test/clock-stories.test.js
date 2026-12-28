import test from 'node:test';
import assert from 'node:assert/strict';
import {workshop,zoo} from '../src/curriculum/grade-1-maths/clock-stories.js';
import {checkStroke,createClockWorkshop} from '../src/features/lesson/activities/clock-workshop.js';

function play(t){
  const state={roundDone:false,errors:0};
  const game=createClockWorkshop({task:()=>t,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  return {game,state};
}
test('Small drawing slips work, but the wrong hour, length or exact hour at half past do not',()=>{
  assert.equal(checkStroke('long',12,9,-65),'');
  assert.equal(checkStroke('short',4.5,26,31),'');
  assert.ok(checkStroke('long',12,0,-34));
  assert.ok(checkStroke('short',3,80,0));
  assert.ok(checkStroke('short',4.5,35,20));
  assert.ok(checkStroke('long',6,0,-80));
  assert.ok(checkStroke('short',8,0,0));
});
test('A correctly placed hand stays locked through a mistake and a repair',()=>{
  const {game,state}=play(workshop.check[2]);
  assert.match(game.board(),/select-long[^>]*disabled/);
  game.answer(6);
  assert.equal(state.errors,1);
  assert.match(game.board(),/select-long[^>]*disabled/);
  game.answer(5.5);
  assert.ok(state.roundDone);
});
test('Children can set the short hand first',()=>{
  const {game,state}=play(workshop.check[0]);
  game.handle({dataset:{action:'select-hand',hand:'short'}});
  game.answer(2);
  assert.match(game.board(),/select-short[^>]*disabled/);
  game.answer(12);
  assert.ok(state.roundDone);
});
test('Zoo stops keep credit and noon comes before 2 in the afternoon',()=>{
  const {game,state}=play(zoo.check[2]);
  game.drop({answer:'2'},'stop');
  game.answer(1);
  assert.equal(state.errors,1);
  assert.doesNotMatch(game.board(),/id="answer-2"/);
  game.answer(0);
  game.answer(1);
  assert.ok(state.roundDone);
  const home=play(zoo.guided.at(-1));
  assert.match(home.game.board(),/2 o’clock in the afternoon/);
  home.game.answer(1);
  home.game.answer(0);
  assert.ok(home.state.roundDone);
});
test('Counting jumps alone cannot pass the time question',()=>{
  const {game,state}=play(zoo.check[3]);
  game.answer(0);
  game.answer(0);
  game.answer(3);
  assert.equal(state.roundDone,false);
  game.answer(2);
  assert.ok(state.roundDone);
});
test('Every independent round has a new example of the same skill',()=>{
  for(const l of [workshop,zoo]){
    assert.equal(l.retry.length,l.check.length);
    l.check.forEach((t,i)=>{
      assert.equal(t.kind,l.retry[i].kind);
      assert.notDeepEqual(t,l.retry[i]);
    });
  }
});
