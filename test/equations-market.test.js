import test from 'node:test';
import assert from 'node:assert/strict';
import { translator,market } from '../src/curriculum/grade-1-maths/equations-market.js';
import { createTranslator } from '../src/features/lesson/activities/equation-translator.js';
import { createMarketTotals } from '../src/features/lesson/activities/market-totals.js';

function setup(factory,t) {
  const state={roundDone:false};
  const errors=[];
  const game=factory({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('adding the bears accepts either order and preserves correct tiles after a mistake',()=>{
  for(const [a,b] of [[4,2],[2,4]]) {
    const g=setup(createTranslator,translator.check[0]);
    const tile=v=>g.drop({equationTile:String(v)},'slot');
    tile(a);
    assert.match(g.board(),/New bears/);
    g.drop({action:'move-bears'},'shelf');
    tile(a);
    const before=g.board();
    tile('−');
    assert.equal(g.board(),before);
    assert.equal(g.errors.length,1);
    for(const v of ['+',b,'=',6]) tile(v);
    assert.equal(g.state.roundDone,true);
  }
});

test('sell two before building the take-away sentence',()=>{
  const g=setup(createTranslator,translator.check[1]);
  g.drop({action:'move-bears'},'shelf');
  assert.match(g.board(),/Sold/);
  g.drop({action:'move-bears'},'bag');
  for(const equationTile of ['4','6','+','−','2','=','4']) g.tap({equationTile});
  assert.equal(g.errors.length,2);
  assert.equal(g.state.roundDone,true);
});

test('both pans and an explanation are required for an equality',()=>{
  for(const t of [...translator.guided,...translator.check,...translator.retry].filter(t=>t.kind==='balance')) {
    const g=setup(createTranslator,t);
    const total=t.left.reduce((a,b)=>a+b);
    assert.equal(total,t.right.reduce((a,b)=>a+b));
    g.answer(total);
    g.answer(total+1);
    g.tap({reason:'0'});
    assert.equal(g.state.roundDone,false);
    g.answer(total);
    g.tap({reason:'1'});
    assert.equal(g.state.roundDone,false);
    g.tap({reason:'0'});
    assert.equal(g.state.roundDone,true);
  }
});

test('market labels check both columns and the full total, with no required exchange',()=>{
  for(const [a,b] of [...market.guided,...market.check,...market.retry]) {
    const g=setup(createMarketTotals,[a,b]);
    assert.ok(a+b<=40&&a%10+b%10<10);
    for(const n of [a%10+b%10,Math.floor(a/10)+Math.floor(b/10),a+b]) {
      const before=g.board();
      assert.ok(before.includes('id="answer-'+n+'"'));
      g.answer(n+1);
      assert.equal(g.board(),before);
      assert.equal(g.state.roundDone,false);
      g.drop({answer:String(n)},'digit');
    }
    assert.equal(g.state.roundDone,true);
    assert.ok(g.board().includes(a+' + '+b+' = '+(a+b)));
  }
});
