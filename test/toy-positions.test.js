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
    assert.equal(lesson.check.length,keys.length+1);
    lesson.check.forEach((question,i)=>{
      const retry=lesson.retry[i];
      assert.equal(retry.kind,question.kind);
      assert.equal(retry.goal,question.goal);
      assert.equal(retry.side,question.side);
      assert.notDeepEqual(retry,question);
      if(question.parts){
        assert.deepEqual(question.parts.map(p=>p.key),retry.parts.map(p=>p.key));
        for(const p of [...question.parts,...retry.parts])if(p.options){
          assert.equal(new Set(p.options).size,p.options.length);
          assert.ok(p.options.includes(p.answer));
        }
        return;
      }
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

import {createToyCounting} from '../src/features/lesson/activities/toy-counting.js';

test('moving one rabbit changes the groups from 2 and 3 to 3 and 2, keeping five',()=>{
  const t=teddy.check.at(-1);
  assert.deepEqual([t.inside,t.outside,t.delta],[2,3,1]);
  assert.deepEqual([t.parts[0].answer,t.parts[2].answer],[5,5]);
  assert.deepEqual([t.inside+t.delta,t.outside-t.delta],[3,2]);
  assert.equal(t.parts[3].answer,'One changed places.');
});

test('count gaps from zero and compare the two walks',()=>{
  const answers=t=>t.parts.map(p=>p.answer);
  assert.deepEqual(answers(sides.guided.at(-1)),[1,4,'car',3]);
  assert.deepEqual(answers(sides.check.at(-1)),[2,5,'duck',3]);
  assert.deepEqual(answers(sides.retry.at(-1)),[1,3,'train',2]);
});

for(const lesson of [teddy,sides])test(lesson.title+' keeps credit when only one counting prompt was missed',()=>{
  for(const missed of lesson.check.at(-1).parts.filter(p=>p.options)){
    let finished=false,errors=0;
    const state={alternate:false};
    const task=()=>lesson[state.alternate?'retry':'check'].at(-1);
    const game=createToyCounting({task,state,narration:{stop(){}},report(){},error(){errors++;},finishRound(){finished=true;}});
    game.reset();
    for(const p of task().parts){
      if(p===missed)game.answer(p.options.findIndex(x=>x!==p.answer));
      if(p.key==='move')game.shift('outside','inside');
      else game.answer(p.options.indexOf(p.answer));
    }
    assert.ok(finished);
    assert.equal(errors,1);
    state.alternate=true;
    finished=false;
    game.reset();
    const part=task().parts.find(p=>p.key===missed.key);
    assert.equal(game.prompt(),part.prompt);
    game.answer(part.options.indexOf(part.answer));
    assert.ok(finished);
  }
});
