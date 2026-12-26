import test from 'node:test';
import assert from 'node:assert/strict';
import { magic,rocket } from '../src/curriculum/grade-1-maths/magic-rocket.js';
import { createMagic } from '../src/features/lesson/activities/magic.js';
import { createRocketSums } from '../src/features/lesson/activities/rocket-sums.js';

function play(factory,t) {
  const state={stage:'check',roundDone:false};
  const errors=[];
  const game=factory({task:()=>t,state,report:()=>{},error:text=>errors.push(text),finishRound:()=>{state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('Both empty cups and every intermediate pair must be recorded once',()=>{
  for(const t of magic.check.filter(q=>q.kind==='pairs')) {
    const g=play(createMagic,t);
    for(let i=0;i<=t.whole;i++) {
      const expected=t.whole-i;
      const before=g.board();
      assert.match(before,new RegExp('answer-'+expected+'"'));
      g.answer(expected===0?1:expected-1);
      assert.equal(g.board(),before);
      assert.equal(g.state.roundDone,false);
      g.answer(expected);
    }
    assert.equal(g.state.roundDone,true);
    for(let i=0;i<=t.whole;i++) assert.ok(g.board().includes(i+' + '+(t.whole-i)+' = '+t.whole));
  }
});

test('Moving berries keeps eight and reveals the pairs for every total through ten',()=>{
  const g=play(createMagic,magic.guided[0]);
  g.answer(5);
  assert.equal(g.errors.length,1);
  g.answer(4);
  for(let i=0;i<8;i++) {
    assert.ok(g.board().includes((8-i)+' + '+i+' = 8'));
    g.tap({action:'move-berry'});
  }
  for(let n=1;n<=10;n++) {
    g.tap({whole:String(n)});
    for(let i=0;i<=n;i++) assert.ok(g.board().includes(i+' + '+(n-i)+' = '+n));
  }
});

test('Rebuild either hidden part and undo an extra berry',()=>{
  for(const t of [...magic.guided,...magic.check,...magic.retry].filter(q=>q.kind==='hide')) {
    const g=play(createMagic,t);
    const count=t.side==='left'?t.left:t.whole-t.left;
    for(let i=0;i<=count;i++) g.tap({action:'add-berry'});
    g.tap({action:'check-berries'});
    assert.equal(g.state.roundDone,false);
    g.tap({action:'undo-berry'});
    g.tap({action:'check-berries'});
    assert.equal(g.state.roundDone,true);
  }
});

test('Counting on needs a start, the right number of jumps, a landing and any requested explanation',()=>{
  for(const t of [...rocket.guided,...rocket.check,...rocket.retry]) {
    const g=play(createRocketSums,t);
    const n=Math.min(t.a,t.b);
    g.answer(n);
    assert.equal(g.errors.length,1);
    g.answer(Math.max(t.a,t.b));
    if(n) {
      g.tap({action:'flight-check'});
      assert.equal(g.errors.length,2);
      for(let i=0;i<n;i++) g.tap({action:'fuel-jump'});
      g.tap({action:'flight-check'});
    } else assert.doesNotMatch(g.board(),/fuel-jump/);
    g.answer(t.a+t.b-1);
    assert.equal(g.state.roundDone,false);
    g.answer(t.a+t.b);
    if(t.swap) {
      g.tap({switch:String(t.b-1)});
      g.tap({reason:'same'});
      assert.equal(g.state.roundDone,false);
      g.tap({switch:String(t.b)});
      g.tap({reason:'extra'});
      assert.equal(g.state.roundDone,false);
      g.tap({reason:'same'});
    }
    assert.equal(g.state.roundDone,true);
  }
});
