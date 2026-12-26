import test from 'node:test';
import assert from 'node:assert/strict';
import { stories,snackTrays } from '../src/curriculum/grade-1-maths/stories-trays.js';
import { createStoryShop } from '../src/features/lesson/activities/story-shop.js';
import { createSnackTrays } from '../src/features/lesson/activities/snack-trays.js';

function setup(factory,t) {
  const state={roundDone:false};
  const errors=[];
  const game=factory({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('match the parts, explain the arrival and choose the sign before giving a total',()=>{
  const g=setup(createStoryShop,stories.check[0]);
  g.tap({picture:'6'});
  g.tap({picture:'5'});
  g.tap({why:'0'});
  g.tap({why:'1'});
  g.tap({symbol:'−'});
  g.answer(11);
  assert.equal(g.errors.length,3);
  assert.equal(g.state.roundDone,false);
  g.drop({symbol:'+'},'story');
  g.answer(10);
  assert.equal(g.state.roundDone,false);
  g.answer(11);
  assert.equal(g.state.roundDone,true);
});

test('each toy works, but the right total with the wrong groups needs a correction',()=>{
  for(const toy of ['cars','balls','bears']) {
    const g=setup(createStoryShop,stories.check[1]);
    g.tap({toy});
    assert.ok(g.spokenPrompt().includes('6 '+toy));
    for(const ink of '00000111') g.tap({ink});
    g.tap({action:'check-story'});
    assert.match(g.errors[0],/left/);
    g.tap({ink:'0'});
    g.tap({rub:'1'});
    g.tap({action:'check-story'});
    g.tap({symbol:'+'});
    g.drop({answer:'8'},'story');
    assert.equal(g.state.roundDone,true);
  }
});

test('the first subtotal must match the chosen trays, in any order',()=>{
  for(const order of ['01','10','02','20','12','21']) {
    const groups=snackTrays.check[0];
    const g=setup(createSnackTrays,groups);
    for(const fruit of order) g.tap({fruit});
    g.answer(8);
    assert.equal(g.state.roundDone,false);
    g.answer(groups[order[0]]+groups[order[1]]);
    g.answer(8);
    assert.equal(g.state.roundDone,true);
  }
});

test('make ten in either order and keep the last group to add',()=>{
  for(const groups of [snackTrays.check[1],snackTrays.retry[1]]) {
    for(const order of ['02','20']) {
      const g=setup(createSnackTrays,groups);
      for(const fruit of '01') g.tap({fruit});
      assert.equal(g.errors.length,1);
      for(const fruit of order) g.drop({fruit},'pair');
      g.answer(10);
      assert.equal(g.state.roundDone,false);
      g.answer(10+groups[1]);
      assert.equal(g.state.roundDone,true);
    }
  }
});

test('the zero tray contributes nothing and both nines count',()=>{
  const g=setup(createSnackTrays,snackTrays.check[2]);
  g.tap({fruit:'1'});
  g.answer(18);
  assert.equal(g.state.roundDone,false);
  g.tap({fruit:'0'});
  g.answer(18);
  assert.equal(g.state.roundDone,true);
});
