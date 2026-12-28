import test from 'node:test';
import assert from 'node:assert/strict';
import { fullOrEmpty,fillLab } from '../src/curriculum/grade-1-maths/capacity.js';
import { createCapacity } from '../src/features/lesson/activities/capacity.js';

function play(task,stage='check'){
  const state={stage,roundDone:false,errors:0};
  const game=createCapacity({task:()=>task,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  return {game,state};
}

test('Both capacity lessons show each teaching step and retain the missed skill',()=>{
  for(const lesson of [fullOrEmpty,fillLab]){
    const {game}=play(lesson.check[0]);
    for(const step of lesson.teaching)assert.match(game.teachingArt(step.scene),/svg|scoop-row/);
    lesson.check.forEach((t,i)=>{
      const retry=lesson.retry[i];
      assert.equal(t.kind,retry.kind);
      assert.equal(t.part,retry.part);
      assert.equal(t.name,retry.name);
    });
  }
});

test('A tiny splash is different from empty and an almost full jar has space left',()=>{
  for(const [index,wrong,right] of [[0,0,1],[1,0,2],[2,1,0],[3,0,1]]){
    const {game,state}=play(fullOrEmpty.check[index]);
    game.answer(wrong);
    assert.equal(state.errors,1);
    assert.equal(state.roundDone,false);
    game.answer(right);
    assert.ok(state.roundDone);
  }
});

test('A child can pour too much, correct it and explain the whole jar',()=>{
  const {game,state}=play(fullOrEmpty.check[5]);
  game.drop({answer:90},'elsewhere');
  for(let i=0;i<5;i++)game.drop({answer:90},'water');
  game.answer(92);
  assert.equal(state.errors,1);
  game.answer(91);
  game.answer(92);
  assert.match(game.prompt(),/whole jar/);
  game.answer(4);
  assert.equal(state.errors,2);
  game.answer(8);
  assert.ok(state.roundDone);
});

test('A guess is free and the quarter must be built and named',()=>{
  const {game,state}=play(fullOrEmpty.guided[1],'guided');
  game.answer(2);
  assert.equal(state.errors,0);
  game.answer(91);
  game.answer(92);
  game.answer(0);
  assert.equal(state.errors,1);
  game.answer(1);
  assert.ok(state.roundDone);
});

test('Filling alone cannot earn credit for comparing capacities',()=>{
  const {game,state}=play(fillLab.check[0]);
  game.answer(1);
  for(const n of [5,3]){
    for(let i=0;i<n;i++)game.answer(90);
    game.answer(n);
  }
  assert.equal(state.errors,0);
  game.answer(0);
  game.answer(1);
  game.answer(0);
  game.answer(3);
  assert.equal(state.errors,2);
  assert.equal(state.roundDone,false);
  game.answer(2);
  assert.ok(state.roundDone);
});

test('Separate water already inside, scoops added and full capacity',()=>{
  const {game,state}=play(fillLab.check[1]);
  game.answer(5);
  game.answer(1);
  for(let i=0;i<4;i++)game.answer(90);
  game.answer(5);
  assert.equal(state.errors,2);
  game.answer(4);
  assert.ok(state.roundDone);
});

test('Compare scoops instead of height and read the actual millilitre mark',()=>{
  for(const [index,wrong,right] of [[2,0,2],[3,0,1],[4,150,200]]){
    const {game,state}=play(fillLab.check[index]);
    game.answer(wrong);
    assert.equal(state.errors,1);
    game.answer(right);
    assert.ok(state.roundDone);
  }
});
