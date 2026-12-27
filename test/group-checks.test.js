import test from 'node:test';
import assert from 'node:assert/strict';
import {groupChecks,storyClues} from '../src/curriculum/grade-1-maths/group-checks.js';
import {createGroupChecks,createStoryClues} from '../src/features/lesson/activities/group-checks.js';

function setup(factory,t){
  const state={roundDone:false,errors:0};
  const game=factory({task:()=>t,state,report(){},error(){state.errors++;},
    nearbyChoices:()=>'',finishRound(){assert.equal(state.roundDone,false);state.roundDone=true;}});
  game.reset();
  return {game,state,tap:gcq=>game.handle({dataset:{gcq}})};
}

test('sharing too many apples requires correcting the plan before counting all eight',()=>{
  const {game,state,tap}=setup(createGroupChecks,groupChecks.check[0]);
  game.answer(8);
  game.answer(12);
  game.answer(4);
  tap('check');
  assert.equal(state.errors,2);
  tap('minus');
  tap('check');
  game.answer(2);
  assert.equal(state.roundDone,false);
  game.answer(8);
  assert.ok(state.roundDone);
  assert.match(game.board(),/2 \+ 2 \+ 2 \+ 2 = 8/);
});

test('each division story checks both the missing number and the original total',()=>{
  for(const t of [...groupChecks.guided,...groupChecks.check,...groupChecks.retry]){
    const {game,state,tap}=setup(createGroupChecks,t);
    const each=t.kind==='each';
    const target=each?t.size:t.groups;
    if(t.start){
      const amount=t.start*(each?t.groups:t.size);
      game.answer(amount);
      game.answer(Math.abs(amount-t.total));
    }
    if(t.start>target)tap('minus');
    for(let i=t.start||0;i<target;i++)game.drop({gcq:'plus'},'plan');
    tap('check');
    game.answer(target);
    game.answer(t.total);
    assert.ok(state.roundDone);
    assert.equal(state.errors,0);
    assert.ok(game.board().includes(t.total+' ÷ '+(each?t.groups:t.size)+' = '+target));
  }
});

test('a number alone cannot solve a story and the wrong counting goal gets feedback',()=>{
  for(const t of [...storyClues.guided,...storyClues.check,...storyClues.retry]){
    const {game,state,tap}=setup(createStoryClues,t);
    const answer={each:t.size,groups:t.groups,all:t.total}[t.kind];
    game.answer(answer);
    tap(t.kind==='all'?'each':'all');
    assert.equal(state.errors,1);
    tap(t.kind);
    game.answer(answer);
    assert.equal(state.roundDone,false);
    for(let i=0;i<(t.kind==='each'?t.size:t.groups);i++)tap('make');
    game.answer(answer+1);
    assert.equal(state.errors,2);
    game.answer(answer);
    assert.ok(state.roundDone);
  }
});

test('fresh checks retain the missed skill and change the numbers',()=>{
  for(const lesson of [groupChecks,storyClues])lesson.check.forEach((t,i)=>{
    const retry=lesson.retry[i];
    assert.equal(t.kind,retry.kind);
    assert.equal(Boolean(t.start),Boolean(retry.start));
    assert.notEqual(t.total,retry.total);
  });
});
