import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,trace} from '../src/features/lesson/activities/movement-art.js';
import {turnMatches} from '../src/features/lesson/activities/toy-delivery.js';
import {delivery,firstTurns} from '../src/curriculum/grade-1-maths/moving.js';

test('a route may pass either side but cannot cross water or wrap around the map',()=>{
  const plan=delivery.check[2];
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
      assert.equal(path.at(-1),t.start+(t.steps.length===3?(t.facing===2?3:-1):0));
    }
  }
});
test('a whole turn needs four quarters in the requested direction',()=>{
  const whole=firstTurns.check.at(-1);
  assert.ok(turnMatches(whole,[-1,-1,-1,-1]));
  for(const wrong of [[],[1,1,1,1],[-1,-1],[-1,1,-1,1]])assert.ok(!turnMatches(whole,wrong));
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
