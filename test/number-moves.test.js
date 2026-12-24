import test from 'node:test';
import assert from 'node:assert/strict';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';
import { neighbours, bundleMoves } from '../src/curriculum/grade-1-maths/neighbours.js';
import { createNumberMoves } from '../src/features/lesson/activities/number-moves.js';

test('M04 checks both sides of 30 and 69, then three separate moves from 37',()=>{
  assert.deepEqual(m04.slice(0,4).map(l=>l.id),['M04-L087','M04-L012','M04-L013','M04-L088']);
  const results=tasks=>tasks.map(t=>t.start+t.change);
  assert.deepEqual(results(neighbours.check),[29,31,68,70,99]);
  assert.deepEqual(results(bundleMoves.check.slice(0,3)),[36,27,17]);
  for(const lesson of [neighbours,bundleMoves]) {
    lesson.check.forEach((t,i)=>{
      assert.equal(t.change,lesson.retry[i].change);
      assert.notEqual(t.start,lesson.retry[i].start);
    });
  }
});

test('A learner must change the right amount and then find the right number',()=>{
  for(const lesson of [neighbours,bundleMoves]) {
    for(const t of [...lesson.guided,...lesson.check,...lesson.retry]) {
      const state={roundDone:false};
      const game=createNumberMoves({task:()=>t,lesson:()=>lesson,state,
        error(){},report(){},finishRound(){state.roundDone=true;}});
      game.reset();
      const result=t.start+t.change;
      const before=game.board();
      game.drop({move:String(-t.change)},'sticks');
      game.answer(result);
      assert.equal(game.board(),before);
      assert.equal(state.roundDone,false);
      game.drop({move:String(t.change)},'sticks');
      const moved=game.board();
      assert.equal(moved.match(/<i>/g).length,result);
      if(lesson===bundleMoves) assert.ok(moved.includes('id="square-'+result+'"'));
      else assert.ok(moved.includes('id="answer-'+result+'"'));
      game.answer(t.start);
      assert.equal(state.roundDone,false);
      assert.equal(game.board(),moved);
      game.answer(result);
      assert.equal(state.roundDone,true);
    }
  }
});
