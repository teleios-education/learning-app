import test from 'node:test';
import assert from 'node:assert/strict';
import { pond,backward } from '../src/curriculum/grade-1-maths/take-away.js';
import { createDuckPond } from '../src/features/lesson/activities/duck-pond.js';
import { createBackwardRocket } from '../src/features/lesson/activities/backward-rocket.js';

function setup(factory,t,stage='check') {
  const state={stage,round:0,roundDone:false};
  const errors=[];
  const game=factory({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('count only the ducks still in the pond, and move each duck just once',()=>{
  const g=setup(createDuckPond,[7,2],'guided');
  g.drop({duck:'6'},'grass');
  g.tap({duck:'6'});
  assert.match(g.prompt(),/Move 1 more/);
  g.tap({duck:'3'});
  g.tap({place:'grass'});
  g.answer(5);
  assert.equal(g.state.roundDone,false);
  g.tap({place:'water'});
  g.answer(2);
  assert.equal(g.errors.length,2);
  assert.equal(g.state.roundDone,false);
  g.answer(5);
  assert.equal(g.state.roundDone,true);
});

test('each duck problem keeps the original group visible, including taking all or none',()=>{
  for(const [a,b] of [...pond.guided,...pond.check,...pond.retry]) {
    const g=setup(createDuckPond,[a,b]);
    for(let i=0;i<b;i++) {
      g.answer(a-b);
      assert.equal(g.state.roundDone,false);
      g.tap({duck:String(i)});
    }
    assert.ok(g.board().includes('At first · '+a+' ducks'));
    assert.equal((g.board().match(/<span>🦆<\/span>/g)||[]).length,a);
    assert.ok(g.board().includes('id="answer-'+(a-b)+'"'));
    g.answer(a-b);
    assert.equal(g.state.roundDone,true);
  }
});

test('a rocket starts at zero jumps, cannot skip pads, and can undo an overshoot',()=>{
  const g=setup(createBackwardRocket,[10,4]);
  g.tap({pad:'10'});
  g.drop({pad:'10'},'pad-6');
  assert.equal(g.errors.length,2);
  g.drop({pad:'10'},'pad-9');
  g.tap({action:'land'});
  assert.equal(g.state.roundDone,false);
  for(let i=8;i>=5;i--) g.tap({pad:String(i)});
  g.tap({action:'land'});
  assert.equal(g.state.roundDone,false);
  assert.match(g.errors.at(-1),/Undo/);
  g.tap({action:'undo-jump'});
  g.tap({action:'land'});
  assert.equal(g.state.roundDone,true);
  assert.match(g.board(),/10 − 4 = 6/);
});

test('each flight reaches its correct pad with one move per jump, including zero',()=>{
  for(const [a,b] of [...backward.guided,...backward.check,...backward.retry]) {
    const g=setup(createBackwardRocket,[a,b]);
    for(let i=0;i<b;i++) {
      assert.ok(g.board().includes('Rocket on '+(a-i)));
      g.tap({action:'step-back'});
    }
    g.tap({action:'land'});
    assert.equal(g.state.roundDone,true);
    assert.ok(g.board().includes('Rocket on '+(a-b)));
  }
});
