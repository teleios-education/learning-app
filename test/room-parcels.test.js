import test from 'node:test';
import assert from 'node:assert/strict';
import { m09 } from '../src/curriculum/grade-1-maths/m09.js';
import { createMeasureRoom } from '../src/features/lesson/activities/measure-room.js';
import { createMeasureLab } from '../src/features/lesson/activities/measure-lab.js';

function play(factory, task) {
  const state = {roundDone:false, errors:[]};
  const activity = factory({
    task:()=>task, state, report:()=>{}, nearbyChoices:()=>'<numbers/>',
    error:message=>state.errors.push(message), finishRound:()=>{state.roundDone=true;},
  });
  activity.reset();
  return {activity, state, move:dataset=>activity.handle({dataset})};
}

test('Room and parcel lessons have matching art and fresh same-skill checks', () => {
  for (const [i,factory] of [createMeasureRoom,createMeasureLab].entries()) {
    const lesson = m09[i===0?1:4];
    for (const step of lesson.teaching) assert.match(factory({}).teachingArt(step.scene), /svg|room-ruler/);
    for (const [index,question] of lesson.check.entries()) {
      assert.deepEqual(Object.keys(question), Object.keys(lesson.retry[index]));
      assert.equal(question.compare,lesson.retry[index].compare);
      assert.notDeepEqual(question,lesson.retry[index]);
    }
  }
});

test('A hand span estimate earns no credit until the measured count is recorded', () => {
  const task = m09[1].check.find(t=>t.spans);
  const {activity,state} = play(createMeasureRoom,task);
  activity.answer(4);
  activity.answer(5);
  assert.equal(state.roundDone,false);
  for (let i=0;i<5;i++) activity.drop({action:'lay-room-unit'},'track');
  activity.answer(4);
  assert.equal(state.errors.length,1);
  activity.answer(5);
  assert.equal(state.roundDone,true);
});

test('A guess or an unbalanced parcel cannot earn credit, and adding too much can be undone', () => {
  const {activity,state,move} = play(createMeasureLab,m09[4].check[0]);
  move({labObject:'1'});
  for (const n of [6,2]) {
    activity.answer(n);
    assert.doesNotMatch(activity.board(),/numbers/);
    for (let i=0;i<=n;i++) activity.drop({action:'lab-add'},'scale');
    assert.match(activity.board(),/blocks are lower/);
    move({action:'lab-remove'});
    assert.match(activity.board(),/numbers/);
    activity.answer(n);
  }
  move({labObject:'1'});
  assert.equal(state.roundDone,false);
  assert.equal(state.errors.length,1);
  move({labObject:'0'});
  assert.equal(state.roundDone,true);
});

import { createLongShort } from '../src/features/lesson/activities/long-short.js';
import { m09Outline } from '../src/curriculum/grade-1-maths/m09.js';

test('M09 follows the eight workbook slots while retaining every released ID',()=>{
  assert.deepEqual(m09Outline.map(l=>l.id),['M09-L102','M09-L058','M09-L103','M09-L104','M09-L059','M09-L105','M09-L106','M09-L060']);
  assert.deepEqual(m09Outline.filter(l=>!l.planned).map(l=>l.id),m09.map(l=>l.id));
});

test('Drawing and building accept all valid sizes and reject equal or opposite comparisons',()=>{
  for(const task of [...m09[0].guided,...m09[0].check,...m09[0].retry]){
    if(!['draw','build'].includes(task.kind))continue;
    for(let n=1;n<=(task.kind==='draw'?7:6);n++){
      const {state,move}=play(createLongShort,task);
      if(task.kind==='draw'){
        move({stop:String(n)});
        move({ls:'check-line'});
      }else{
        for(let i=0;i<n;i++)move({ls:'plus'});
        move({ls:'check-tower'});
      }
      assert.equal(state.roundDone,task.goal==='shorter'?n<task.size:n>task.size);
    }
  }
});

test('Equal towers work in either order and incorrect choices keep the first match',()=>{
  for(const pair of [[1,2],[2,1]]){
    const {state,move}=play(createLongShort,m09[0].check[2]);
    move({ls:'pick-'+pair[0]});
    move({ls:'pick-0'});
    assert.equal(state.roundDone,false);
    move({ls:'pick-'+pair[1]});
    assert.equal(state.roundDone,true);
  }
});

test('Guessing which blocks fit is unscored and a correct explanation is required',()=>{
  const {activity,state}=play(createMeasureRoom,m09[1].guided[0]);
  activity.answer(1);
  assert.equal(state.errors.length,0);
  activity.answer(0);
  assert.equal(state.roundDone,false);
  activity.answer(1);
  assert.equal(state.roundDone,true);
});
