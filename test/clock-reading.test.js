import test from 'node:test';
import assert from 'node:assert/strict';
import { meetClock,halfPast } from '../src/curriculum/grade-1-maths/clock-reading.js';
import { createClockReading } from '../src/features/lesson/activities/clock-reading.js';

function play(t){
  const state={roundDone:false,errors:0};
  const game=createClockReading({task:()=>t,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  return {game,state};
}
test('Both lessons show every example and offer new checks for missed skills',()=>{
  for(const lesson of [meetClock,halfPast]){
    const {game}=play(lesson.check[0]);
    for(const s of lesson.teaching)assert.match(game.teachingArt(s.scene),/pip-face/);
    lesson.check.forEach((t,index)=>{
      const retry=lesson.retry[index];
      assert.notDeepEqual(t,retry);
      assert.equal(retry.target,t.target);
      assert.equal(retry.kind===t.kind||(t.hour===12&&retry.kind==='match'&&retry.options[retry.right].hour===12),true);
    });
  }
});
test('Numbers fit only their own spaces, even when placed out of order',()=>{
  const {game,state}=play(meetClock.check[0]);
  game.drop({answer:7},'gap-2');
  assert.equal(state.errors,1);
  game.drop({answer:7},'gap-7');
  assert.doesNotMatch(game.board(),/gap-7/);
  game.answer(2);
  assert.equal(state.roundDone,false);
  game.answer(11);
  assert.ok(state.roundDone);
});
test('Clockwise tracing continues past 12 and protects the correct steps',()=>{
  const {game,state}=play(meetClock.check[1]);
  game.answer(11);
  game.answer(10);
  assert.equal(state.errors,1);
  game.drop({hop:'yes'},'trace-12');
  game.answer(1);
  assert.ok(state.roundDone);
});
test('Repairing a reversed clock changes both hands',()=>{
  const {game,state}=play(meetClock.guided.find(t=>t.kind==='repair'));
  assert.match(game.board(),/Long hand at 4, short hand at 12/);
  game.answer(1);
  assert.equal(state.roundDone,false);
  game.answer(2);
  assert.match(game.board(),/Long hand at 12, short hand at 4/);
});
test('An incorrect prediction still shows the coupled half turn without a penalty',()=>{
  const {game,state}=play(halfPast.guided.find(t=>t.kind==='move'&&t.hour===12));
  game.answer(12);
  game.answer(1);
  assert.equal(state.errors,0);
  assert.ok(state.roundDone);
  assert.match(game.board(),/--sweep:180deg/);
  assert.match(game.board(),/--sweep:15deg/);
});
test('At half past twelve the short hand is between 12 and 1 and the hour is 12',()=>{
  const {game,state}=play(halfPast.check.at(-1));
  assert.match(game.board(),/between 12 and 1/);
  game.answer(1);
  assert.equal(state.errors,1);
  game.answer(12);
  assert.ok(state.roundDone);
});
