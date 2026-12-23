import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { comparePairs, firstWords, speech } from '../src/curriculum/grade-1-maths/pairs-and-words.js';
import { m01Narration } from '../src/curriculum/grade-1-maths/m01-narration.js';
import { createComparePairs } from '../src/features/lesson/activities/compare-pairs.js';
import { createFirstWords } from '../src/features/lesson/activities/first-words.js';

test('both lessons have account entries and full recorded instructions', () => {
  const sql = readFileSync(new URL('../supabase/migrations/20261224000100_grade_one_pairs_and_words.sql', import.meta.url), 'utf8');
  for (const lesson of [comparePairs, firstWords]) assert.ok(sql.includes("('grade-1-maths', '" + lesson.id + "')"));
  for (const line of Object.values(speech)) assert.ok(m01Narration[line]?.cedar && m01Narration[line].marin);
});

test('one object per partner, and no completion until the child compares and balances', () => {
  for (const task of [...comparePairs.guided, ...comparePairs.check, ...comparePairs.retry]) {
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
