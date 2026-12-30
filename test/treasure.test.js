import {shapesDataReviews} from '../src/curriculum/grade-1-maths/shapes-data-reviews.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {robot,treasure,clockNumbers} from '../src/curriculum/grade-1-maths/treasure.js';
import {createClockRobot,stop,correctSweep,quarterCounts} from '../src/features/lesson/activities/clock-robot.js';
import {createTreasureMap,inspectRoute,journey,stepsIn} from '../src/features/lesson/activities/treasure-map.js';

test('clock face distinguishes direction and distance even at the same stop',()=>{
  assert.equal(clockNumbers[stop(1,-3)],6);
  assert.equal(clockNumbers[stop(0,3)],9);
  assert.equal(stop(0,3),stop(0,-1));
  for(const tasks of [robot.guided,robot.check,robot.retry]){
    assert.deepEqual(tasks.filter(t=>t.steps).map(t=>t.steps).sort((a,b)=>a-b),[-4,-3,-2,-1,1,2,3,4]);
    assert.deepEqual(tasks.filter(t=>t.kind==='compare').map(quarterCounts),[[1,3],[2,2]]);
  }
  for(const [i,t] of robot.check.entries()){
    if(t.kind==='compare')continue;
    const moves=Array(Math.abs(t.steps)).fill(Math.sign(t.steps));
    assert.ok(correctSweep(t,moves));
    assert.ok(!correctSweep(t,moves.map(x=>-x)));
    assert.ok(!correctSweep(t,moves.slice(1)));
    assert.equal(robot.retry[i].steps,t.steps);
    assert.notEqual(robot.retry[i].start,t.start);
  }
});
test('all marked paths are safe, turn in place and stop at the right square',()=>{
  for(const t of [...treasure.guided,...treasure.check,...treasure.retry]){
    if(!t.route)continue;
    const path=journey(t,t.route);
    assert.equal(path.length,t.route.length+1);
    assert.equal(path.at(-1).at,t.goal);
    assert.ok(inspectRoute(t,t.route).success);
    for(const [i,card] of [...t.route].entries())assert.equal(path[i].at===path[i+1].at,card!=='F');
    if(t.wrong){
      const {bad}=inspectRoute(t,t.wrong);
      assert.equal(t.wrong[bad],t.route[bad]==='R'?'L':'R');
      const fixed=t.wrong.slice(0,bad)+t.route[bad]+t.wrong.slice(bad+1);
      assert.ok(inspectRoute(t,fixed).success);
    }
  }
});
test('accept different safe routes and return paths, reject the pond and edges',()=>{
  const out=treasure.check[2],home=treasure.check.at(-1);
  for(const path of ['FFFLFF','FFFLFFRR','FFFRRRFF'])assert.ok(inspectRoute(out,path).success);
  for(const path of ['RRFFRFFF','FLFFFLFFF'])assert.ok(inspectRoute(home,path).success);
  assert.equal(inspectRoute(out,'FFLFF').bad,4);
  assert.equal(inspectRoute(out,'FFFF').bad,3);
  assert.equal(inspectRoute(out,'RF').bad,1);
  assert.ok(!inspectRoute(out,'FFF').success);
  assert.ok(inspectRoute(treasure.retry[2],'FFFRFF').success);
  assert.ok(inspectRoute(treasure.retry.at(-1),'RRFFLFFF').success);
});
test('the same chest can be reached two ways and only walking counts',()=>{
  for(const rounds of [treasure.guided,treasure.check,treasure.retry]){
    const [,long,short,compare]=rounds;
    assert.equal(stepsIn(compare.long)-stepsIn(compare.short),2);
    assert.ok(inspectRoute(long,compare.long).success);
    assert.ok(inspectRoute(short,compare.short).success);
    assert.equal(inspectRoute(short,compare.long).count,long.limit);
    assert.equal(inspectRoute(long,compare.short).count,short.limit);
    assert.equal(stepsIn('RRLL'),0);
  }
});

test('review paths avoid water and include both a saving and a tie',()=>{
  const questions=shapesDataReviews[0].slots.flat().filter(q=>q.trailFigure);
  assert.equal(questions.length,2);
  for(const {trailFigure:t,answer} of questions){
    for(const route of [t.short,t.long])assert.ok(inspectRoute(t,route).success);
    const difference=stepsIn(t.long)-stepsIn(t.short);
    assert.equal(answer,difference?String(difference):'Both are equal');
  }
});

function exercise(create,lesson,i){
  const state={stage:'check',alternate:false,roundDone:false};
  const task=()=>state.alternate?lesson.retry[i]:lesson.check[i];
  const game=create({state,task,report(){},error(){},finishRound(){state.roundDone=true;}});
  game.reset();
  return {state,game,retry(){
    assert.ok(state.roundDone);
    state.alternate=true;
    state.roundDone=false;
    game.reset();
  }};
}

test('a prediction mistake keeps credit for making the turn',()=>{
  const {game,state,retry}=exercise(createClockRobot,robot,0);
  game.answer(0);
  game.answer(1);
  game.handle({dataset:{clock:'ccw'}});
  game.handle({dataset:{clock:'check'}});
  retry();
  assert.match(game.prompt(),/Start at 9/);
  game.answer(2);
  assert.ok(state.roundDone);
});

test('retry a missed step count without rebuilding or comparing the paths again',()=>{
  const {game,state,retry}=exercise(createTreasureMap,treasure,3);
  game.answer(0);
  game.answer(1);
  game.answer(0);
  game.answer(2);
  retry();
  assert.match(game.prompt(),/How many steps/);
  game.answer(1);
  assert.ok(state.roundDone);
});
