import test from 'node:test';
import assert from 'node:assert/strict';
import { countGroups, muffins } from '../src/curriculum/grade-1-maths/group-counting.js';
import { createGroupCounting } from '../src/features/lesson/activities/group-counting.js';

function setup(round,stage='check') {
  const state={stage,round:0,roundDone:false,errors:0};
  const game=createGroupCounting({
    state, task:()=>round, report(){}, error(){state.errors++;},
    finishRound(){state.roundDone=true;}, nearbyChoices:()=>'',
  });
  game.reset();
  return {game,state,tap:dataset=>game.handle({dataset})};
}

test('the first times sentences keep two plates and change the buttons on each',()=>{
  const {game}=setup(countGroups.guided[0],'guided');
  for(const n of [1,2,3]){
    const scene='plates'+n;
    assert.ok(countGroups.teaching.some(step=>step.scene===scene));
    const picture=game.teachingArt(scene);
    assert.equal(picture.match(/class="gc-plate"/g).length,2);
    assert.equal(picture.match(/<i>/g).length,2*n);
    assert.ok(picture.includes('2 × '+n+' = '+2*n));
  }
});

test('counting in groups requires the right sum and total',()=>{
  for(const round of [...countGroups.check,...countGroups.retry].filter(t=>t.item!=='button')) {
    const {game,state,tap}=setup(round);
    const {groups,size}=round;
    if(groups>1){
      tap({sum:String(size)});
      game.answer(groups*size);
      assert.equal(state.roundDone,false);
      assert.equal(state.errors,1);
      tap({sum:Array(groups).fill(size).join(' + ')});
    }
    game.answer(groups*size-1);
    assert.equal(state.roundDone,false);
    game.answer(groups*size);
    assert.equal(state.roundDone,true);
  }
});

test('one button per bag, even when dropping twice in the same bag',()=>{
  const {game,state,tap}=setup(countGroups.check[3]);
  game.answer(9);
  for(let i=0;i<8;i++) game.drop({button:''},String(i));
  game.drop({button:''},'0');
  game.answer(9);
  assert.equal(state.roundDone,false);
  tap({bag:'8'});
  game.answer(9);
  assert.equal(state.roundDone,true);
});

test('keep correct dot rows and verify both dimensions after the turn',()=>{
  for(const round of [...muffins.check,...muffins.retry]){
    const {game,state,tap}=setup(round);
    const {groups:g,size:s}=round;
    for(let i=0;i<g;i++) tap({end:String(i?s:s-1)});
    tap({check:''});
    assert.match(game.board(),new RegExp((g-1)+' of '+g+' rows drawn'));
    tap({end:String(s)});
    tap({check:''});
    tap({sum:Array(g).fill(s).join(' + ')});
    game.answer(g*s);
    assert.equal(state.roundDone,false);
    tap({turn:''});
    assert.equal(game.board().match(/class="gc-row /g).length,s);
    assert.equal(game.board().match(/class="gc-dot"/g).length,g*s);
    game.answer(s-1);
    game.answer(s);
    game.answer(g*s+1);
    assert.equal(state.errors,3);
    assert.equal(state.roundDone,false);
    game.answer(g*s);
    assert.equal(state.roundDone,true);
  }
});
