import test from 'node:test';
import assert from 'node:assert/strict';
import {rollSlide} from '../src/curriculum/grade-1-maths/roll-slide.js';
import {fitsTask,createRollSlide} from '../src/features/lesson/activities/roll-slide.js';
import {scene} from '../src/features/lesson/activities/roll-art.js';

test('An upright tin can support a block. A tin on its side rolls instead.',()=>{
  assert.equal(fitsTask('ramp','side'),true);
  assert.equal(fitsTask('ramp','tin'),false);
  const tower=rollSlide.check[1];
  assert.deepEqual(tower.options.filter(s=>fitsTask(tower.kind,s)),['cube','tin']);
  for(const s of ['ball','pyramid','side'])assert.ok(!fitsTask('tower',s));
  assert.match(scene('ramp','ball',true,'Ball'),/rs-spin/);
  assert.doesNotMatch(scene('ramp','box',true,'Box'),/rs-spin/);
});
test('Every independent skill has guided practice and a changed retry',()=>{
  rollSlide.check.forEach((q,i)=>{
    const retry=rollSlide.retry[i];
    assert.ok(rollSlide.guided.some(g=>g.kind===q.kind));
    assert.equal(q.kind,retry.kind);
    assert.notDeepEqual(q.options,retry.options);
    for(const t of [q,retry]){
      assert.ok(t.options.some(s=>fitsTask(t.kind,s)));
      assert.ok(t.options.some(s=>!fitsTask(t.kind,s)));
    }
  });
});
test('A failed tower shows what happened. Either stable piece can finish the round.',()=>{
  const results=[];
  const game=createRollSlide({state:{roundDone:false},task:()=>rollSlide.check[1],
    finishRound:()=>results.push(true),error:()=>results.push(false)});
  game.reset();
  game.answer(0);
  assert.match(game.board(),/rs-fall/);
  game.answer(1);
  game.reset();
  game.drop({answer:'2'});
  assert.deepEqual(results,[false,true,true]);
});
