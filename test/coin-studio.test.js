import test from 'node:test';
import assert from 'node:assert/strict';
import {detective,exchanges} from '../src/curriculum/grade-1-maths/coin-studio.js';
import {createCoinStudio,sameTokens} from '../src/features/lesson/activities/coin-studio.js';
import {m11Outline} from '../src/curriculum/grade-1-maths/m11.js';

function play(t){
  const state={roundDone:false,errors:0};
  const game=createCoinStudio({task:()=>t,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  const act=action=>game.handle({dataset:{action}});
  return {state,game,act,pay:tokens=>{tokens.forEach(game.answer);act('check-wallet');}};
}
test('The eight M11 lessons follow the workbook, with stable IDs for earlier progress',()=>{
  assert.deepEqual(m11Outline.map(l=>l.id.slice(-3)),['065','111','066','112','113','067','068','114']);
  assert.equal(m11Outline.filter(l=>l.planned).length,0);
  for(const l of [detective,exchanges]){
    assert.deepEqual(l.check.map(t=>t.kind),l.retry.map(t=>t.kind));
    l.check.forEach((t,i)=>assert.notDeepEqual(t,l.retry[i]));
  }
});
test('Read all five Nigerian coins after turning over hidden values',()=>{
  const tasks=detective.check.filter(t=>t.kind==='identify');
  assert.deepEqual(tasks.map(t=>t.value).sort(),['10k','1k','50k','₦1','₦2']);
  for(const t of tasks){
    const {game,state,act}=play(t);
    const i=t.choices.indexOf(t.value);
    if(t.back){game.answer(i);assert.equal(state.roundDone,false);act('flip-coin');}
    game.answer((i+1)%3);
    assert.equal(state.errors,1);
    game.drop({answer:String(i)},'label');
    assert.equal(state.roundDone,true);
  }
});
test('Tracing on each paper still requires the correct value label',()=>{
  for(const t of detective.check.filter(t=>t.kind==='trace')){
    const {game,state,act}=play(t);
    const i=t.choices.indexOf(t.value);
    game.answer(i);
    assert.equal(state.roundDone,false);
    act('paper-finished');
    game.answer((i+1)%3);
    assert.equal(state.errors,1);
    assert.match(game.board(),/ng-pad blank/);
    game.answer(i);
    assert.ok(state.roundDone);
  }
});
test('Changing order never counts as a new way and Clear keeps the first wallet',()=>{
  const {game,state,act,pay}=play(exchanges.check[0]);
  pay([10,5,5]);
  pay([5,10,5]);
  assert.equal(state.errors,1);
  act('empty-wallet');
  assert.match(game.board(),/First wallet/);
  pay([10,10]);
  assert.ok(state.roundDone);
  assert.ok(sameTokens([1,1,5],[5,1,1]));
});
test('All distinct 20k combinations work and underpayment and overpayment fail',()=>{
  for(let tens=0;tens<=2;tens++)for(let fives=0;fives<=4-2*tens;fives++){
    const {state,pay,act}=play(exchanges.check[0]);
    pay([1]);act('empty-wallet');pay([10,10,1]);act('empty-wallet');
    assert.equal(state.errors,2);
    pay([...Array(tens).fill(10),...Array(fives).fill(5),...Array(20-10*tens-5*fives).fill(1)]);
    pay(tens===2?[5,5,5,5]:[10,10]);
    assert.ok(state.roundDone);
  }
});
test('Naira exchanges distinguish value from token count in both directions',()=>{
  for(const t of [...exchanges.check,...exchanges.retry].filter(t=>t.kind==='swap')){
    const {game,state}=play(t);
    const i=t.choices.findIndex(v=>sameTokens(t.to,v));
    game.answer((i+1)%3);
    assert.equal(state.errors,1);
    game.answer(i);
    assert.ok(state.roundDone);
  }
});

test('A matching label stays earned when the child picks the wrong side',()=>{
  for(const t of [...detective.check,...detective.retry].filter(t=>t.kind==='note')){
    const {game,state}=play(t);
    const label=t.choices.indexOf('₦'+t.value),face=t.faces.indexOf(t.value);
    game.answer((label+1)%t.choices.length);
    game.answer(label);
    game.answer((face+1)%t.faces.length);
    assert.equal(state.errors,2);
    assert.match(game.prompt(),/other side/);
    assert.ok(!state.roundDone);
    game.drop({answer:face},'notes');
    assert.ok(state.roundDone);
  }
});
test('Both faces and the alternate hundred use the correct note value',()=>{
  for(const t of [...exchanges.check,...exchanges.retry].filter(t=>t.kind==='note')){
    const {game,state}=play(t);
    assert.ok(game.board().includes(t.classic?'N100_old.png':t.value===50?'N50.png':'N100_new.png'));
    game.answer(t.choices.indexOf('₦'+t.value));
    assert.ok(state.roundDone);
  }
});
test('Swaps keep the given notes and reject a wrong value before a correction',()=>{
  for(const t of [...exchanges.guided,...exchanges.check,...exchanges.retry].filter(t=>t.kind==='trade')){
    const {game,state,act}=play(t);
    const wrong=t.choices.find(n=>n!==t.required[0]);
    game.answer(wrong);
    act('check-notes');
    assert.equal(state.errors,1);
    assert.ok(!state.roundDone);
    act('undo-note');
    for(const n of t.required)game.drop({answer:n},'notes');
    act('check-notes');
    assert.ok(state.roundDone);
  }
});

test('Trace and label places, traces, lifts and writes on brown paper before white',async()=>{
  const {traceFrame}=await import('../src/features/lesson/activities/trace-and-label.js');
  const stages=[];
  for(let t=0;t<=25000;t+=100){
    const f=traceFrame(t);
    const key=[f.sheet,f.step].join('/');
    if(stages.at(-1)!==key)stages.push(key);
    assert.ok(f.progress>=0&&f.progress<=1);
  }
  assert.deepEqual(stages,['0/0','0/1','0/2','0/3','1/0','1/1','1/2','1/3','1/4']);
  assert.match(traceFrame(25000).caption,/50 kobo/);
});
