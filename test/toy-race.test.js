import test from 'node:test';
import assert from 'node:assert/strict';
import { m04 } from '../src/curriculum/grade-1-maths/m04.js';
import { scores,race } from '../src/curriculum/grade-1-maths/toy-race.js';
import { createTeamScores } from '../src/features/lesson/activities/team-scores.js';
import { createToyRace,toyLine } from '../src/features/lesson/activities/toy-race.js';

function setup(factory,t) {
  const state={stage:'check',roundDone:false,errors:0};
  const game=factory({task:()=>t,state,report(){},error(){state.errors++;},finishRound(){state.roundDone=true;}});
  game.reset();
  return {game,state,click:dataset=>game.handle({dataset})};
}

test('the toy race follows comparison and keeps both neighbouring IDs',()=>{
  assert.deepEqual(m04.slice(10).map(t=>t.id),['M04-L045','M04-L090','M04-L046']);
  for (const [i,t] of scores.check.entries()) {
    if(t.pair) {
      const [a,b]=scores.retry[i].pair;
      assert.equal(Math.sign(a-b),Math.sign(t.pair[0]-t.pair[1]));
    }
  }
  race.check.forEach((t,i)=>assert.equal(t.from,race.retry[i].from));
});

test('each comparison needs the words first, followed by the matching sign',()=>{
  for (const t of scores.check.slice(1)) {
    const {game,state,click}=setup(createTeamScores,t);
    const choice=1+Math.sign(t.pair[0]-t.pair[1]);
    click({mode:'sign',choice});
    assert.equal(state.roundDone,false);
    click({mode:'words',choice});
    click({mode:'sign',choice:(choice+1)%3});
    assert.equal(state.errors,1);
    assert.match(game.board(),/data-mode="sign"/);
    game.drop({mode:'sign',choice},'compare');
    assert.equal(state.roundDone,true);
  }
});

test('children identify least and most before completing the order',()=>{
  const {game,state,click}=setup(createTeamScores,scores.check[0]);
  click({team:'0'});
  assert.equal(state.errors,1);
  click({team:'1'});
  click({team:'2'});
  assert.equal(state.errors,2);
  click({team:'0'});
  click({team:'2'});
  assert.ok(state.roundDone);
  assert.match(game.board(),/Least<b>3.*Middle<b>6.*Most<b>8/);
});

test('third from right has one winner and uses a different toy from the model',()=>{
  const {game,state,click}=setup(createToyRace,race.check[0]);
  assert.match(toyLine('right'),/aria-label="Frog"[^>]*><span>🐸/);
  assert.match(game.board(),/id="runner-7"[^>]*aria-label="Bear"/);
  click({runner:'2'});
  click({awards:'check'});
  assert.equal(state.errors,1);
  game.drop({dragIcon:'🎗️'},'runner-7');
  assert.equal(game.board().match(/aria-pressed="true"/g).length,1);
  click({awards:'check'});
  assert.ok(state.roundDone);
});

test('any three different toys can have stars and moving an extra star back works',()=>{
  const {game,state,click}=setup(createToyRace,race.check[2]);
  for(const n of [0,0,9]) game.drop({dragIcon:'⭐'},'runner-'+n);
  click({awards:'check'});
  assert.equal(state.errors,1);
  for(const runner of ['4','5']) click({runner});
  click({awards:'check'});
  assert.equal(state.errors,2);
  click({runner:'0'});
  click({awards:'check'});
  assert.ok(state.roundDone);
});
