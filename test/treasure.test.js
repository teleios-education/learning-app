import test from 'node:test';
import assert from 'node:assert/strict';
import {robot,treasure,clockNumbers} from '../src/curriculum/grade-1-maths/treasure.js';
import {stop,correctSweep} from '../src/features/lesson/activities/clock-robot.js';
import {inspectRoute,journey} from '../src/features/lesson/activities/treasure-map.js';

test('clock face distinguishes direction and distance even at the same stop',()=>{
  assert.equal(clockNumbers[stop(1,-3)],6);
  assert.equal(clockNumbers[stop(0,3)],9);
  assert.equal(stop(0,3),stop(0,-1));
  assert.deepEqual(robot.check.map(t=>t.steps).sort((a,b)=>a-b),[-4,-3,-2,-1,1,2,3,4]);
  for(const [i,t] of robot.check.entries()){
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
      assert.equal(bad,1);
      const fixed=t.wrong.slice(0,bad)+t.route[bad]+t.wrong.slice(bad+1);
      assert.ok(inspectRoute(t,fixed).success);
    }
  }
});
test('accept different safe routes and return paths, reject the pond and edges',()=>{
  const [,,out,home]=treasure.check;
  for(const path of ['FFFLFF','LFFFRFFFRF','FFFLFFRR'])assert.ok(inspectRoute(out,path).success);
  for(const path of ['RRFFRFFF','FLFFFLFFF'])assert.ok(inspectRoute(home,path).success);
  assert.equal(inspectRoute(out,'FFLFF').bad,4);
  assert.equal(inspectRoute(out,'FFFF').bad,3);
  assert.equal(inspectRoute(out,'RF').bad,1);
  assert.ok(!inspectRoute(out,'FFF').success);
  assert.ok(inspectRoute(treasure.retry[2],'FFFLFF').success);
  assert.ok(inspectRoute(treasure.retry[3],'RRFFRFFF').success);
});
