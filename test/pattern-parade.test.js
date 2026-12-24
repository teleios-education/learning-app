import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';
import { createPatternParade } from '../src/features/lesson/activities/pattern-parade.js';

const lesson=m04.at(-1);
function setup(index) {
  const state={stage:'check',alternate:false,roundDone:false,errors:0};
  const task=()=>lesson[state.alternate?'retry':'check'][index];
  const game=createPatternParade({task,state,visuals:gradeOneMaths.visuals,
    report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  const click=dataset=>game.handle({dataset});
  return {game,state,click,add:(...items)=>items.forEach(paradePiece=>click({paradePiece})),
    check:()=>click({action:'check-parade'}),retry:()=>{state.roundDone=false;state.alternate=true;game.reset();}};
}

test('Pattern Parade accepts all two- or three-shape combinations with at least two distinct shapes',()=>{
  const {options}=lesson.check[1];
  for(const a of options) for(const b of options) for(const c of options) {
    if(a===b&&b===c) continue;
    const {add,check,state}=setup(1);
    add(a,b,c,a,b,c);
    check();
    assert.equal(state.roundDone,false);
    add(a);
    assert.ok(state.roundDone);
    assert.equal(state.errors,0);
  }
});

test('reject a single repeated item and repair only the mismatched slot',()=>{
  const {add,check,state,game,click,retry}=setup(0);
  add('shell','shell');
  assert.equal(state.errors,1);
  add('apple','star','apple');
  check();
  assert.equal(state.errors,2);
  const banner=game.board().split('class="parade-tray"')[0];
  assert.equal(banner.match(/parade-icon/g).length,3);
  assert.equal(banner.match(/aria-label="apple"/g).length,2);
  assert.ok(!banner.includes('aria-label="star"'));
  game.drop({paradePiece:'shell'},'parade');
  click({flag:'3'});
  assert.ok(state.roundDone);
  retry();
  assert.match(game.prompt(),/Choose 2/);
});

test('a missed description gets a fresh finished banner on retry',()=>{
  const {add,check,state,retry,game}=setup(1);
  add('heart','heart','diamond','heart','heart','diamond');
  check();
  add('diamond','heart');
  assert.equal(state.errors,1);
  assert.ok(state.roundDone);
  retry();
  assert.match(game.board(),/parade-blank/);
  add('square');
  assert.ok(state.roundDone);
});

test('count from the specified end and infer the hidden fifth bead',()=>{
  const position=setup(2);
  position.click({flag:'2'});
  assert.equal(position.state.roundDone,false);
  position.click({flag:'7'});
  assert.ok(position.state.roundDone);
  position.retry();
  position.click({flag:'2'});
  assert.ok(position.state.roundDone);
  const bead=setup(3);
  bead.add('red');
  assert.equal(bead.state.errors,1);
  bead.add('blue');
  assert.ok(bead.state.roundDone);
  bead.retry();
  bead.add('red');
  assert.ok(bead.state.roundDone);
});
