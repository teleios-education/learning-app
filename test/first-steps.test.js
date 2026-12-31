import assert from 'node:assert/strict';
import test from 'node:test';
import { m01 } from '../src/curriculum/grade-1-maths/m01.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { createShellCard } from '../src/features/lesson/activities/shell-card.js';
import { createRuleSort, createSpread } from '../src/features/lesson/activities/first-steps.js';

function setup(factory, task) {
  const events = [];
  const activity = factory({
    task: () => task, state: { stage: 'check' },
    report: () => {}, error: () => events.push('wrong'), finishRound: () => events.push('done'),
  });
  activity.reset();
  return { activity, events };
}

test('only unchanged teaching scripts use the existing recordings', () => {
  for (const lesson of m01.slice(0, 2)) {
    for (const step of lesson.teaching) {
      const clip = m01Narration[step.title + '. ' + step.text];
      if (['kind','count','grow','total','move'].includes(step.scene)) assert.equal(clip,undefined);
      else assert.ok(clip);
    }
  }
});

test('same toys change groups by rule and a missed rule has a fresh set', () => {
  const [sort] = m01;
  assert.deepEqual(sort.check.map(r => r.rule), ['kind', 'colour', 'size']);
  for (const [i, task] of sort.check.entries()) {
    assert.deepEqual(task.toys, sort.check[0].toys);
    assert.equal(task.rule, sort.retry[i].rule);
    assert.notDeepEqual(task.toys, sort.retry[i].toys);
    for (const round of [task, sort.retry[i]]) {
      const { activity: a, events } = setup(createRuleSort, round);
      const keys = round.toys.map(toy => toy[round.rule]);
      a.drop({ toy: 0 }, keys.find(key => key !== keys[0]));
      assert.deepEqual(events, ['wrong']);
      assert.equal(a.prompt(),round.prompts['move-'+round.rule]);
      keys.forEach((key, j) => a.drop({ toy: j }, key));
      for (let group = 0; group < 2; group++) {
        assert.ok(m01Narration[a.prompt()]);
        const key = [...new Set(keys)].find(k => a.prompt().includes(k));
        a.answer(5);
        a.answer(keys.filter(k => k === key).length);
      }
      if (round.reason) {
        assert.match(a.prompt(), /Why can/);
        a.answer(0);
        a.answer(1);
        assert.deepEqual(events, Array(5).fill('wrong'));
        a.answer(2);
        assert.equal(events.at(-1),'done');
      } else assert.deepEqual(events, ['wrong', 'wrong', 'wrong', 'done']);
    }
  }
});

test('moving a set preserves its total, repeated touches cannot inflate it', () => {
  for (const round of [m01[1].guided.at(-1), m01[1].check.at(-1), m01[1].retry.at(-1)]) {
    const { activity: a, events } = setup(createSpread, round);
    const mark = i => a.handle({ dataset: { mark: String(i) } });
    mark(0);
    mark(0);
    a.answer(round.count);
    assert.match(a.prompt(), /row/);
    for (let i = 1; i < round.count; i++) mark(i);
    a.answer(round.count);
    assert.match(a.prompt(),/spread out/);
    a.answer(round.count);
    assert.deepEqual(events,[]);
    a.handle({dataset:{predict:'same'}});
    a.answer(round.count - 1);
    mark(0);
    a.answer(round.count);
    assert.deepEqual(events, ['wrong', 'done']);
  }
});

test('make the number on a card using distinct shells and undo extras', () => {
  const match = m01[2];
  for (const stage of [match.guided, match.check, match.retry]) {
    const task = stage.at(-1);
    const { activity, events } = setup(createShellCard, task);
    assert.ok(m01Narration[activity.prompt()]);
    const check = () => activity.handle({ dataset: { action: 'check-shells' } });
    for (let i = 0; i < task.count; i++) activity.drop({ shell: 0 }, 'inside');
    check();
    for (let i = 1; i <= task.count; i++) activity.drop({ shell: i }, 'inside');
    check();
    activity.drop({ shell: task.count }, 'outside');
    check();
    assert.deepEqual(events, ['wrong', 'wrong', 'done']);
  }
});

test('each digit has a demonstration, tracing, independent writing and a matching retry', () => {
  const write = m01[3];
  const digits = [0, 1, 2, 3, 4, 5];
  assert.deepEqual(write.teaching.slice(0, 6).map(t => t.scene), digits);
  assert.deepEqual(write.guided.map(t => t.count), digits);
  assert.deepEqual(write.check.map(t => t.count).sort(), digits);
  for (const [i, task] of write.check.entries()) {
    assert.equal(task.count, write.retry[i].count);
    assert.notEqual(task.treat, write.retry[i].treat);
  }
  for (const prompt of [write.copyPrompt, write.recallPrompt,
    ...m01[2].teaching.filter(t => ['shells','fill'].includes(t.scene)).map(t => t.spoken),
    ...write.teaching.map(t => t.spoken)]) {
    assert.ok(m01Narration[prompt].cedar && m01Narration[prompt].marin);
  }
});

