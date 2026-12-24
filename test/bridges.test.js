import test from 'node:test';
import assert from 'node:assert/strict';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';
import { patterns,hundred } from '../src/curriculum/grade-1-maths/number-paths.js';
import { createPatternPath } from '../src/features/lesson/activities/pattern-path.js';
import { createShelfBridge } from '../src/features/lesson/activities/shelf-bridge.js';

function setup(factory,t) {
  const state={stage:'check',roundDone:false,errors:0};
  const narration={available:true,speak:text=>{state.spoken=text;}};
  const game=factory({task:()=>t,state,narration,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  return {game,state};
}

test('M04 activities 9 and 10 keep their IDs and give fresh retries for the missed skill',()=>{
  assert.deepEqual(m04.slice(8,10).map(l=>l.id),['M04-L017','M04-L044']);
  for(const lesson of [patterns,hundred]) lesson.check.forEach((t,i)=>{
    const retry=lesson.retry[i];
    assert.notDeepEqual(t,retry);
    assert.equal(t.kind,retry.kind);
    assert.equal(t.jump,retry.jump);
    assert.equal(t.build,retry.build);
    if(t.path) assert.equal(Math.sign(t.path[1]-t.path[0]),Math.sign(retry.path[1]-retry.path[0]));
  });
});

test('the child must identify the jump, repair 12 to 18 and create a fresh path with any offered start',()=>{
  for(const start of [1,6,11]) {
    const {game,state}=setup(createPatternPath,patterns.check[1]);
    game.answer(5);
    assert.equal(state.errors,1);
    game.answer(2);
    game.answer(15);
    assert.equal(state.errors,2);
    game.drop({answer:'16'},'gap');
    assert.equal(state.roundDone,false);
    game.answer(start);
    game.answer(start+2);
    game.answer(start+3);
    assert.equal(state.roundDone,false);
    assert.equal(state.errors,3);
    game.answer(start+4);
    assert.equal(state.roundDone,true);
  }
});

test('wrong shapes and numbers do not complete a bridge',()=>{
  const {game,state}=setup(createPatternPath,patterns.check[0]);
  game.handle({dataset:{piece:'triangle'}});
  assert.equal(state.roundDone,false);
  game.drop({piece:'circle'},'gap');
  assert.ok(state.roundDone);
  const crossing=setup(createShelfBridge,hundred.check.at(-2));
  for (const n of [98,99,101]) crossing.game.answer(n);
  assert.equal(crossing.state.errors,1);
  assert.match(crossing.game.board(),/>99</);
  assert.equal(crossing.state.roundDone,false);
  for (const n of [100,101,102]) crossing.game.answer(n);
  assert.ok(crossing.state.roundDone);
});

test('dictation uses the same prompt on both hearing buttons without printing the answer',()=>{
  const tasks=hundred.check.filter(t=>t.kind==='dictation');
  assert.deepEqual(tasks.map(t=>t.number),[36,70,99,100]);
  for(const [i,t] of tasks.entries()) {
    const {game,state}=setup(createShelfBridge,t);
    game.handle({dataset:{action:'hear-number'}});
    assert.equal(state.spoken,game.spokenPrompt());
    assert.equal(state.spoken,'Write the number '+['thirty-six','seventy','ninety-nine','one hundred'][i]+'.');
    assert.ok(!game.board().includes(String(t.number)));
    game.answer(t.number-1);
    assert.equal(state.errors,1);
    game.answer(t.number);
    assert.ok(state.roundDone);
  }
});
