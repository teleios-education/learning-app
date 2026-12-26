import test from 'node:test';
import assert from 'node:assert/strict';
import { parade,snackShop } from '../src/curriculum/grade-1-maths/first-sums.js';
import { createFirstSums } from '../src/features/lesson/activities/first-sums.js';

function play(lesson,task) {
  const state={stage:'check',roundDone:false};
  const errors=[];
  const game=createFirstSums({
    lesson:()=>lesson,task:()=>task,state,report:()=>{},error:text=>errors.push(text),
    finishRound:()=>{state.roundDone=true;},
  });
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('A correct total cannot replace two correct drawings',()=>{
  const g=play(parade,parade.check[1]);
  g.drop({group:'1'},'join');
  g.tap({group:'1'});
  g.answer(7);
  assert.match(g.board(),/join-0/);
  g.tap({group:'0'});
  for(const draw of '0001111') g.tap({draw});
  g.tap({action:'check-dots'});
  assert.match(g.errors[0],/left/);
  g.answer(7);
  assert.equal(g.state.roundDone,false);
  g.tap({erase:'1'});
  g.tap({draw:'0'});
  g.tap({action:'check-dots'});
  g.answer(6);
  assert.equal(g.state.roundDone,false);
  g.drop({answer:'7'},'total');
  assert.equal(g.state.roundDone,true);
});

test('Identify the second part before counting all the animals',()=>{
  const g=play(parade,parade.guided[2]);
  for(const group of '01') g.tap({group});
  for(const draw of '00011') g.tap({draw});
  g.tap({action:'check-dots'});
  g.tap({part:'chicks'});
  g.answer(5);
  assert.equal(g.state.roundDone,false);
  g.tap({part:'frogs'});
  g.answer(5);
  assert.equal(g.state.roundDone,true);
});

test('Undo only removes new riders. Distinguish arrivals from the total',()=>{
  const g=play(snackShop,snackShop.check[2]);
  g.tap({action:'take-back'});
  for(let i=0;i<4;i++) g.drop({action:'add-one'},'join');
  g.tap({action:'check-more'});
  assert.match(g.errors[0],/Undo/);
  g.tap({action:'take-back'});
  g.tap({action:'check-more'});
  g.tap({riders:'0'});
  g.answer(8);
  assert.equal(g.state.roundDone,false);
  g.tap({riders:'1'});
  g.answer(3);
  assert.equal(g.state.roundDone,false);
  g.answer(8);
  assert.equal(g.state.roundDone,true);
});

test('Adding zero keeps the starting group, including on a fresh retry',()=>{
  for(const t of [snackShop.check[3],snackShop.retry[3]]) {
    const g=play(snackShop,t);
    assert.doesNotMatch(g.board(),/add-one/);
    g.answer(t.first);
    assert.equal(g.state.roundDone,true);
  }
});
