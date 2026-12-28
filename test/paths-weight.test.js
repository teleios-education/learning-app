import test from 'node:test';
import assert from 'node:assert/strict';
import { shorterWay, heavyLight } from '../src/curriculum/grade-1-maths/paths-weight.js';
import { createPaths, pathPoints } from '../src/features/lesson/activities/measure-paths.js';
import { createPans } from '../src/features/lesson/activities/compare-pans.js';

function run(factory,t,stage='check'){
  const errors=[];
  const state={stage,roundDone:false};
  const game=factory({state,task:()=>t,report:()=>{},error:msg=>errors.push(msg),finishRound:()=>{state.roundDone=true;}});
  game.reset();
  return {game,errors,state};
}

test('Every path is the same length as its straightened string, including diagonals',()=>{
  for(const tasks of [shorterWay.guided,shorterWay.check,shorterWay.retry]){
    const {lengths,turn}=tasks[0];
    for(const [i,n] of lengths.entries()){
      const points=pathPoints(i,n,turn);
      const distance=points.slice(1).reduce((sum,[x,y],j)=>sum+Math.hypot(x-points[j][0],y-points[j][1]),0);
      assert.equal(distance,30*n);
    }
  }
});

test('The shortest path and the extra steps have different answers and retries',()=>{
  for(const tasks of [shorterWay.check,shorterWay.retry]){
    const lengths=tasks[0].lengths;
    const min=Math.min(...lengths);
    const home=run(createPaths,tasks[2]);
    home.game.answer(lengths.indexOf(Math.max(...lengths)));
    assert.equal(home.state.roundDone,false);
    home.game.answer(lengths.indexOf(min));
    assert.equal(home.state.roundDone,true);
    const extra=run(createPaths,tasks[3]);
    extra.game.answer(1);
    assert.equal(extra.state.roundDone,false);
    extra.game.answer(Math.max(...lengths)-min);
    assert.equal(extra.state.roundDone,true);
  }
});

test('Ordering keeps earlier choices after a mistake and requires both directions',()=>{
  const {game,state,errors}=run(createPaths,shorterWay.check[1]);
  game.answer(1);
  game.answer(2);
  assert.equal(errors.length,1);
  for(const i of [0,2,2,0])game.answer(i);
  assert.equal(state.roundDone,false);
  game.answer(1);
  assert.equal(state.roundDone,true);
});

test('A prediction earns no credit. Dragging to reversed pans and swapping uses the actual lower side',()=>{
  const {game,state,errors}=run(createPans,heavyLight.guided[0],'guided');
  game.answer(0);
  assert.equal(errors.length,0);
  game.drop({pan:'1'},'pan-0');
  game.drop({pan:'0'},'pan-0');
  assert.match(game.board(),/Weigh/);
  game.drop({pan:'0'},'pan-1');
  game.answer(0);
  assert.equal(state.roundDone,false);
  game.handle({dataset:{pan:'swap'}});
  game.answer(0);
  assert.equal(errors.length,1);
  game.answer(1);
  assert.equal(state.roundDone,true);
});

test('Left, right and level are evaluated for each weight comparison and its fresh retry',()=>{
  for(const lesson of [shorterWay,heavyLight]){
    for(const [i,t] of lesson.check.entries()){
      assert.equal(t.kind,lesson.retry[i].kind);
      assert.notDeepEqual(t,lesson.retry[i]);
    }
  }
  for(const t of [...heavyLight.check,...heavyLight.retry]){
    const expected=t.heavy===null?2:t.kind==='lighter'?1-t.heavy:t.heavy;
    for(const i of [0,1,2]){
      const {game,state}=run(createPans,t);
      game.answer(i);
      assert.equal(state.roundDone,i===expected);
    }
  }
});
