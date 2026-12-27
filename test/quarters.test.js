import test from 'node:test';
import assert from 'node:assert/strict';
import { quarterQuest,fourPieces } from '../src/curriculum/grade-1-maths/quarters.js';
import { createQuarters } from '../src/features/lesson/activities/quarters.js';

function setup(task){
  const state={roundDone:false,errors:0};
  const game=createQuarters({task:()=>task,state,report(){},error(){state.errors++;},
    nearbyChoices:()=>'',finishRound(){assert.equal(state.roundDone,false);state.roundDone=true;}});
  game.reset();
  return {game,state,tap:qt=>game.handle({dataset:{qt}})};
}

test('reject unequal cuts but accept any one of four equal pieces',()=>{
  for(const t of quarterQuest.check)for(let i=0;i<4;i++){
    const {tap,state}=setup(t);
    tap('cut-'+(1-t.correct));
    tap('piece-'+i);
    tap('join');
    assert.equal(state.errors,1);
    assert.equal(state.roundDone,false);
    tap('cut-'+t.correct);
    tap('piece-'+i);
    tap('join');
    assert.ok(state.roundDone);
  }
});

test('the folded map opens into four parts and stays in quarters when turned',()=>{
  const {game,tap,state}=setup(quarterQuest.guided[0]);
  tap('fold');tap('fold');tap('open');
  tap('piece-3');
  tap('no');
  tap('yes');
  assert.match(game.board(),/turned"><span class="purple"/);
  game.answer(2);
  assert.equal(state.errors,2);
  game.answer(4);
  tap('join');
  assert.ok(state.roundDone);
});

test('any two different quarters make a half, including separated pieces',()=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    if(i===j)continue;
    const {game,tap,state}=setup(fourPieces.check[0]);
    tap('cut-1');
    tap('piece-'+i);
    game.answer(3);
    tap('piece-'+i);
    game.answer(6);
    tap('join');
    assert.equal(state.roundDone,false);
    tap('piece-'+j);
    game.answer(6);
    tap('join');
    assert.ok(state.roundDone);
  }
});

test('fix uneven sharing before finding a quarter and a half of 12',()=>{
  const {game,tap,state}=setup(fourPieces.check[3]);
  for(let i=0;i<11;i++)tap('plate-'+i%4);
  tap('plate-0');
  game.answer(3);
  assert.match(game.board(),/Undo/);
  tap('undo');
  game.drop({qt:'give'},'3');
  game.answer(3);
  game.answer(3);
  assert.equal(state.errors,2);
  assert.equal(state.roundDone,false);
  game.answer(6);
  assert.ok(state.roundDone);
});

test('recognise the denominator, numerator and fraction name',()=>{
  for(const t of fourPieces.guided.filter(t=>t.kind==='notation')){
    const {tap,state}=setup(t);
    tap('top');tap('bottom');tap('bottom');tap('top');
    tap(t.parts===4?'half':'quarter');
    assert.equal(state.errors,3);
    assert.equal(state.roundDone,false);
    tap(t.parts===4?'quarter':'half');
    assert.ok(state.roundDone);
  }
});

test('a quarter turn advances one corner even when it crosses the top left',()=>{
  for(let start=0;start<4;start++){
    const {tap,state}=setup({kind:'pattern',start});
    tap('piece-'+start);
    assert.equal(state.errors,1);
    tap('piece-'+(start+2)%4);
    assert.ok(state.roundDone);
  }
});

test('the last two lessons keep progress keys and alternate the missed skill',()=>{
  assert.deepEqual([quarterQuest.id,fourPieces.id],['M07-L033','M07-L057']);
  for(const lesson of [quarterQuest,fourPieces])lesson.check.forEach((t,i)=>{
    const retry=lesson.retry[i];
    assert.equal(t.kind,retry.kind);
    assert.equal(Boolean(t.length),Boolean(retry.length));
    assert.notDeepEqual(t,retry);
  });
});
