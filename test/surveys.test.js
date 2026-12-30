import test from 'node:test';
import assert from 'node:assert/strict';
import {m15} from '../src/curriculum/grade-1-maths/m15.js';
import {createSurveyCards} from '../src/features/lesson/activities/survey-cards.js';
import {surveyQuestions} from '../src/features/lesson/activities/survey-questions.js';
import {pictureQuestions} from '../src/features/lesson/activities/picture-questions.js';
import {graphStories} from '../src/features/lesson/activities/graph-stories.js';

function questions(task,guided=false){
  if(task.values)return surveyQuestions(task,guided);
  return ['match','poll'].includes(task.kind)?pictureQuestions(task):graphStories(task);
}

for(const lesson of m15){
  test(lesson.title+' offers valid answers and fresh practice for each assessed skill',()=>{
    for(const task of [...lesson.guided,...lesson.check,...lesson.retry]){
      for(const q of questions(task,lesson.guided.includes(task))){
        assert.ok(q.prompt);
        if(q.edit){
          assert.equal(q.edit.initial.length,q.edit.target.length);
          assert.notDeepEqual(q.edit.initial,q.edit.target);
          assert.ok(q.edit.target.every(n=>Number.isInteger(n)&&n>=0&&n<=10));
        }else{
          assert.equal(new Set(q.options).size,q.options.length,q.key);
          assert.ok(q.options.includes(q.correct),q.prompt);
        }
      }
    }
    for(const [i,t] of lesson.check.entries()){
      const retry=lesson.retry[i];
      assert.notDeepEqual(t,retry);
      const keys=new Set(questions(retry).map(q=>q.key));
      for(const q of questions(t))assert.ok(keys.has(q.key),q.key);
    }
  });
}

function round(lesson){
  const state={stage:'check',alternate:false,roundDone:false};
  const errors=[];
  const game=createSurveyCards({lesson:()=>lesson,state,task:()=>state.alternate?lesson.retry[0]:lesson.check[0],
    report:()=>{},error:hint=>errors.push(hint),finishRound:()=>{state.roundDone=true;}});
  game.reset();
  return {game,state,errors};
}

test('A missed age count gets one fresh count without repeating completed skills',()=>{
  const {game,state,errors}=round(m15[0]);
  for(const q of questions(m15[0].check[0])){
    const i=q.options.indexOf(q.correct);
    if(q.key==='count'&&!errors.length)game.answer((i+1)%q.options.length);
    if(q.groups)game.drop(null,String(i));
    else game.answer(i);
  }
  assert.equal(errors.length,1);
  assert.ok(state.roundDone);
  state.roundDone=false;
  state.alternate=true;
  game.reset();
  const next=questions(m15[0].retry[0]).find(q=>q.key==='count');
  assert.equal(game.prompt(),next.prompt);
  game.answer(next.options.indexOf(next.correct));
  assert.ok(state.roundDone);
});

test('A partial set of dots survives a check and can be completed by tapping',()=>{
  const {game,errors}=round(m15[2]);
  const [first,second]=questions(m15[2].check[0]);
  game.drop(null,'0');
  game.handle({dataset:{picture:'check'}});
  assert.deepEqual(errors,[first.hint]);
  for(let i=1;i<first.edit.target.length;i++)game.handle({dataset:{mark:String(i)}});
  game.handle({dataset:{picture:'check'}});
  assert.equal(game.prompt(),second.prompt);
});
