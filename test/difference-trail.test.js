import test from 'node:test';
import assert from 'node:assert/strict';
import { difference,trail } from '../src/curriculum/grade-1-maths/difference-trail.js';
import { createDifference } from '../src/features/lesson/activities/difference.js';
import { createTrail } from '../src/features/lesson/activities/take-away-trail.js';

function setup(factory,t) {
  const state={roundDone:false},errors=[];
  const game=factory({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('match once per pair and distinguish extra pens from the total',()=>{
  const g=setup(createDifference,difference.check[0]);
  g.tap({pair:8});
  assert.match(g.errors[0],/pair/);
  g.drop({pair:'0'},'partner-0');
  g.tap({pair:0});
  assert.equal(g.board().match(/match-cell matched/g).length,1);
  g.tap({action:'pair-rest'});
  g.answer(16);
  assert.match(g.errors[1],/without a partner/);
  g.answer(2);
  assert.match(g.prompt(),/altogether/);
  g.answer(2);
  assert.equal(g.state.roundDone,false);
  g.drop({answer:'16'},'result');
  assert.equal(g.state.roundDone,true);
});

test('same pairs teach more and fewer, including equal groups and either row larger',()=>{
  for(const t of [...difference.guided,...difference.check,...difference.retry]){
    const g=setup(createDifference,t);
    for(let i=0;i<Math.min(t.a,t.b);i++) g.tap({pair:i});
    for(const q of t.questions){
      if(t.a===t.b) assert.match(g.prompt(),/no partner/);
      else if(q!=='total') assert.ok(g.prompt().includes(q));
      g.answer(q==='total'?t.a+t.b:Math.abs(t.a-t.b));
    }
    assert.equal(g.state.roundDone,true);
    assert.deepEqual(g.errors,[]);
  }
});

test('keep the first jump after a mistake and subtract only the rest',()=>{
  const g=setup(createTrail,trail.check[1]);
  g.answer(3);
  assert.match(g.prompt(),/leave 10/);
  g.answer(4);
  g.answer(6);
  assert.match(g.errors[1],/already moved 4/);
  assert.match(g.prompt(),/moved 4 rocks/);
  g.answer(2);
  assert.equal(g.state.roundDone,false);
  g.answer(8);
  assert.equal(g.state.roundDone,true);
  const retry=setup(createTrail,trail.retry[1]);
  for(const n of [2,3,7]) retry.answer(n);
  assert.equal(retry.state.roundDone,true);
});

test('moving the same rock twice never counts twice and the child must give the answer',()=>{
  const g=setup(createTrail,trail.guided[0]);
  g.drop({rock:'1'},'bank');
  g.tap({rock:1});
  assert.match(g.prompt(),/2 more rocks/);
  g.tap({rock:2});
  assert.match(g.prompt(),/1 more rock /);
  g.tap({rock:3});
  g.answer(3);
  assert.equal(g.state.roundDone,false);
  g.answer(6);
  assert.equal(g.state.roundDone,true);
});