test('guided toy counting introduces three, counts each toy once and lets children recount', () => {
  const task = m01[0].guided[1];
  const errors = [];
  const activity = createRuleSort({
    task:()=>task, state:{stage:'guided'}, report:()=>{},
    choices:()=>'<numbers>', error:text=>errors.push(text), finishRound:()=>{},
  });
  activity.reset();
  task.toys.forEach((toy,i)=>activity.drop({toy:i},toy.colour));
  const touch = i=>activity.handle({dataset:{touchToy:String(i)}});
  touch(0);
  activity.answer(1);
  touch(2);
  touch(2);
  touch(1);
  assert.ok(!activity.board().includes('<numbers>'));
  touch(0);
  assert.ok(activity.board().includes('<numbers>'));
  activity.answer(2);
  assert.equal(errors.length,1);
  assert.ok(!activity.board().includes('<numbers>'));
  assert.match(activity.prompt(),/Tap each toy/);
});

import { createPicnic } from '../src/features/lesson/activities/picnic.js';

function picnicRound(stage,round) {
  const events=[];
  const game=createPicnic({
    task:()=>m01[1][stage][round],state:{stage},choices:()=>'<numbers>',
    report:()=>{},error:message=>events.push(message),finishRound:()=>events.push('done'),
  });
  game.reset();
  return {game,events,tap:dataset=>game.handle({dataset})};
}

test('recount the packed apples only once each before answering again',()=>{
  const {game,tap,events}=picnicRound('guided',0);
  game.drop({count:'1'},'picnic');
  tap({count:'0'});
  game.answer(3);
  assert.match(game.prompt(),/basket once/);
  tap({recount:'0'});
  tap({recount:'0'});
  game.answer(2);
  assert.equal(events.length,1);
  assert.doesNotMatch(game.board(),/<numbers>/);
  tap({recount:'1'});
  assert.match(game.board(),/<numbers>/);
  game.answer(2);
  assert.equal(events.at(-1),'done');
});

test('packing gives a precise clue during practice, and after a second independent mistake',()=>{
  for (const stage of ['guided','check']) {
    const {tap,events,game}=picnicRound(stage,stage==='guided'?1:0);
    const check=()=>tap({action:'check-picnic'});
    for(let i=0;i<2;i++)tap({count:String(i)});
    check();
    assert.equal(events[0].includes('Add 2 more'),stage==='guided');
    for(let i=2;i<5;i++)tap({count:String(i)});
    check();
    assert.match(events[1],/Put 1 back/);
    game.drop({unpack:'2'},'blanket');
    check();
    assert.equal(events[2],'done');
  }
});

test('an incorrect prediction is recorded even if the child counts the spread set correctly',()=>{
  const {activity,events}=setup(createSpread,m01[1].check[2]);
  for(let i=0;i<5;i++)activity.handle({dataset:{mark:String(i)}});
  activity.answer(5);
  activity.handle({dataset:{predict:'more'}});
  activity.answer(5);
  assert.deepEqual(events,['wrong','done']);
});

test('Match numbers models all five numerals and practises scattered dots before the check', () => {
  const match = m01[2];
  assert.deepEqual(match.teaching.map(t => t.scene), ['meet','shells','four','fill']);
  assert.equal(match.guided[1].scatter, true);
  assert.deepEqual(match.guided[1].options, [2,3,5]);
  assert.deepEqual(match.check.map(t => t.count).sort(), [1,2,3,4,5]);
});

test('shell hints give exact help in practice and after a second miss in the check', () => {
  const messages = [];
  const state = { stage: 'check' };
  const game = createShellCard({
    task: () => m01[2].check.at(-1), state, report() {}, error: text => messages.push(text)
  });
  const check = () => game.handle({dataset:{action:'check-shells'}});
  game.reset();
  game.drop({shell:0},'inside');
  check();
  assert.match(messages.pop(), /need more shells/);
  check();
  assert.equal(messages.pop(), 'You have 1 shell. Add 4 more to make 5.');
  game.reset();
  check();
  assert.match(messages.pop(), /need more shells/);
  state.stage = 'guided';
  game.reset();
  for (let i=0; i<6; i++) game.drop({shell:i},'inside');
  check();
  assert.equal(messages.pop(), 'You have 6 shells. Put 1 back to make 5.');
});

test('each writing demonstration ends at the last point of every taught stroke', async () => {
  const { digitStrokes } = await import('../src/curriculum/grade-1-maths/visuals.js');
  const writing = m01[3];
  assert.ok(writing.practiseEachStep);
  assert.deepEqual(writing.teaching.map(t=>t.scene),writing.guided.map(t=>t.count));
  for (const [n,cues] of writing.pencilCues.entries()) {
    for (const [i,points] of digitStrokes[n].entries()) {
      const ends = cues.filter(([stroke])=>stroke===i).map(([,end])=>end);
      assert.equal(ends.at(-1),points.length-1);
      assert.ok(ends.every((end,j)=>end>(ends[j-1]??0)));
    }
  }
});
