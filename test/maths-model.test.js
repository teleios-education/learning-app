import test from 'node:test';
import assert from 'node:assert/strict';
import {modelStories} from '../src/curriculum/grade-1-maths/model-stories.js';
import {createMathsModel,result} from '../src/features/lesson/activities/maths-model.js';

function setup(l,t){
  const errors=[];
  const game=createMathsModel({state:{round:0},lesson:()=>l,task:()=>t,narration:{stop(){}},
    error:text=>errors.push(text),report(){},nearbyChoices:()=>'<b>numbers</b>'});
  game.reset();
  return {game,errors,tap:model=>game.handle({dataset:{model}})};
}

test('Each M16 check has a new story for the same action',()=>{
  for(const l of modelStories)l.check.forEach((t,i)=>{
    assert.equal(t.kind,l.retry[i].kind);
    assert.notDeepEqual([t.a,t.b],[l.retry[i].a,l.retry[i].b]);
    assert.ok(l.guided.some(g=>g.kind===t.kind));
  });
  assert.deepEqual(modelStories[1].check.map(result),[3,3,9,12,5]);
});

test('Comparison pairs all nine and seven objects without applying a sum limit',()=>{
  const l=modelStories[1];
  const {game,tap,errors}=setup(l,l.retry[0]);
  tap('compare');
  for(let i=0;i<7;i++)tap('move');
  tap('check');
  assert.equal(errors.length,0);
  assert.match(game.board(),/numbers/);
});

test('Using every berry unevenly does not pass. Undo and place the last one correctly.',()=>{
  const l=modelStories[1];
  const {game,tap,errors}=setup(l,l.check[1]);
  tap('share');
  for(let i=0;i<11;i++)game.drop({},String(i%4));
  tap('put-0');
  tap('check');
  assert.equal(errors.length,1);
  tap('undo');
  tap('put-3');
  tap('check');
  assert.match(game.board(),/numbers/);
});

test('Both representations are needed and an incorrect jump can be undone',()=>{
  const l=modelStories[0];
  const {tap,game,errors}=setup(l,l.check[0]);
  tap('line');
  tap('back');
  tap('check');
  assert.equal(errors.length,1);
  for(let i=0;i<5;i++)tap('forward');
  tap('check');
  assert.match(game.prompt(),/Add a dot/);
  for(let i=0;i<4;i++)tap('move');
  tap('check');
  assert.match(game.board(),/numbers/);
});
