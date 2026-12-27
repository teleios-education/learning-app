import test from 'node:test';
import assert from 'node:assert/strict';
import { groupStories, fairPicnic } from '../src/curriculum/grade-1-maths/group-stories.js';
import { createGroupStories, createFairPicnic } from '../src/features/lesson/activities/group-stories.js';

function setup(factory, round) {
  const state={stage:'check',errors:0,roundDone:false};
  const game=factory({
    task:()=>round,state,report(){},error(){state.errors++;},nearbyChoices:()=>'',
    finishRound(){assert.equal(state.roundDone,false);state.roundDone=true;},
  });
  game.reset();
  return {game,state,tap:dataset=>game.handle({dataset})};
}

test('the right total cannot replace equal groups and undo keeps previous work',()=>{
  const {game,state,tap}=setup(createGroupStories,groupStories.guided[1]);
  tap({gs:'seed'});
  game.answer(3);
  assert.equal(state.errors,1);
  game.answer(2);
  for(const target of [0,0,1,1,1,1]) tap({target});
  tap({gs:'check'});
  game.answer(6);
  assert.equal(state.errors,2);
  assert.equal(state.roundDone,false);
  tap({gs:'undo'});
  game.drop({gs:'supply'},'0');
  tap({gs:'check'});
  game.answer(6);
  game.answer(6);
  assert.ok(state.roundDone);
});

test('each story setting supports all the make-your-own sums',()=>{
  for(const t of [...groupStories.guided,...groupStories.check,...groupStories.retry].filter(t=>t.kind==='tell')) {
    for(const gs of ['orange','flower','seed']) {
      const {game,state,tap}=setup(createGroupStories,t);
      tap({gs});
      game.answer(t.groups);
      for(let i=0;i<t.size;i++) tap({target:0});
      tap({gs:'copy'});
      tap({gs:'check'});
      game.answer(t.groups*t.size);
      assert.ok(state.roundDone);
    }
  }
});

test('giving out every pear is not enough until all shares are equal',()=>{
  const {game,state,tap}=setup(createFairPicnic,fairPicnic.guided[1]);
  for(let i=0;i<3;i++) tap({gs:'round'});
  tap({plate:0});
  tap({plate:0});
  assert.equal(state.errors,1);
  game.answer(4);
  assert.equal(state.roundDone,false);
  game.drop({plate:'0'},'1');
  tap({plate:1});
  assert.match(game.board(),/🐰/);
  game.answer(8);
  assert.equal(state.roundDone,false);
  game.answer(4);
  assert.ok(state.roundDone);
});

test('all picnic challenges require counting one fair share, including fresh retries',()=>{
  for(const t of [...fairPicnic.guided,...fairPicnic.check,...fairPicnic.retry]) {
    const {game,state,tap}=setup(createFairPicnic,t);
    const each=t.total/t.guests;
    if(t.start) {
      tap({plate:t.start.indexOf(each+1)});
      tap({plate:t.start.indexOf(each-1)});
    } else {
      if(t.total>10) {
        game.answer(each-1);
        assert.equal(state.errors,1);
        game.answer(each);
      }
      tap({gs:'round'});
      tap({gs:'undo'});
      for(let i=0;i<each;i++) tap({gs:'round'});
    }
    game.answer(each);
    assert.equal(state.roundDone,false);
    tap({plate:0});
    game.answer(each);
    assert.ok(state.roundDone);
  }
});
