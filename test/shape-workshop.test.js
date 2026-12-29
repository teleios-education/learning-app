import test from 'node:test';
import assert from 'node:assert/strict';
import {closeEnough,outline} from '../src/features/lesson/activities/shape-drawing.js';
import {fits} from '../src/features/lesson/activities/shape-builder.js';
import {discover,makeShape} from '../src/curriculum/grade-1-maths/shape-workshop.js';

test('Drawing allows small wobbles, but rejects a missing side and a scribble',()=>{
  for(const name of ['roof','sun','door','wheel','bubble','flag','sign']){
    const {points}=outline(name);
    const lines=points.slice(1).map((p,i)=>[points[i],p]);
    if(points.length>2)lines.push([points.at(-1),points[0]]);
    assert.ok(closeEnough(name,lines.map(line=>line.map(([x,y])=>[x+7,y-4]))),name);
    assert.ok(!closeEnough(name,[]));
    assert.ok(!closeEnough(name,[[[0,0],[290,190]],[[290,190],[0,90]]]));
  }
  assert.ok(!closeEnough('roof',[[[48,145],[150,40]],[[150,40],[252,145]]]));
  assert.ok(!closeEnough('wheel',[[[180,100],[260,100]]]));
});
test('Both diagonals, opposite halves and interchangeable square pieces fit',()=>{
  for(const [layout,a] of [['diagonal',0],['other',1],['halves',0]]){
    assert.ok(fits(layout,a+4,0));
    assert.ok(!fits(layout,a,1));
    assert.ok(fits(layout,a+2,1));
  }
  for(let i=0;i<4;i++)assert.ok(fits('four',i,3-i));
});
test('Each workshop retry changes the example while keeping the skill',()=>{
  for(const lesson of [discover,makeShape])lesson.check.forEach((q,i)=>{
    const retry=lesson.retry[i];
    assert.equal(q.kind,retry.kind);
    assert.equal(q.shape,retry.shape);
    assert.notEqual(q.picture||q.target||q.vehicle||q.layout||q.pieces,retry.picture||retry.target||retry.vehicle||retry.layout||retry.pieces);
  });
});
