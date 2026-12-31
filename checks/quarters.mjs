import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import { quarterQuest,fourPieces } from '../src/curriculum/grade-1-maths/quarters.js';

export async function checkQuarters(page,snap=async()=>{}){
  const tap=key=>page.click('#qt-'+key);
  const number=n=>page.click('#answer-'+n);
  async function learn(lesson){
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for(const [i,t] of lesson.teaching.entries()){
      if(i)await page.click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(t.text));
      await snap('q-'+t.scene);
    }
    await page.click('[data-action="teach-replay"]');
    for(let i=1;i<lesson.teaching.length;i++)await page.click('[data-action="teach-next"]');
    await page.click('[data-action="guided"]');
  }
  async function solve(t){
    if(t.fold){
      await tap('fold');
      await tap('fold');
      await tap('open');
    }
    if(t.kind==='cut'){
      if(!t.fold){
        await snap('cuts-'+t.shape);
        if(t.shape==='paper'&&t.correct===1)await tap('cut-0');
        await tap('cut-'+t.correct);
      }
      await page.press('#qt-piece-2','Enter');
      if(t.shape==='map'){
        await tap('yes');
        await number(4);
      }
      if(t.length){
        await snap('quarter'+t.length);
        await number(t.length/4);
        await tap('piece-3');
        await snap('half'+t.length);
        await number(t.length/2);
      }
      await snap('split-'+t.shape);
      await tap('join');
    }else if(t.kind==='set'){
      await page.dragAndDrop('#qt-give','#qt-plate-0');
      await tap('undo');
      for(let i=0;i<t.count;i++)await tap('plate-'+i%4);
      await snap('set'+t.count);
      if(t.item==='counter'&&t.count===12)await number(2);
      await number(t.count/4);
      await number(t.count/2);
    }else if(t.kind==='notation'){
      await snap('num'+t.parts);
      await tap('bottom');
      await tap('top');
      await tap(t.parts===2?'half':'quarter');
    }else{
      await snap('predict'+t.start);
      await tap('piece-'+(t.start+2)%4);
    }
    await page.click('#continue');
  }
  await learn(quarterQuest);
  for(const t of [...quarterQuest.guided,...quarterQuest.check,quarterQuest.retry[1]])await solve(t);
  await page.click('[data-action="next"]');
  await learn(fourPieces);
  for(const t of [...fourPieces.guided,...fourPieces.check,fourPieces.retry[3]])await solve(t);
  await checkProgress(page, 'M07', 14);
}
