import test from 'node:test';
import assert from 'node:assert/strict';
import { halfWhole,halfwayHelpers } from '../src/curriculum/grade-1-maths/halves.js';
import { createHalves } from '../src/features/lesson/activities/halves.js';

function setup(task){
  const state={roundDone:false,errors:0};
  const game=createHalves({task:()=>task,state,report(){},error(){state.errors++;},
    nearbyChoices:()=>'',finishRound(){assert.equal(state.roundDone,false);state.roundDone=true;}});
  game.reset();
  return {game,state,tap:half=>game.handle({dataset:{half}})};
}

test('either matching half is valid but unequal cuts cannot be joined',()=>{
  for(const lesson of [halfWhole,halfwayHelpers]){
    for(const t of [...lesson.guided,...lesson.check,...lesson.retry].filter(t=>t.kind==='cut')){
      for(const side of [0,1]){
        const {game,state,tap}=setup(t);
        if(t.fold){tap('fold');tap('open');}
        tap('cut-'+(t.position+1)%3);
        tap('side-0');
        tap('join');
        assert.equal(state.errors,1);
        assert.equal(state.roundDone,false);
        tap('cut-'+t.position);
        tap('side-'+side);
        assert.match(game.board(),/hf-pieces/);
        tap('join');
        assert.ok(state.roundDone);
      }
    }
  }
});

test('an unequal share must be repaired and one half distinguished from the whole',()=>{
  const {game,state,tap}=setup(halfWhole.retry[2]);
  for(const i of [0,1,1,1])tap('plate-'+i);
  assert.equal(state.errors,1);
  game.answer(2);
  assert.match(game.board(),/Undo/);
  tap('undo');
  game.drop({half:'give'},'0');
  game.answer(4);
  assert.equal(state.errors,2);
  game.answer(2);
  game.answer(4);
  assert.ok(state.roundDone);
});

test('a set needs two equal groups, one chosen group and a reconstructed total',()=>{
  const {game,state,tap}=setup(halfwayHelpers.check[3]);
  for(let i=0;i<10;i++)tap('plate-'+i%2);
  game.answer(5);
  tap('num-1');
  tap('num-2');
  tap('num-2');
  tap('num-1');
  assert.equal(state.errors,2);
  assert.equal(state.roundDone,false);
  game.answer(10);
  assert.ok(state.roundDone);
});

test('ribbon flags must balance the two lengths before counting and joining',()=>{
  for(const length of [6,8,10]){
    const {game,state,tap}=setup({kind:'ribbon',length});
    tap('mark-'+(length/2-1));
    game.answer(length/2);
    assert.equal(state.errors,1);
    game.drop({half:'flag'},String(length/2));
    game.answer(length);
    assert.equal(state.errors,2);
    game.answer(length/2);
    tap('join');
    assert.ok(state.roundDone);
  }
});

test('both lessons keep their progress IDs and retry the missed skill with a new example',()=>{
  assert.deepEqual([halfWhole.id,halfwayHelpers.id],['M07-L032','M07-L056']);
  for(const lesson of [halfWhole,halfwayHelpers])lesson.check.forEach((task,i)=>{
    const retry=lesson.retry[i];
    assert.equal(task.kind,retry.kind);
    assert.notEqual(task.shape||task.count||task.length,retry.shape||retry.count||retry.length);
  });
});
