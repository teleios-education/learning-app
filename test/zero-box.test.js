import test from 'node:test';
import assert from 'node:assert/strict';
import { zero,box } from '../src/curriculum/grade-1-maths/zero-box.js';
import { createOperations } from '../src/features/lesson/activities/operations.js';
import { createEquationWorkshop } from '../src/features/lesson/activities/equation-workshop.js';

function setup(factory,t) {
  const state={roundDone:false},errors=[];
  const game=factory({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,tap:dataset=>game.handle({dataset})};
}

test('adding or removing nothing and removing everything require different explanations',()=>{
  for(const t of zero.check.slice(0,3)){
    const g=setup(createOperations,t);
    const all=t[1]===17;
    g.answer(all?17:0);
    assert.equal(g.errors.length,1);
    g.answer(all?0:17);
    g.tap({why:String(Number(!all))});
    assert.equal(g.state.roundDone,false);
    assert.equal(g.errors.length,2);
    assert.equal((g.board().match(/<i>/g)||[]).length,all?0:17);
    g.tap({why:String(Number(all))});
    assert.ok(g.state.roundDone);
  }
});

test('each plum task accepts correct ones and tens and requires a final count',()=>{
  for(const t of [...zero.guided,...zero.check,...zero.retry]){
    const [a,b,op]=t;
    const g=setup(createOperations,t);
    const n=op==='+'?a+b:a-b;
    if(b&&n){
      g.answer(n);
      assert.equal(g.state.roundDone,false);
      if(b>=10) g.drop({move:'10'},'tray');
      for(let i=0;i<b%10;i++) g.tap({move:'1'});
    }
    assert.ok(g.board().includes('id="answer-'+n+'"'));
    g.drop({answer:n},'sum');
    if(!b||!n) g.tap({why:n?'0':'1'});
    assert.ok(g.state.roundDone);
    assert.deepEqual(g.errors,[]);
  }
});

test('overshooting does not move more plums or clear earlier moves',()=>{
  const g=setup(createOperations,[19,13,'−']);
  g.tap({move:10});
  g.tap({move:10});
  assert.match(g.prompt(),/3 more/);
  assert.match(g.errors[0],/fewer than 10/);
});

test('fill each missing position and verify it without losing the first answer',()=>{
  for(const t of [...box.guided,...box.check,...box.retry]){
    const [kind,a,b]=t;
    const start=['start','flip'].includes(kind);
    const g=setup(createEquationWorkshop,t);
    const missing=start?a:b,proof=start?a-b:a;
    if(kind==='flip') assert.ok(g.board().includes((a-b)+' = □ − '+b));
    g.drop({answer:missing},'blank');
    assert.equal(g.state.roundDone,false);
    assert.deepEqual(g.errors,[]);
    const check=g.board();
    g.answer(proof+1);
    assert.equal(g.board(),check);
    assert.equal(g.errors.length,1);
    assert.ok(check.includes('id="answer-'+proof+'"'));
    g.answer(proof);
    assert.ok(g.state.roundDone);
  }
  assert.deepEqual(box.retry.map(t=>t[0]),box.check.map(t=>t[0]));
});
