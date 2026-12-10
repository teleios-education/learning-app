import assert from 'node:assert/strict';
import test from 'node:test';
import { m15 } from '../src/curriculum/grade-2-maths/m15.js';
import { followCommand } from '../src/features/lesson/activities/route-boards.js';
import { shortestRepeat } from '../src/features/lesson/activities/rotated-pattern.js';

test('rotated tiles are distinct and the shortest repeat covers the whole row', () => {
  assert.equal(shortestRepeat(['up','right','square','up','right','square']), 3);
  assert.equal(shortestRepeat(['up','right','up','right','up','left']), 6);
  assert.equal(shortestRepeat(Array(6).fill('up')), 1);
});

test('robot turns in place, does not wrap at a grid edge, and every lesson route reaches its goal', () => {
  assert.deepEqual(followCommand({x:1,y:3,facing:0},{turn:-1}), {x:1,y:3,facing:3});
  assert.equal(followCommand({x:0,y:3,facing:0},{move:'left',steps:1}), null);
  for (const lesson of m15) for (const stage of ['guided','check','retry']) {
    for (const task of lesson[stage].filter(task => task.activityType === 'robot-route')) {
      assert.deepEqual((task.plan ?? task.route).reduce(followCommand, task.start), task.goal);
    }
  }
});
