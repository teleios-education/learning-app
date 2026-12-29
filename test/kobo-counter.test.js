import test from 'node:test';
import assert from 'node:assert/strict';
import {enough,changeCounter} from '../src/curriculum/grade-1-maths/kobo-counter.js';
import {createKoboChange} from '../src/features/lesson/activities/kobo-counter.js';

function play(t){
  const state={roundDone:false,errors:0};
  const game=createKoboChange({task:()=>t,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  assert.equal(game.prompt(),t.prompt);
  const act=action=>game.handle({dataset:{action}});
  return {game,state,act};
}

test('Each wallet has one correct decision and children must also find the gap or spare coins',()=>{
  for(const t of [...enough.guided,...enough.check,...enough.retry].filter(t=>!t.naira)){
    const {game,state,act}=play(t);
    const gap=t.amount-t.price,choice=1+Math.sign(gap);
    game.answer((choice+1)%3);
    assert.equal(state.errors,1);
    game.answer(choice);
    if(gap<0){
      game.drop({answer:1},'tray');
      act('check-coins');
      assert.equal(state.errors,2);
      assert.match(game.board(),/Added · 1k/);
      for(let n=1;n< -gap;n++)game.answer(1);
      act('check-coins');
    }else if(gap>0){
      game.answer(gap===1?2:1);
      assert.equal(state.errors,2);
      game.answer(gap);
    }
    assert.ok(state.roundDone);
  }
});

test('Correct change stays in the tray after an incorrect sum, including zero change',()=>{
  for(const t of [...changeCounter.guided,...changeCounter.check,...changeCounter.retry].filter(t=>!t.naira)){
    const {game,state,act}=play(t);
    const due=t.paid-t.price;
    if(!due)game.answer(1);
    act('check-coins');
    assert.equal(state.errors,1);
    const initial=due?t.offer??0:1;
    for(let i=initial;i>due;i--)act('take-back');
    for(let i=initial;i<due;i++)game.drop({answer:1},'tray');
    act('check-coins');
    assert.match(game.prompt(),/Add the price/);
    const kept=game.board();
    game.answer(t.paid-1);
    assert.equal(state.errors,2);
    assert.equal(game.board(),kept);
    assert.equal(state.roundDone,false);
    game.answer(t.paid);
    assert.ok(state.roundDone);
    assert.match(game.board(),new RegExp(t.price+'k \\+ '+due+'k = '+t.paid+'k'));
  }
});

test('Fresh retry amounts preserve each money skill',()=>{
  for(const lesson of [enough,changeCounter])lesson.check.forEach((t,i)=>{
    const retry=lesson.retry[i];
    assert.notEqual(t.price,retry.price);
    assert.equal(t.kind,retry.kind);
    assert.equal(Math.sign((t.amount??t.paid)-t.price),Math.sign((retry.amount??retry.paid)-retry.price));
  });
});

test('Naira wallets keep correct decisions and distinguish money needed from money left',()=>{
  for(const t of [...enough.guided,...enough.check,...enough.retry].filter(t=>t.naira)){
    const {game,state}=play(t);
    const gap=t.amount-t.price;
    game.answer((Math.sign(gap)+2)%3);
    assert.equal(state.errors,1);
    game.answer(Math.sign(gap)+1);
    if(gap){
      const prompt=game.prompt();
      assert.match(prompt,gap<0?/need more/:/left/);
      game.answer(Math.abs(gap)===5?10:5);
      assert.equal(state.errors,2);
      assert.equal(game.prompt(),prompt);
      game.drop({answer:Math.abs(gap)},'tray');
    }
    assert.ok(state.roundDone);
    assert.doesNotMatch(game.board(),/ng-token/);
  }
});
test('Naira change must balance, with zero for exact payment and credit kept for the right note',()=>{
  for(const t of [...changeCounter.guided,...changeCounter.check,...changeCounter.retry].filter(t=>t.naira)){
    const {game,state}=play(t);
    const due=t.paid-t.price;
    for(const n of [0,5,10].filter(n=>n!==due))game.answer(n);
    assert.equal(state.errors,2);
    game.answer(due);
    const saved=game.board();
    assert.match(saved,new RegExp('₦'+t.price+' \\+ ₦'+due+' = '));
    game.answer(t.paid===10?5:10);
    assert.equal(state.errors,3);
    assert.equal(game.board(),saved);
    game.answer(t.paid);
    assert.ok(state.roundDone);
    assert.doesNotMatch(game.board(),/ng-token/);
  }
});
