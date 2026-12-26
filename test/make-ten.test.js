import test from 'node:test';
import assert from 'node:assert/strict';
import { m05 } from '../src/curriculum/grade-1-maths/m05.js';
import { makeTen,treasure } from '../src/curriculum/grade-1-maths/make-ten.js';
import { createMakeTen } from '../src/features/lesson/activities/make-ten.js';

function setup(lesson,t) {
  const state={stage:'check',roundDone:false};
  const errors=[];
  const game=createMakeTen({task:()=>t,lesson:()=>lesson,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:action=>game.handle({dataset:{action}})};
}

test('the first six M05 menu labels match the workbook and teaching titles',()=>{
  const titles=['Join the Animal Parade','Snack Shop Plus','Make the Magic Number','Rocket Sums','Make ten first','Two-Group Treasure'];
  for(const field of ['title','short']) assert.deepEqual(m05.slice(0,6).map(t=>t[field]),titles);
});

test('making ten requires the split, the extra dots and an independent total',()=>{
  for(const [a,b] of [...makeTen.guided,...makeTen.check,...makeTen.retry]) {
    const g=setup(makeTen,[a,b]);
    g.answer(11-a);
    assert.equal(g.errors.length,1);
    g.drop({answer:String(10-a)},'ten');
    g.answer(a+b);
    assert.equal(g.state.roundDone,false);
    for(let i=0;i<a+b-9;i++) g.tap('egg-dot');
    g.tap('check-eggs');
    assert.match(g.errors.at(-1),/Undo/);
    g.tap('undo-dot');
    g.tap('check-eggs');
    g.answer(a+b-1);
    assert.equal(g.state.roundDone,false);
    g.answer(a+b);
    assert.equal(g.state.roundDone,true);
  }
});

test('the bag and prompt agree after every move, even at 20 and zero',()=>{
  for(const [a,b] of [...treasure.guided,...treasure.check,...treasure.retry]) {
    const g=setup(treasure,[a,b]);
    if(a<10) {
      g.answer(10-a);
      g.answer(a+b-9);
      assert.match(g.prompt(),/still in the bag/);
      g.answer(a+b-10);
    } else {
      for(let i=0;i<b;i++) {
        if(i) assert.ok(g.prompt().includes((b-i)+' gem'));
        g.answer(a+b);
        assert.equal(g.state.roundDone,false);
        g.drop({action:'place-gem'},'ten');
      }
    }
    assert.ok(g.board().includes('id="answer-'+(a+b)+'"'));
    g.answer(a+b);
    assert.equal(g.state.roundDone,true);
  }
});
