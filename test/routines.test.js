import test from 'node:test';
import assert from 'node:assert/strict';
import { m10,m10Outline } from '../src/curriculum/grade-1-maths/m10.js';
import { days,routines,sevenDays } from '../src/curriculum/grade-1-maths/routines.js';
import { createEverydayMaths } from '../src/features/lesson/activities/everyday-maths.js';

function play(task,stage='check'){
  const state={stage,roundDone:false,errors:0};
  const game=createEverydayMaths({state,task:()=>task,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  return {game,state};
}
test('M10 keeps the released identifiers and shows the workbook order',()=>{
  assert.deepEqual(m10Outline.map(t=>t.id.slice(-3)),['061','107','062','063','108','109','064','110']);
  assert.deepEqual(m10Outline.filter(t=>!t.planned).map(t=>t.id),m10.map(t=>t.id));
  for(const lesson of [routines,sevenDays]){
    for(const [i,t] of lesson.check.entries()){
      assert.equal(lesson.retry[i].kind,t.kind);
      assert.equal(lesson.retry[i].steps,t.steps);
      assert.notDeepEqual(lesson.retry[i],t);
    }
  }
});
test('Both order tasks protect placed cards and ignore drops outside the target',()=>{
  for(const t of [routines.check[0],sevenDays.check[0]]){
    const {game,state}=play(t);
    const [first,second,third]=t.order;
    game.drop({answer:third},'outside');
    game.drop({answer:first},'next');
    game.answer(first);
    game.hint();
    assert.equal(state.errors,0);
    game.answer(third);
    assert.equal(state.errors,1);
    assert.ok(!game.board().includes('id="answer-'+first+'"'));
    game.answer(second);
    for(const i of t.order.slice(2))game.answer(i);
    assert.ok(state.roundDone);
    if(!t.story)assert.deepEqual(t.order.map(i=>t.options[i]),days);
  }
});
test('A week is seven moves, with the start at zero and the Sunday boundary counted once',()=>{
  const {game,state}=play(sevenDays.guided[4],'guided');
  game.answer(6);
  assert.match(game.board(),/0 of 7/);
  game.answer(6);
  assert.equal(state.errors,1);
  for(let i=0;i<7;i++){
    assert.equal(state.roundDone,false);
    game.drop({pip:'yes'},'day-'+i);
  }
  assert.ok(state.roundDone);
  assert.match(game.board(),/7<\/b>Sunday/);
});
test('Yesterday, tomorrow and a whole week work from all seven starting days',()=>{
  for(let start=0;start<7;start++)for(const steps of [-1,1,7]){
    const {game,state}=play({kind:'move',start,steps});
    const expected=days.indexOf([...days,...days,...days][7+start+steps]);
    game.answer((expected+1)%7);
    assert.equal(state.errors,1);
    game.answer(expected);
    assert.ok(state.roundDone);
  }
});
test('All four periods and both sides of the break have independent checks',()=>{
  assert.deepEqual(routines.check.slice(1,5).map(t=>t.options[t.right]),['🌅 Morning','☀️ Afternoon','🌇 Evening','🌙 Night']);
  assert.deepEqual(routines.check.slice(5,7).map(t=>t.options[t.right]),['🎨 Art','🎵 Music']);
  for(const t of routines.check.slice(1)){
    const {game,state}=play(t);
    game.answer((t.right+1)%t.options.length);
    assert.equal(state.errors,1);
    assert.equal(state.roundDone,false);
    game.answer(t.right);
    assert.ok(state.roundDone);
  }
});
