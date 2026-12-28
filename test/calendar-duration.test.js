import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarTrail,durationLab } from '../src/curriculum/grade-1-maths/calendar-duration.js';
import { createCalendarTrail,weekday,nextPage } from '../src/features/lesson/activities/time-lab.js';
import { createDurationLab,correctDuration } from '../src/features/lesson/activities/duration-lab.js';

function play(lesson,task,stage='check'){
  const state={stage,task,roundDone:false,errors:0};
  const game=(lesson===calendarTrail?createCalendarTrail:createDurationLab)({
    state,task:()=>state.task,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;},
  });
  game.reset();
  return {state,game};
}

test('Real calendar dates preserve weekday across seven days and roll over in December',()=>{
  assert.equal(weekday(2026,4,8),4);
  assert.equal(weekday(2027,5,8),1);
  assert.equal(weekday(2027,5,15),1);
  assert.deepEqual(nextPage({month:3,year:2026}),{month:4,year:2026});
  assert.deepEqual(nextPage({month:11,year:2026}),{month:0,year:2027});
  const {game}=play(calendarTrail,{kind:'date',month:1,year:2028,number:8});
  assert.match(game.board(),/29 February 2028/);
  assert.doesNotMatch(game.board(),/30 February/);
});
test('Month order wraps after December and preserves a correct first card',()=>{
  const {game,state}=play(calendarTrail,calendarTrail.check[1]);
  game.drop({answer:10},'month');
  game.answer(0);
  assert.equal(state.errors,1);
  assert.doesNotMatch(game.board(),/id="answer-10"/);
  game.answer(11);
  game.answer(0);
  assert.ok(state.roundDone);
});
test('An incorrect week jump retries just that step on a new month',()=>{
  const {game,state}=play(calendarTrail,calendarTrail.check[0]);
  game.answer(8);
  assert.doesNotMatch(game.board(),/date-head/);
  game.answer(1);
  game.answer(9);
  assert.equal(state.errors,1);
  game.answer(15);
  assert.ok(state.roundDone);
  Object.assign(state,{alternate:true,roundDone:false,task:calendarTrail.retry[0]});
  game.reset();
  assert.match(game.prompt(),/week later/);
  game.answer(17);
  assert.ok(state.roundDone);
});
test('A page turn needs the correct year and the first date',()=>{
  const {game,state}=play(calendarTrail,calendarTrail.check[3]);
  game.answer(1);
  game.answer(0);
  assert.match(game.board(),/January 2027/);
  game.answer(2);
  assert.equal(state.errors,2);
  game.answer(1);
  assert.ok(state.roundDone);
});
test('Time comparisons separate start, speed, intervals and units',()=>{
  assert.deepEqual(durationLab.check.map(correctDuration),[0,1,2,7,4,1,1,1,2,0,1]);
  assert.deepEqual(durationLab.retry.map(correctDuration),[0,1,2,6,3,0,0,1,2,1,0]);
  const {game,state}=play(durationLab,durationLab.guided[5],'guided');
  assert.match(game.board(),/id="answer-0"/);
  assert.match(game.board(),/id="answer-1"/);
  game.answer(0);
  assert.equal(state.errors,0);
  assert.equal(state.roundDone,false);
  game.answer(1);
  assert.equal(state.errors,1);
  game.answer(0);
  assert.ok(state.roundDone);
});
test('All independent skills have different retries and teaching visuals',()=>{
  for(const lesson of [calendarTrail,durationLab]){
    const {game}=play(lesson,lesson.check[0]);
    for(const step of lesson.teaching)assert.ok(game.teachingArt(step.scene).includes('time-lab'));
    lesson.check.forEach((t,i)=>{
      assert.notDeepEqual(t,lesson.retry[i]);
      for(const field of ['kind','unit','question'])assert.equal(t[field],lesson.retry[i][field]);
    });
  }
});
