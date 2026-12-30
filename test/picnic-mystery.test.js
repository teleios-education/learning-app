import test from 'node:test';
import assert from 'node:assert/strict';
import {m16} from '../src/curriculum/grade-1-maths/m16.js';
import {createNumberMystery,mysteryAnswer} from '../src/features/lesson/activities/number-mystery.js';
import {createPicnicMeasure} from '../src/features/lesson/activities/picnic-measure.js';

const [,,mystery,picnic]=m16;
function play(create,t){
  const messages=[],errors=[];
  const game=create({task:()=>t,state:{round:0},error:text=>errors.push(text),report(){},
    finishRound:text=>messages.push(text),narration:{stop(){}}});
  game.reset();
  return {game,messages,errors,tap:pic=>game.handle({dataset:{pic}})};
}

test('Both new lesson plans keep the right skill on each fresh retry',()=>{
  assert.equal(picnic.id,'M16-L079');
  for(const l of [mystery,picnic])l.check.forEach((t,i)=>{
    assert.equal(t.kind,l.retry[i].kind);
    if(t.kind==='cake')assert.equal(t.a,l.retry[i].a);
    assert.notDeepEqual(t,l.retry[i]);
    assert.ok(l.guided.some(g=>g.kind===t.kind));
  });
});
test('Unknown totals, both parts, removed amount, original amount and incorrect bill',()=>{
  assert.deepEqual(mystery.check.map(mysteryAnswer),[12,5,7,5,13,12]);
  const {game,errors,messages}=play(createNumberMystery,mystery.check[5]);
  game.answer(11);
  assert.equal(errors.length,1);
  game.drop({answer:'12'},'box');
  assert.match(messages[0],/7 \+ 5 = 12/);
});
test('Finding the original amount requires checking it forwards',()=>{
  const {game,messages,errors}=play(createNumberMystery,mystery.check[4]);
  game.answer(13);
  assert.equal(messages.length,0);
  game.answer(10);
  assert.equal(errors.length,1);
  game.answer(9);
  assert.match(messages[0],/13 − 4 = 9/);
});
test('An estimate earns no penalty and the mat must be measured and explained',()=>{
  const {game,tap,errors,messages}=play(createPicnicMeasure,picnic.check[0]);
  game.answer(0);
  assert.equal(errors.length,0);
  for(let i=0;i<7;i++)tap('add');
  game.answer(7);game.answer(1);
  assert.equal(messages.length,0);
  game.answer(0);
  assert.equal(messages.length,1);
});
test('Sharing everything unevenly needs correction before counting one share',()=>{
  const {game,tap,errors,messages}=play(createPicnicMeasure,picnic.check[4]);
  for(let i=0;i<11;i++)game.drop({},String(i%4));
  tap('toy-0');tap('check');
  assert.equal(errors.length,1);
  tap('undo');tap('toy-3');tap('check');
  game.answer(12);
  assert.equal(errors.length,2);
  game.answer(3);
  assert.equal(messages.length,1);
});
