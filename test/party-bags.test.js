import test from 'node:test';
import assert from 'node:assert/strict';
import { partyBags, divisionStories } from '../src/curriculum/grade-1-maths/party-bags.js';
import { createPartyBags, createDivisionStories } from '../src/features/lesson/activities/party-bags.js';

function setup(factory,t){
  const state={roundDone:false,errors:0};
  const game=factory({task:()=>t,state,report(){},error(){state.errors++;},
    nearbyChoices:()=>'',finishRound(){assert.equal(state.roundDone,false);state.roundDone=true;}});
  game.reset();
  return {game,state,tap:pb=>game.handle({dataset:{pb}})};
}

test('a bag cannot close early or with too many shells',()=>{
  const {game,state,tap}=setup(createPartyBags,partyBags.check[0]);
  game.drop({pb:'add'},'open');
  tap('close');
  for(let i=0;i<5;i++)tap('add');
  tap('close');
  assert.equal(state.errors,2);
  tap('undo');
  tap('close');
  tap('copy');
  tap('copy');
  game.answer(3);
  tap('inside');
  assert.equal(state.errors,3);
  tap('bags');
  game.answer(3);
  assert.equal(state.roundDone,false);
  game.answer(5);
  assert.ok(state.roundDone);
});

test('drawing a ring needs the right number of dots every time',()=>{
  const {game,state,tap}=setup(createPartyBags,partyBags.guided[0]);
  tap('dot-3');
  assert.equal(state.errors,1);
  for(let i=0;i<4;i++)tap('dot-2');
  assert.equal(game.board().match(/pb-ring/g).length,4);
  game.answer(4);
  tap('bags');
  game.answer(2);
  assert.ok(state.roundDone);
});

test('all positive whole groups through 10 with totals up to 40 can be packed',()=>{
  for(let size=1;size<=10;size++)for(let count=1;count<=10 && size*count<=40;count++){
    const {game,state,tap}=setup(createPartyBags,{total:size*count,size,item:'shell'});
    for(let i=0;i<size;i++)tap('add');
    tap('close');
    for(let i=1;i<count;i++)tap('copy');
    game.answer(count);
    tap('bags');
    game.answer(size);
    assert.ok(state.roundDone);
  }
});

test('both stories require the correct picture, quantity and unit, even for one',()=>{
  for(const t of [...divisionStories.guided,...divisionStories.check,...divisionStories.retry]){
    const {game,state,tap}=setup(createDivisionStories,t);
    const share=t.kind==='share';
    assert.match(game.prompt(),share?/Share/:/Pack/);
    tap(share?'bags':'share');
    tap(t.kind);
    game.answer(t.total/t.size+1);
    game.answer(t.total/t.size);
    tap(share?'full':'each');
    assert.equal(state.errors,3);
    assert.equal(state.roundDone,false);
    tap(share?'each':'full');
    assert.ok(state.roundDone);
  }
  divisionStories.check.forEach((t,i)=>{
    const retry=divisionStories.retry[i];
    assert.equal(retry.kind,t.kind);
    assert.notEqual(retry.total,t.total);
    assert.equal(retry.size===1,t.size===1);
    assert.equal(retry.size===retry.total,t.size===t.total);
  });
});
