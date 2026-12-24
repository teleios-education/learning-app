import test from 'node:test';
import assert from 'node:assert/strict';
import { teenBus, teenTrail } from '../src/curriculum/grade-1-maths/teen-journey.js';
import { createTeenJourney } from '../src/features/lesson/activities/teen-journey.js';

function play(lesson, task) {
  const state = {stage:'check', roundDone:false};
  const game = createTeenJourney({
    state, lesson:()=>lesson, task:()=>task, report(){}, error(){}, choices:()=> '',
    finishRound(){state.roundDone=true;},
  });
  game.reset();
  return {...game, state, act:action=>game.handle({dataset:{action}})};
}

test('Building fifteen requires five extra children and a correct hidden count', () => {
  const g = play(teenBus,teenBus.check[2]);
  g.act('check-bus');
  assert.equal(g.state.roundDone,false);
  for (let i=0;i<5;i++) g.act('board-passenger');
  g.act('check-bus');
  assert.equal(g.board().match(/aboard/g).length,10);
  g.answer(4);
  assert.equal(g.state.roundDone,false);
  g.answer(5);
  assert.equal(g.state.roundDone,true);
  assert.equal(g.board().match(/aboard/g).length,15);
});

test('Twenty requires the last passenger, two full groups and zero extras', () => {
  const g = play(teenTrail,teenTrail.check.at(-1));
  g.answer(19);
  assert.equal(g.board().match(/aboard/g).length,19);
  g.drop({action:'board-passenger'},'seat-9');
  assert.equal(g.board().match(/aboard/g).length,20);
  g.answer(1);
  assert.equal(g.prompt(),teenTrail.speech.groups);
  g.answer(2);
  g.answer(1);
  assert.equal(g.state.roundDone,false);
  g.answer(0);
  assert.equal(g.state.roundDone,true);
});

test('Every independent task has a different retry for the same skill', () => {
  for (const lesson of [teenBus,teenTrail]) {
    lesson.check.forEach((task,i) => {
      const retry = lesson.retry[i];
      assert.equal(task.mode,retry.mode);
      assert.equal(task.after,retry.after);
      assert.notDeepEqual(task,retry);
    });
  }
});
