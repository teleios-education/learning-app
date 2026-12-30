import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,trace} from '../src/features/lesson/activities/movement-art.js';
import {turnMatches} from '../src/features/lesson/activities/toy-delivery.js';
import {delivery,firstTurns} from '../src/curriculum/grade-1-maths/moving.js';

test('a route may pass either side but cannot cross water or wrap around the map',()=>{
  const plan=delivery.check[3];
  assert.deepEqual(trace(plan,[1,2,2,3]),[1,2,5,8,7]);
  assert.deepEqual(trace(plan,[3,2,2,1]),[1,0,3,6,7]);
  assert.deepEqual(trace(plan,[2]),[1]);
  assert.equal(advance(3,3),-1);
  assert.equal(advance(2,1),-1);
  assert.equal(advance(1,0),-1);
  assert.equal(advance(8,2),-1);
});
test('delivery examples stay on the map and finish at the intended place',()=>{
  for(const t of [...delivery.guided,...delivery.check,...delivery.retry]){
    if(t.moves)assert.equal(trace(t,t.moves).at(-1),t.end);
    if(t.steps){
      const path=trace(t,t.steps.map(d=>d===1?t.facing:(t.facing+2)%4));
      assert.equal(path.length,t.steps.length+1);
      assert.equal(path.at(-1),t.start+[-t.width,1,t.width,-1][t.facing]*(t.forward-t.back));
    }
  }
});
test('a whole turn needs four quarters in the requested direction',()=>{
  const whole=firstTurns.check.at(-1);
  assert.ok(turnMatches(whole,[1,1,1,1]));
  for(const wrong of [[],[-1,-1,-1,-1],[1,1],[-1,1,-1,1]])assert.ok(!turnMatches(whole,wrong));
});
test('each missed question has its own new example',()=>{
  for(const l of [delivery,firstTurns])l.check.forEach((t,i)=>{
    const retry=l.retry[i];
    assert.equal(t.kind,retry.kind);
    assert.equal(t.count,retry.count);
    assert.equal(t.change,retry.change);
    assert.notDeepEqual(t,retry);
  });
});

import {createMovementCounting} from '../src/features/lesson/activities/movement-counting.js';

function journey(task){
  const state={alternate:false,roundDone:false};
  const game=createMovementCounting({
    state,report(){},error(message){state.error=message;},
    finishRound(){state.roundDone=true;},
  });
  game.reset(task);
  return {...game,state,retry(next){
    assert.ok(state.roundDone);
    state.alternate=true;
    state.roundDone=false;
    game.reset(next);
  }};
}

test('return moves count towards the total but reduce the distance from the flag',()=>{
  const game=journey(delivery.check[1]);
  game.answer(1);
  for(const key of ['forward','forward','forward','back','back'])game.handle(key);
  assert.match(game.prompt(),/altogether/);
  game.answer(1);
  assert.match(game.state.error,/footprint/);
  game.answer(5);
  assert.match(game.prompt(),/away from the flag/);
  game.answer(1);
  assert.match(game.board(),/5 moves · 1 square/);
  game.retry(delivery.retry[1]);
  assert.match(game.prompt(),/altogether/);
  game.answer(6);
  assert.ok(game.state.roundDone);
});

test('a missed distance gets a fresh street without repeating the drive or total',()=>{
  const game=journey(delivery.check[0]);
  game.answer(5);
  for(const key of ['forward','forward','back'])game.handle(key);
  game.answer(3);
  game.answer(3);
  assert.ok(!game.state.roundDone);
  game.answer(1);
  game.retry(delivery.retry[0]);
  assert.match(game.prompt(),/away from the flag/);
  game.answer(3);
  assert.match(game.board(),/5 moves · 3 squares/);
  assert.ok(game.state.roundDone);
});

test('turns pause for the missing quarters and distinguish walking from turning',()=>{
  const game=journey(firstTurns.check.at(-1));
  game.handle('right');
  game.handle('right');
  assert.match(game.prompt(),/more quarter/);
  game.answer(4);
  game.answer(2);
  game.handle('right');
  game.handle('check');
  assert.match(game.state.error,/still some blue/);
  game.handle('right');
  game.handle('check');
  assert.match(game.prompt(),/walking steps/);
  assert.match(game.board(),/No turn/);
  game.answer(0);
  game.retry(firstTurns.retry.at(-1));
  assert.match(game.prompt(),/more quarter/);
  game.answer(3);
  for(let i=0;i<3;i++)game.handle('left');
  game.handle('check');
  assert.ok(game.state.roundDone);
});
