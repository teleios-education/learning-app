import test from 'node:test';
import assert from 'node:assert/strict';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';
import { rocket,city } from '../src/curriculum/grade-1-maths/rocket-city.js';
import { createRocket } from '../src/features/lesson/activities/rocket.js';
import { createCity } from '../src/features/lesson/activities/number-city.js';

function setup(factory,task) {
  const state={stage:'check',roundDone:false,errors:0};
  const game=factory({task:()=>task,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  return {game,state,click:dataset=>game.handle({dataset})};
}

test('M04 activities 7 and 8 preserve IDs and retry the same skill with a new start or goal',()=>{
  assert.deepEqual(m04.slice(6,8).map(l=>l.id),['M04-L015','M04-L016']);
  rocket.check.forEach((t,i)=>{
    assert.equal(rocket.retry[i].step,t.step);
    assert.notEqual(rocket.retry[i].from,t.from);
  });
  city.check.forEach((t,i)=>{
    assert.equal(city.retry[i].kind,t.kind);
    assert.notDeepEqual(city.retry[i],t);
  });
});

test('each rocket path needs a prediction at every stop and a miss keeps earlier steps',()=>{
  for(const t of [...rocket.guided,...rocket.check,...rocket.retry]) {
    const {game,state}=setup(createRocket,t);
    for(let i=1;i<=t.hops;i++) {
      const expected=t.from+i*t.step;
      const before=game.board();
      assert.equal(before.split('data-answer="'+expected+'"').length,2);
      game.answer(expected-1);
      assert.equal(game.board(),before);
      assert.equal(state.errors,i);
      game.drop({answer:String(expected)},'star');
      assert.equal(state.roundDone,i===t.hops);
    }
  }
  for(const [a,b] of [[0,1],[2,3]]) {
    const out=rocket.check[a],back=rocket.check[b];
    assert.equal(out.from+out.hops*out.step,back.from);
    assert.equal(back.from+back.hops*back.step,out.from);
  }
});

test('the 46-stick exchange requires the right digits, loose count and unchanged total',()=>{
  const {game,state,click}=setup(createCity,city.check[0]);
  const change=n=>click({change:String(n)});
  for(let i=0;i<6;i++) change(1);
  click({city:'check'});
  for(let i=0;i<4;i++) change(10);
  click({city:'check'});
  game.answer(6);
  game.answer(4);
  game.answer(6);
  click({city:'exchange'});
  const board=game.board();
  assert.equal((board.match(/<i>/g)||[]).length,46);
  assert.match(board,/3 bundles and 16 loose sticks/);
  game.answer(6);
  game.answer(16);
  game.answer(36);
  assert.equal(state.errors,4);
  assert.equal(state.roundDone,false);
  game.answer(46);
  assert.ok(state.roundDone);
});

test('tying ten from 15 loose sticks makes two bundles and five loose sticks',()=>{
  const {game,state,click}=setup(createCity,city.check.at(-1));
  assert.match(game.board(),/1 bundle and 15 loose sticks/);
  click({city:'exchange'});
  assert.match(game.board(),/2 bundles and 5 loose sticks/);
  game.answer(5);
  game.answer(25);
  assert.ok(state.roundDone);
});
