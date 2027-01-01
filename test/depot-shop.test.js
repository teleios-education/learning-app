import test from 'node:test';
import assert from 'node:assert/strict';
import { depot, shop, speech } from '../src/curriculum/grade-1-maths/depot-shop.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createCompareDeliveries, createParcelAddress } from '../src/features/lesson/activities/depot.js';
import { createBundleTen } from '../src/features/lesson/activities/bundle-ten.js';

test('Parcel deliveries start with five of each kind and cover six to nine in both directions', () => {
  for (const rounds of [depot.check, depot.retry]) {
    const totals = [];
    for (const items of rounds.filter(Array.isArray)) {
      for (const kind of new Set(items)) {
        assert.equal(items.slice(0,10).filter(item => item === kind).length,5);
        totals.push(items.filter(item => item === kind).length);
      }
    }
    assert.deepEqual(totals.sort(), [6,7,8,9]);
    assert.deepEqual(rounds.filter(t => t.numbers).map(t => !!t.reverse), [false,true]);
  }
});

test('Tie once, then require the correct stick total and both digits on every independent order', () => {
  assert.equal([...shop.guided,...shop.check,...shop.retry].filter(t => t.tie).length,1);
  assert.deepEqual(shop.check.map(t => t.count).sort(),[10,11,12]);
  for (const [i,t] of shop.check.entries()) {
    assert.equal(t.count,shop.retry[i].count);
    assert.notEqual(t.startLoose,shop.retry[i].startLoose);
    const events = [];
    const game = createBundleTen({ task: () => t, state: {stage:'check'}, lesson: () => shop,
      report() {}, error: () => events.push('retry'), finishRound: () => events.push('done') });
    const tap = action => game.handle({dataset:{action}});
    const digit = (place,n) => game.handle({dataset:{place,digit:String(n)}});
    game.reset();
    if (t.takeAway) tap('left-11');
    if (t.pack) {
      tap('check-sticks');
      game.drop({action:'pack'},'order');
    }
    tap('check-sticks');
    assert.doesNotMatch(game.board(),/data-place/);
    const delta = t.count - 10 - t.startLoose;
    for (let j=0;j<Math.abs(delta);j++) tap(delta > 0 ? 'add-stick' : 'undo-stick');
    tap('check-sticks');
    digit('tens',0);
    digit('ones',0);
    assert.doesNotMatch(game.board(),/data-place="ones"/);
    digit('tens',1);
    digit('ones',(t.count-9)%3);
    assert.deepEqual(events,['retry','retry','retry']);
    digit('ones',t.count-10);
    assert.ok(!events.includes('done'));
    tap('total-'+(t.count===10?11:10));
    assert.deepEqual(events,['retry','retry','retry','retry']);
    tap('total-'+t.count);
    assert.equal(events.at(-1),'done');
  }
});

test('All depot and shop teaching, practice and review lines have both recordings', () => {
  for (const prompt of Object.values(speech)) {
    const tracks = gradeOneMaths.narration[prompt];
    assert.ok(tracks.cedar && tracks.marin, prompt);
  }
});

test('each parcel comparison needs distinct pairs before choosing the larger group', () => {
  for (const task of [depot.guided[1],depot.check[2],depot.retry[2]]) {
    const events=[];
    const game=createCompareDeliveries({task:()=>task,state:{},report(){},error:()=>events.push('miss'),finishRound:text=>events.push(text)});
    game.reset();
    const more=Number(task.bottom[2]>task.top[2]);
    const pairs=Math.min(task.top[2],task.bottom[2]);
    for (let i=0;i<pairs-1;i++) {
      game.drop({action:'pair'},'pair-'+i);
      game.handle({dataset:{pair:String(i)}});
    }
    game.answer(more);
    assert.deepEqual(events,[]);
    game.handle({dataset:{pair:String(pairs-1)}});
    game.answer(1-more);
    game.answer(more);
    assert.equal(events[0],'miss');
    assert.match(events[1],task===depot.guided[1]?/There is 1 extra star\./:/There are 2 extra/);
  }
});

test('wrong houses keep the current load and a retry changes the delivery order', () => {
  const [first,retry]=[depot.check,depot.retry].map(rounds=>rounds.find(t=>t.loads));
  assert.notDeepEqual(first.loads,retry.loads);
  for (const task of [first,retry]) {
    assert.deepEqual([...task.loads].sort(),[6,7,8,9]);
    const events=[];
    const game=createParcelAddress({task:()=>task,state:{},report(){},error:()=>events.push('miss'),finishRound:()=>events.push('done')});
    game.reset();
    game.answer(task.loads[1]);
    for (const n of task.loads) game.answer(n);
    assert.deepEqual(events,['miss','done']);
  }
});

test('guided sticks teach the bundle value, zero, changing ones and all three totals', () => {
  assert.deepEqual(shop.guided.map(t=>t.count),[10,11,12]);
  const actions=[
    ['bundle-sticks','one','ten'],
    ['change-tens','change-ones','add-stick','check-sticks'],
    ['picture-1','picture-2','add-stick','check-sticks'],
  ];
  shop.guided.forEach((task,i)=>{
    let complete=false;
    const game=createBundleTen({task:()=>task,state:{stage:'guided'},lesson:()=>shop,
      report(){},error:()=>assert.fail('Unexpected error'),finishRound(){complete=true;}});
    const tap=action=>game.handle({dataset:{action}});
    game.reset();
    actions[i].forEach(tap);
    assert.match(game.board(),/data-place="tens"/);
    game.handle({dataset:{place:'tens',digit:'1'}});
    game.handle({dataset:{place:'ones',digit:String(i)}});
    if (task.tie) {
      tap('no-bundle');
      assert.match(game.board(),/no-loose/);
      tap('no-loose');
    }
    assert.equal(complete,false);
    tap('total-'+task.count);
    assert.equal(complete,true);
  });
});

test('taking away a stick requires a prediction before the basket changes',()=>{
  const task=shop.check.find(t=>t.takeAway);
  let errors=0;
  const game=createBundleTen({task:()=>task,state:{stage:'check'},lesson:()=>shop,report(){},error(){errors++;}});
  game.reset();
  const tap=action=>game.handle({dataset:{action}});
  tap('left-12');
  tap('undo-stick');
  assert.match(game.board(),/2 loose sticks/);
  assert.equal(errors,1);
  tap('left-11');
  tap('undo-stick');
  tap('check-sticks');
  assert.match(game.board(),/data-place="tens"/);
});
