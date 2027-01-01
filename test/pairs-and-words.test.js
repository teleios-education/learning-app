import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { comparePairs, firstWords, speech } from '../src/curriculum/grade-1-maths/pairs-and-words.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { createComparePairs } from '../src/features/lesson/activities/compare-pairs.js';
import { createFirstWords } from '../src/features/lesson/activities/first-words.js';

test('both lessons retain account entries and existing audio mappings', () => {
  const sql = readFileSync(new URL('../supabase/migrations/20261224000100_grade_one_pairs_and_words.sql', import.meta.url), 'utf8');
  for (const lesson of [comparePairs, firstWords]) assert.ok(sql.includes("('grade-1-maths', '" + lesson.id + "')"));
  for (const line of Object.values(speech)) assert.ok(m01Narration[line]?.cedar && m01Narration[line].marin);
});

test('one object per partner, and no completion until the child compares and balances', () => {
  for (const task of [...comparePairs.guided, ...comparePairs.check, ...comparePairs.retry]) {
    if (task.activityType) continue;
    const events = [];
    const play = createComparePairs({ task: () => task, lesson: () => comparePairs, state: {},
      report() {}, error: () => events.push('wrong'), finishRound: () => events.push('done') });
    const click = dataset => play.handle({ dataset });
    play.reset();
    play.drop({ serve: 0 }, 0);
    play.drop({ serve: 1 }, 0);
    play.drop({ serve: 0 }, 1);
    assert.equal((play.board().match(/tea-place paired/g) ?? []).length, 1);
    for (let i = 1; i < Math.min(task.items, task.places); i++) click({ serve: i });
    const answer = task.items === task.places ? 2 : Number(task.question === 'more'
      ? task.items > task.places : task.items < task.places);
    click({ compare: (answer + 1) % 3 });
    assert.deepEqual(events, ['wrong']);
    click({ compare: answer });
    if (answer !== 2) {
      click({ action: 'check-pairs' });
      assert.deepEqual(events, ['wrong', 'wrong']);
      click({ action: task.items < task.places ? 'more' : 'less' });
      click({ action: 'check-pairs' });
    }
    assert.equal(events.at(-1), 'done');
  }
});

test('reading order covers all words once and a retry retains the missed word', () => {
  const state = { stage: 'check', alternate: false, round: 0 };
  let task;
  const game = createFirstWords({ state, lesson: () => firstWords, task: () => task });
  const targets = [];
  for (const [i, t] of firstWords.check.slice(0,5).entries()) {
    state.round = i;
    task = t;
    game.reset();
    targets.push(game.board().match(/label-digit">(\d)/)[1]);
  }
  assert.equal(new Set(targets).size, 5);
  state.alternate = true;
  state.round = 0;
  task = firstWords.retry[3];
  game.reset();
  assert.ok(game.board().includes('label-digit">' + targets[3]));
});

test('fruit comparisons pair the rows after a choice and reverse the answer on retry', async () => {
  const {createCompareRows} = await import('../src/features/lesson/activities/pair-models.js');
  const events=[];
  for (const [round,correct] of [[comparePairs.check[3],1],[comparePairs.retry[3],0]]) {
    const game = createCompareRows({task:()=>round,state:{},error:()=>events.push('miss'),finishRound:()=>events.push('done')});
    game.reset();
    assert.doesNotMatch(game.board(),/fruit-rows aligned/);
    game.handle({dataset:{compare:1-correct}});
    assert.match(game.board(),/fruit-rows aligned/);
    game.handle({dataset:{compare:correct}});
  }
  assert.deepEqual(events,['miss','done','miss','done']);
});

test('party hats need one match per child, even after extra taps', () => {
  const task = comparePairs.check[4];
  const events = [];
  const play = createComparePairs({ task:()=>task, lesson:()=>comparePairs, state:{stage:'check'},
    report(){}, error:text=>events.push(text), finishRound:text=>events.push(text) });
  play.reset();
  for (let i=0;i<3;i++) play.drop({serve:i},i);
  assert.equal(play.prompt(),'Which group has fewer?');
  play.handle({dataset:{compare:1}});
  assert.match(play.board(),/Add a hat/);
  const act = action=>play.handle({dataset:{action}});
  act('more'); act('more'); act('check-pairs');
  assert.match(events[0],/Take 1 hat away/);
  act('less'); act('check-pairs');
  assert.match(events[1],/Every child has a hat/);
});

test('number words keep correct letters and prompt for the missing or swapped ones', () => {
  for (const [word,attempt,gaps,clue] of [
    ['three','tree','h',/h before r/],['three','thre','e',/two e/],
    ['two','tow','wo',/w before o/],['four','for','u',/u before r/],
    ['five','fiv','e',/e at the end/],['one','onee','e',/extra letter/],
  ]) {
    const card = firstWords.cards.find(c=>c.word===word);
    const field = {addEventListener(e,handler){ if(e==='input') this.enter=handler; }};
    const game = createFirstWords({state:{stage:'guided'},lesson:()=>firstWords,task:()=>card,
      activity:{querySelector:s=>s==='#write-word'?field:null}, report(){},error(){}});
    const action = action=>game.handle({dataset:{action}});
    const build = text=>{
      for (const letter of text) {
        const match = game.board().match(new RegExp('data-tile="(\\d+)" data-drag-icon="'+letter+'" >'));
        assert.ok(match);
        game.drop({tile:match[1]},'letters');
      }
    };
    game.reset();
    action('try-word');
    game.answer(card.n);
    build(word);
    game.afterRender();
    field.value=attempt;
    field.enter();
    action('check-word');
    assert.match(game.prompt(),clue);
    action('undo-letter');
    assert.equal(game.board().match(/kept-letter/g)?.length,word.length-gaps.length);
    build(gaps);
    assert.match(game.prompt(),/Copy the word/);
  }
});
