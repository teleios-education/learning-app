import test from 'node:test';
import assert from 'node:assert/strict';
import { forty, hops } from '../src/curriculum/grade-1-maths/forty.js';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';
import { createStickStreet, sticks } from '../src/features/lesson/activities/stick-street.js';
import { createRabbitHops } from '../src/features/lesson/activities/rabbit-hops.js';

function play(create, task) {
  const state={stage:'check',roundDone:false};
  const game=create({state,task:()=>task,finishRound(){state.roundDone=true;},report(){},error(){}});
  game.reset();
  return {...game,state,click:action=>game.handle({dataset:{action}})};
}

test('M04 begins with the stop at forty then the original rabbit trail',()=>{
  assert.deepEqual(m04.slice(0,2).map(t=>t.id),['M04-L087','M04-L012']);
  for (const lesson of [forty,hops]) {
    lesson.check.forEach((t,i)=>{
      assert.notDeepEqual(t,lesson.retry[i]);
      assert.equal(t.mode,lesson.retry[i].mode);
    });
  }
});

test('Tying and untying keeps all thirty sticks, and all models show the right quantity',()=>{
  for (const n of [21,29,30,36,39,40,99,100,101,102]) {
    assert.equal(sticks(n).match(/<i>/g).length,n);
  }
  const game=play(createStickStreet,forty.guided[0]);
  for (const action of ['stick','stick','tie','untie']) {
    game.click(action);
    assert.equal(game.board().match(/<i>/g).length,game.prompt().startsWith('Now make')?29:30);
  }
  game.answer(20);
  assert.equal(game.state.roundDone,false);
  game.answer(30);
  assert.ok(game.state.roundDone);
});

test('A child can make 36 by adding loose sticks or using bundles',()=>{
  for (const bundles of [0,2,3]) {
    const game=play(createStickStreet,forty.check[0]);
    for (let i=0;i<bundles;i++) game.click('bundle');
    for (let n=bundles*10;n<35;n++) game.click('stick');
    game.click('check-house');
    assert.equal(game.state.roundDone,false);
    game.click('stick');
    game.click('check-house');
    assert.ok(game.state.roundDone);
  }
});

test('The rabbit must visit every number in order, even after an incorrect hop',()=>{
  for (const t of [...hops.guided,...hops.check,...hops.retry]) {
    const game=play(createRabbitHops,t);
    const step=Math.sign(t.end-t.start);
    for(let n=t.start;n!==t.end;n+=step) {
      game.answer(n+2*step);
      assert.equal(game.state.roundDone,false);
      assert.ok(game.board().includes('id="answer-'+(n+step)+'"'));
      game.answer(n+step);
    }
    assert.ok(game.state.roundDone);
  }
});
