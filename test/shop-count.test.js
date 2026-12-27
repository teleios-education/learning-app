import test from 'node:test';
import assert from 'node:assert/strict';
import { shop } from '../src/curriculum/grade-1-maths/shop-count.js';
import { createShopCheck } from '../src/features/lesson/activities/stock-activities.js';

function setup(t){
  const state={roundDone:false},errors=[];
  const game=createShopCheck({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('correct the claim of 9, then put all six rolls back to check 14',()=>{
  const g=setup(shop.check[0]);
  g.tap({sign:'+'});
  assert.match(g.errors[0],/leave the tray/);
  g.tap({sign:'−'});
  g.drop({roll:'13'},'bag');
  g.tap({roll:'13'});
  g.drop({roll:2},'tray');
  assert.match(g.prompt(),/Pack 5 more/);
  for(const roll of [1,2,3,6,9]) g.tap({roll});
  assert.match(g.prompt(),/Ada says 9/);
  assert.equal(g.board().match(/class="bakery-roll"/g).length,8);
  g.answer(9);
  assert.match(g.errors[1],/only the rolls/);
  g.drop({answer:8},'count');
  g.answer(14);
  assert.equal(g.state.roundDone,false);
  g.drop({unpack:''},'tray');
  assert.equal(g.board().match(/class="bakery-roll"/g).length,14);
  g.answer(14);
  assert.ok(g.state.roundDone);
  assert.match(g.board(),/8 \+ 6 = 14/);
});

test('delivery uses just the gap and must be undone before finishing',()=>{
  const g=setup(shop.check[1]);
  assert.equal(g.board().match(/delivery-gap/g).length,6);
  g.tap({sign:'+'});
  g.answer(6);
  g.tap({sign:'+'});
  assert.match(g.errors[0],/minus/);
  g.tap({sign:'−'});
  g.answer(5);
  assert.ok(g.state.roundDone);
  assert.match(g.board(),/11 − 6 = 5/);
});

test('all shop questions work and retries preserve the missed task',()=>{
  for(const t of [...shop.guided,...shop.check,...shop.retry]){
    const g=setup(t);
    if(t.goal){
      g.tap({sign:'+'});
      g.answer(t.goal-t.before);
      g.tap({sign:'−'});
    }else{
      g.tap({sign:'−'});
      for(let roll=0;roll<t.sold;roll++) g.tap({roll});
      g.answer(t.before-t.sold);
      g.tap({unpack:''});
    }
    g.answer(t.before);
    assert.deepEqual(g.errors,[]);
    if(!t.goal&&!t.claim){
      g.tap({reason:'look'});
      assert.equal(g.state.roundDone,false);
      g.tap({reason:'order'});
    }
    assert.ok(g.state.roundDone);
  }
  for(const [i,t] of shop.check.entries()){
    assert.deepEqual(Object.keys(t),Object.keys(shop.retry[i]));
    assert.notEqual(t.before,shop.retry[i].before);
  }
});
