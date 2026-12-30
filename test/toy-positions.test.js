import test from 'node:test';
import assert from 'node:assert/strict';
import {m14,m14Outline} from '../src/curriculum/grade-1-maths/m14.js';
import {teddy,sides} from '../src/curriculum/grade-1-maths/toy-positions.js';
import {accepts,indexFromEnd} from '../src/features/lesson/activities/toy-positions.js';

test('M14 keeps existing lesson IDs in the six workbook positions',()=>{
  assert.deepEqual(m14Outline.map(l=>l.id),['M14-L119','M14-L120','M14-L074','M14-L121','M14-L075','M14-L122']);
  assert.deepEqual(m14.map(l=>l.id),['M14-L119','M14-L120','M14-L074','M14-L121','M14-L075','M14-L122']);
});

for(const [lesson,keys,retries] of [
  [teddy,[0,0,0,1,1,1,1,1,1],[0,0,0,1,1,1,0,0,0]],
  [sides,[1,1,1,0,0,0,2,2,2],[1,1,1,0,0,0,2,3,3]],
]){
  test(lesson.title+' has a single answer and a fresh retry for each skill',()=>{
    assert.equal(lesson.check.length,keys.length);
    lesson.check.forEach((question,i)=>{
      const retry=lesson.retry[i];
      assert.equal(retry.kind,question.kind);
      assert.equal(retry.goal,question.goal);
      assert.equal(retry.side,question.side);
      assert.notDeepEqual(retry,question);
      for(const [task,key] of [[question,keys[i]],[retry,retries[i]]]){
        const choices=Array.from({length:task.n||(task.kind==='shelf'?3:2)},(_,i)=>i);
        assert.deepEqual(choices.filter(j=>accepts(task,j)),[key]);
      }
    });
  });
}

test('counting the same row of six from opposite ends finds the same toy',()=>{
  assert.equal(indexFromEnd(6,'right',4),2);
  assert.equal(indexFromEnd(6,'left',3),2);
});
