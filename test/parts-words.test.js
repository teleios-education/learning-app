import test from 'node:test';
import assert from 'node:assert/strict';
import { parts, seedWords, lines } from '../src/curriculum/grade-1-maths/parts-words.js';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createNumberParts } from '../src/features/lesson/activities/number-parts.js';

test('Each whole from six to ten needs every distinct pair, including both empty parts', () => {
  const rounds = [...parts.guided, ...parts.check].filter(t => t.mode === 'all');
  assert.deepEqual(rounds.map(t => t.total).sort((a,b) => a-b),[6,7,8,9,10]);
  for (const t of rounds) {
    let done = false;
    const game = createNumberParts({task: () => t, state:{}, report() {}, finishRound() { done = true; }});
    game.reset();
    game.drop({piece:'0'},'1');
    game.drop({piece:'1'},'0');
    for (let i=0;i<t.total;i++) {
      assert.equal(done,false);
      game.drop({piece:'0'},'1');
    }
    assert.ok(done);
    assert.equal(game.board().match(/bond-sum/g).length,t.total+1);
  }
});

test('Both matching directions and memory spelling have distinct checks and matching retries', () => {
  for (const skill of ['read','number','spell']) {
    const words = seedWords.check.filter(c => c.skill === skill).map(c => c.word);
    assert.deepEqual(words, skill === 'spell' ? ['six','seven','nine'] : ['six','seven','eight','nine','ten']);
  }
  seedWords.retry.forEach((card,i) => {
    assert.equal(card.word, seedWords.check[i].word);
    assert.equal(card.skill, seedWords.check[i].skill);
    assert.notEqual(card.icon, seedWords.check[i].icon);
  });
  for (const line of Object.values(lines)) {
    const audio = gradeOneMaths.narration[line];
    assert.ok(audio?.cedar && audio?.marin);
  }
});

test('five ordered parts challenges preserve the 45 ways and the four break points', () => {
  const turns = [...parts.guided, ...parts.check];
  assert.deepEqual(turns.filter(t=>t.mode==='all').map(t=>t.total),[6,7,8,9,10]);
  assert.equal(turns.filter(t=>t.mode==='all').reduce((n,t)=>n+t.total+1,0),45);
  assert.deepEqual(turns.filter(t=>t.breakAfter).map(t=>t.total),[6,7,8,9]);
  parts.check.forEach((t,i)=>assert.equal(t.mode,parts.retry[i].mode));
});

test('each story checks the split before hiding the remaining group', () => {
  for (const t of [...parts.check,...parts.retry].filter(t=>t.mode==='story')) {
    const events=[];
    const game=createNumberParts({task:()=>t,state:{},report(){},error:()=>events.push('miss'),
      choices:()=>'',finishRound:()=>events.push('done')});
    game.reset();
    const check=()=>game.handle({dataset:{action:'check-parts'}});
    check();
    game.answer(t.total-t.left);
    assert.deepEqual(events,['miss']);
    for(let i=0;i<t.left;i++) game.drop({piece:'1'},'0');
    check();
    const snapshot=game.practiceSnapshot();
    game.reset();
    game.restorePractice(snapshot);
    assert.match(game.prompt(),/^How many/);
    assert.match(game.board(),/bond-plate covered/);
    game.answer(0);
    assert.match(game.board(),/parts-count/);
    game.answer(t.total-t.left);
    assert.deepEqual(events,['miss','miss','done']);
  }
});

import { letters, clues, repairWord } from '../src/features/lesson/activities/word-studio.js';

test('seed words have spelling cues, traceable letters and targeted repairs', () => {
  for (const {word} of seedWords.cards) {
    assert.ok(clues[word]);
    [...word].forEach((letter,i)=>{
      assert.ok(letters[letter].length);
      const short = word.slice(0,i) + word.slice(i+1);
      const repair = repairWord(word,short);
      assert.deepEqual(repair.slots,[...word].map((_,j)=>j!==i));
    });
  }
});
