import test from 'node:test';
import assert from 'node:assert/strict';
import { adventure, mail, m03 } from '../src/curriculum/grade-1-maths/m03.js';
import { createCountingActivities } from '../src/features/lesson/activities/counting.js';
import { createFirstWords } from '../src/features/lesson/activities/first-words.js';

test('Number Line Adventure starts at twenty and counts back one hop at a time past ten', () => {
  const state = {stage:'guided',roundDone:false};
  const task = adventure.guided.find(t=>t.walk);
  const game = createCountingActivities({state,lesson:()=>adventure,task:()=>task,visuals:{},
    report(){},error(){},finishRound(){state.roundDone=true;}});
  game.reset();
  game.answer(18);
  assert.match(game.board(),/id="answer-19"/);
  for (let n=19;n>=9;n--) {
    assert.equal(state.roundDone,false);
    game.drop({answer:n},'next-stone');
  }
  assert.equal(state.roundDone,true);
  for (const t of [...adventure.guided,...adventure.check,...adventure.retry].filter(t=>t.path)) {
    assert.equal(t.count,(t.path[0]+t.path[2])/2);
    assert.ok(t.options.includes(t.count));
  }
});

test('M03 ends with four sets of five addresses and checks spelling without showing the word', () => {
  assert.deepEqual(m03.map(l=>l.id),['M03-L008','M03-L009','M03-L086','M03-L010','M03-L011','M03-L043']);
  assert.deepEqual(mail.guided.map(t=>t.n),Array.from({length:20},(_,i)=>i+1));
  assert.deepEqual(mail.breaks,[5,10,15]);
  assert.deepEqual(mail.check.filter(t=>t.skill==='figure').map(t=>t.n),[19]);
  for (const task of mail.check.filter(t=>t.skill==='spell')) {
    const game = createFirstWords({state:{stage:'check', round:1},lesson:()=>mail,task:()=>task});
    game.reset();
    assert.equal(game.prompt(),'Write '+task.n+' in words.');
    assert.ok(!game.board().includes('label-model'));
  }
});
