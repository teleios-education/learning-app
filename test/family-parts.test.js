import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { keys,teenParts } from '../src/curriculum/grade-1-maths/family-parts.js';
import { createFactKeys,createTeenParts } from '../src/features/lesson/activities/family-parts.js';

function setup(factory,t) {
  const state={roundDone:false},errors=[];
  const game=factory({task:()=>t,state,report(){},error:text=>errors.push(text),finishRound(){state.roundDone=true;}});
  game.reset();
  return {...game,state,errors,proof:proof=>game.handle({dataset:{proof}})};
}

test('the teen lesson has a conflict-safe account catalogue insert',()=>{
  const sql=readFileSync('supabase/migrations/20261224001000_grade_one_teen_parts.sql','utf8');
  assert.ok(sql.includes("('grade-1-maths', '"+teenParts.id+"')"));
  assert.match(sql,/on conflict .* do nothing/i);
});

test('accept either order independently for adding and taking away',()=>{
  for(const t of [...keys.guided,...keys.check,...keys.retry]){
    const w=t[0]+t[1];
    for(const a of t) for(const b of t){
      const g=setup(createFactKeys,t);
      for(const n of [a,w-a,w,w-a,a,w,w,b,w-b,w,w-b,b]) g.answer(n);
      assert.equal(g.state.roundDone,true);
      assert.equal(g.board().match(/🔑/gu).length,4);
      assert.deepEqual(g.errors,[]);
    }
  }
});

test('reject duplicate keys and taking away from a part without losing earned keys',()=>{
  const g=setup(createFactKeys,keys.check[0]);
  for(const n of [5,8,13,5,8,5,13,8]) g.answer(n);
  assert.equal(g.errors.length,2);
  assert.match(g.errors[1],/all the beads/);
  assert.match(g.board(),/Key 3/);
  g.answer(13);
  assert.match(g.prompt(),/one group/);
});

test('all ten totals use two different splits and require a correct subtraction check',()=>{
  assert.deepEqual(teenParts.guided.map(t=>t.whole),[11,12,13,14,15,16,17,18,19,20]);
  for(const t of teenParts.guided){
    const g=setup(createTeenParts,t);
    assert.ok(![10,t.whole-10].includes(t.first));
    g.answer(t.whole-10);
    g.answer(t.whole-t.first);
    assert.deepEqual(g.errors,[]);
    g.proof('1');
    assert.equal(g.state.roundDone,false);
    g.proof('0');
    assert.equal(g.state.roundDone,true);
  }
});

test('every different split works, including an empty string, while a swap cannot pass',()=>{
  for(const t of [teenParts.check[0],teenParts.retry[0]]){
    for(let n=0;n<=t.whole;n++){
      const g=setup(createTeenParts,t);
      g.answer(t.whole-10);
      g.answer(n);
      if([10,t.whole-10].includes(n)){
        assert.equal(g.errors.length,1);
        assert.match(g.prompt(),/different way/);
      }else{
        assert.ok(g.board().includes('id="answer-'+(t.whole-n)+'"'));
        g.answer(t.whole-n);
        g.proof('0');
        assert.equal(g.state.roundDone,true);
      }
    }
  }
});

test('hidden part must be predicted before checking the subtraction',()=>{
  for(const t of [teenParts.check[1],teenParts.retry[1]]){
    const g=setup(createTeenParts,t);
    g.answer(8);
    g.proof('0');
    assert.equal(g.state.roundDone,false);
    g.drop({answer:t.whole-t.hidden},'fact');
    g.proof('0');
    assert.equal(g.state.roundDone,true);
  }
});
