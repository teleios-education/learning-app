import test from 'node:test';
import assert from 'node:assert/strict';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';
import { socks, patrol } from '../src/curriculum/grade-1-maths/sock-pairs.js';
import { createSockPairs } from '../src/features/lesson/activities/sock-pairs.js';

test('children see partners before counting in twos and retry the missed skill',()=>{
  assert.deepEqual(m04.slice(4,6),[socks,patrol]);
  assert.deepEqual(socks.teaching.map(t=>t.scene),[4,5,6,0]);
  assert.deepEqual(socks.check.map(t=>t.n),[9,10]);
  assert.deepEqual(patrol.check.map(t=>t.n??t.pairs*2),[12,7,8]);
  for(const lesson of [socks,patrol]) {
    lesson.check.forEach(({n,pairs},i)=>{
      const alternate=lesson.retry[i];
      if(pairs) assert.ok(alternate.pairs && alternate.pairs!==pairs);
      else {
        assert.equal(n%2,alternate.n%2);
        assert.notEqual(n,alternate.n);
      }
    });
  }
});

test('a child must make pairs and point to the leftover before naming odd',()=>{
  let done=0,errors=0;
  const game=createSockPairs({task:()=>socks.guided[1],state:{},report(){},finishRound(){done++},error(){errors++}});
  const tap=dataset=>game.handle({dataset});
  game.reset();
  game.drop({piece:'0'},'partner-0');
  assert.equal(game.board().match(/data-piece/g).length,3);
  game.drop({piece:'0'},'partner-2');
  tap({parity:'Odd'});
  assert.equal(done,0);
  tap({piece:'1'});
  tap({parity:'Even'});
  assert.equal(errors,1);
  tap({parity:'Odd'});
  assert.equal(done,1);
});
