import test from 'node:test';
import assert from 'node:assert/strict';
import {shares,market} from '../src/curriculum/grade-1-maths/kobo-market.js';
import {createKoboShares} from '../src/features/lesson/activities/kobo-maths.js';
import {createKoboMarket} from '../src/features/lesson/activities/kobo-market.js';

function play(t){
  const state={roundDone:false,errors:0};
  const factory=['split','bundles'].includes(t.kind)?createKoboShares:createKoboMarket;
  const game=factory({task:()=>t,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  assert.equal(game.prompt(),t.prompt);
  return {...game,state,act:action=>game.handle({dataset:{action}})};
}

test('Building equal shares keeps each coin and requires the value of one share',()=>{
  for(const t of [...shares.guided,...shares.check,...shares.retry].filter(t=>t.kind==='split')){
    const game=play(t);
    game.answer(3);
    game.answer(t.parts);
    for(let i=0;i<t.total/t.parts;i++)game.drop({answer:1},'toys');
    assert.equal(game.board().match(/>1k<\/span>/g).length,t.total);
    game.answer(t.total/t.parts-1);
    assert.equal(game.state.errors,2);
    assert.ok(!game.state.roundDone);
    game.answer(t.total/t.parts);
    assert.ok(game.state.roundDone);
  }
});
test('Two distinct 25k piles are needed and an incorrect choice keeps the first',()=>{
  const game=play(shares.check[2]);
  game.answer(2);game.answer(2);game.answer(0);
  assert.equal(game.state.errors,1);
  assert.match(game.board(),/✓/);
  assert.ok(!game.state.roundDone);
  game.answer(1);
  assert.ok(game.state.roundDone);
});
test('Both ways to spend 7k work in either order, while stories need the two named values',()=>{
  const pair=market.guided.find(t=>t.kind==='pair');
  for(const [a,b] of [[0,2],[2,0],[1,4],[4,1]]){
    const game=play(pair);
    game.answer(a);game.answer(a);game.drop({answer:b},'basket');game.act('check-basket');
    assert.ok(game.state.roundDone);
    const story=play(market.check[3]);
    story.answer(a);story.answer(b);story.act('check-basket');
    assert.equal(story.state.roundDone,[0,2].includes(a));
  }
});
test('Fixing incorrect change keeps the selected purse and checks overpayment too',()=>{
  for(const t of [market.check[1],market.retry[1]]){
    const game=play(t);
    game.answer(8);
    game.drop({answer:t.paid},'pay');
    game.act('test-change');
    game.act('plus-change');game.act('plus-change');game.act('test-change');
    assert.equal(game.state.errors,3);
    assert.equal(game.state.roundDone,false);
    game.act('minus-change');game.act('test-change');
    assert.ok(game.state.roundDone);
  }
});
test('The missing price is the amount spent and retries follow the original skill',()=>{
  for(const lesson of [shares,market])assert.deepEqual(lesson.retry.map(t=>t.kind),lesson.check.map(t=>t.kind));
  for(const t of [market.check[2],market.retry[2]]){
    const game=play(t);
    game.answer(t.left);
    assert.equal(game.state.errors,1);
    game.act('set-aside');game.answer(t.paid-t.left);
    assert.ok(game.state.roundDone);
  }
});

test('Naira receipts accept either order and retain the first item after a mistake',()=>{
  for(const tasks of [market.guided,market.check,market.retry]){
    const t=tasks.find(t=>t.kind==='pack');
    for(const [a,b] of [t.want,[...t.want].reverse()]){
      const game=play(t);
      game.drop({answer:a},'basket');
      game.answer(a);
      game.answer(t.goods.findIndex((_,i)=>!t.want.includes(i)));
      assert.equal(game.state.errors,1);
      assert.ok(!game.state.roundDone);
      game.answer(b);
      assert.ok(game.state.roundDone);
      assert.match(game.board(),/My receipt/);
      assert.match(game.board(),tasks===market.check?/₦15/:/₦10/);
      assert.doesNotMatch(game.board(),/ng-token/);
    }
  }
});

test('Correct naira payment and change are separate skills, with a fresh change-only retry',()=>{
  for(const tasks of [market.guided,market.check,market.retry]){
    const payment=play(tasks.find(t=>t.kind==='payNotes'));
    payment.drop({answer:20},'basket');
    payment.answer(10);
    assert.ok(!payment.state.roundDone);
    payment.answer(20);
    assert.ok(payment.state.roundDone);
    const change=play(tasks.find(t=>t.kind==='checkNotes'));
    const due=tasks===market.check?5:10;
    assert.doesNotMatch(change.board(),/data-basket="pay"|ng-token/);
    change.answer(15-due);
    assert.equal(change.state.errors,1);
    assert.ok(!change.state.roundDone);
    change.drop({answer:due},'change');
    assert.ok(change.state.roundDone);
    assert.match(change.board(),/ = ₦20/);
  }
});
