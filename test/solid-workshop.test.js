import test from 'node:test';
import assert from 'node:assert/strict';
import {solidStudio,printing} from '../src/curriculum/grade-1-maths/solid-workshop.js';
import {createSolidWorkshop,solution} from '../src/features/lesson/activities/solid-workshop.js';
import {model} from '../src/features/lesson/activities/solid-art.js';

test('Each solid and its new view have the same name',()=>{
  assert.deepEqual(solidStudio.check.slice(0,5).map(solution),[4,1,2,0,3]);
  for(const l of [solidStudio,printing])l.check.forEach((t,i)=>{
    const retry=l.retry[i];
    assert.equal(t.kind,retry.kind);
    assert.equal(t.shape,retry.shape);
    assert.notEqual(t.view,retry.view);
    assert.ok(l.guided.some(g=>g.kind===t.kind&&g.shape===t.shape));
  });
});
test('Prints come from the touching face, even when the object turns',()=>{
  assert.deepEqual(printing.guided.slice(0,5).map(solution),[1,3,2,3,0]);
  assert.deepEqual(solution(printing.check[3]),[1,2]);
  assert.deepEqual(solution(printing.retry[3]),[1,3]);
  for(const shape of ['cylinder','cube','cuboid','base','side','end']){
    for(const phase of [0,1,2,3]){
      const html=model(shape,0,false,phase);
      assert.doesNotMatch(html,/NaN|undefined/);
      assert.equal(html.includes('#642ac2'),phase>=2);
    }
  }
});
test('Two prints require both correct solids in either order. Children can revise only one pick.',()=>{
  const results=[];
  const game=createSolidWorkshop({task:()=>printing.check[3],report:()=>{},error:()=>results.push(false),finishRound:()=>results.push(true)});
  const check=()=>game.handle({dataset:{action:'check-prints'}});
  game.reset();
  game.answer(2);check();
  game.answer(0);check();
  game.answer(0);game.answer(1);check();
  assert.deepEqual(results,[false,true]);
});
