import test from 'node:test';
import assert from 'node:assert/strict';
import {till,wallets} from '../src/curriculum/grade-1-maths/kobo-shop.js';
import {createKoboShop} from '../src/features/lesson/activities/kobo-shop.js';

function play(t){
  const state={roundDone:false,errors:0};
  const game=createKoboShop({task:()=>t,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  const act=action=>game.handle({dataset:{action}});
  return {game,state,act};
}
test('Both lessons teach before practice and retry only the same skill with new examples',()=>{
  for(const l of [till,wallets]){
    const {game}=play(l.check[0]);
    for(const step of l.teaching)assert.ok(game.teachingArt(step.scene).length>30);
    assert.deepEqual(l.check.map(t=>[t.kind,t.goal]),l.retry.map(t=>[t.kind,t.goal]));
    l.check.forEach((t,i)=>assert.notDeepEqual(t,l.retry[i]));
  }
});
test('Pay 25k in every combination of 1k, 5k and 10k play coins',()=>{
  for(let tens=0;tens<=2;tens++)for(let fives=0;fives<=5-2*tens;fives++){
    const {game,state,act}=play(till.check[1]);
    game.answer(20);
    assert.doesNotMatch(game.board(),/check-till/);
    game.answer(25);
    for(const n of [...Array(tens).fill(10),...Array(fives).fill(5),...Array(25-10*tens-5*fives).fill(1)])
      game.drop({answer:n},'till');
    assert.equal(state.roundDone,false);
    act('check-till');
    assert.equal(state.errors,1);
    assert.ok(state.roundDone);
  }
});
test('Fix underpayment and overpayment without losing the price calculation',()=>{
  const {game,state,act}=play(till.retry[1]);
  game.answer(18);
  game.answer(10);act('check-till');
  game.answer(10);act('check-till');
  assert.equal(state.errors,2);
  assert.equal(state.roundDone,false);
  act('undo-payment');
  for(const n of [5,1,1,1])game.answer(n);
  act('check-till');
  assert.ok(state.roundDone);
});
test('Compare value, not coin count, and preserve the first matching wallet',()=>{
  for(const [index,correct] of [[0,1],[2,1]]){
    const {game,state}=play(wallets.check[index]);
    game.answer(2);assert.equal(state.errors,1);
    game.answer(correct);assert.ok(state.roundDone);
  }
  for(const first of [0,2]){
    const {game,state}=play(wallets.check[1]);
    game.answer(first);game.answer(1);
    assert.match(game.board(),/shop-kept/);
    game.answer(2-first);assert.ok(state.roundDone);
  }
});
test('Keep placed prices after mistakes. Counting jumps alone cannot pass the comparison.',()=>{
  const {game,state}=play(wallets.check[3]);
  game.drop({answer:2},'shelf');
  game.answer(1);
  assert.equal(state.errors,1);
  assert.doesNotMatch(game.board(),/answer-2/);
  game.answer(0);game.answer(1);
  assert.ok(state.roundDone);
  const gap=play(wallets.check[4]);
  for(let i=0;i<5;i++)gap.act('shop-jump');
  gap.game.answer(8);
  assert.equal(gap.state.roundDone,false);
  gap.game.answer(5);
  assert.ok(gap.state.roundDone);
});

test('The Money Till accepts every smaller-note payment after a single ₦20',()=>{
  for(const mix of [[10,10],[5,10,5],[5,5,5,5]]){
    const {game,state,act}=play(till.check[2]);
    game.answer(1);
    game.answer(20);
    act('check-till');
    game.answer(20);
    act('check-till');
    assert.equal(state.errors,1);
    act('clear-payment');
    assert.match(game.board(),/First payment · ₦20/);
    for(const n of mix)game.drop({answer:n},'till');
    act('check-till');
    assert.ok(state.roundDone);
  }
});
test('Reordering the same notes does not make a second way to pay',()=>{
  const {game,state,act}=play(till.guided.at(-1));
  for(const pair of [[5,10],[10,5]]){
    for(const n of pair)game.answer(n);
    act('check-till');
  }
  assert.equal(state.errors,1);
  assert.ok(!state.roundDone);
  act('clear-payment');
  for(let i=0;i<3;i++)game.answer(5);
  act('check-till');
  assert.ok(state.roundDone);
});
test('Identify both faces of each large note and retain the correct first match',()=>{
  for(const tasks of [wallets.check,wallets.retry]){
    const notes=tasks.filter(t=>t.kind==='note');
    assert.deepEqual(notes.map(t=>t.value).sort((a,b)=>a-b),[200,500,1000]);
    for(const t of notes){
      const {game,state}=play(t);
      const file='N'+t.value+(t.classic?'_redesigned':'')+'.png';
      assert.ok(game.board().includes(file));
      game.answer(t.choices.indexOf(t.value));
      game.answer((t.faces.indexOf(t.value)+1)%3);
      assert.equal(state.errors,1);
      assert.match(game.prompt(),/other side/);
      game.drop({answer:t.faces.indexOf(t.value)},'notes');
      assert.ok(state.roundDone);
    }
  }
});
