import { checkProgress } from './unit-progress.mjs';
import assert from 'node:assert/strict';
import {rollSlide} from '../src/curriculum/grade-1-maths/roll-slide.js';

export async function checkRollSlide(page,alreadyOpen=false,shot=async()=>{}){
  const act=a=>page.click('[data-action="'+a+'"]');
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'phone overflow');
  if(!alreadyOpen)await act('next');
  assert.equal(await page.textContent('#activity-title'),rollSlide.title);
  for(const [i,s] of rollSlide.teaching.entries()){
    if(i)await act('teach-next');
    assert.ok((await page.textContent('#instruction')).includes(s.text));
    await page.click('[data-experiment]');
    await fit();
    await shot('demo-'+s.scene);
    if(s.scene==='tin')await page.click('[data-experiment="2"]');
  }
  await act('teach-replay');
  for(let i=1;i<rollSlide.teaching.length;i++)await act('teach-next');
  await act('guided');
  const rounds=[...rollSlide.guided,...rollSlide.check,rollSlide.retry[0],rollSlide.retry[2]];
  const keys=[1,0,1,1,1,0,0,2,2,1,1,0];
  for(const [i,t] of rounds.entries()){
    assert.equal(await page.textContent('#instruction'),t.prompt);
    await fit();
    if(i>=10)assert.match(await page.textContent('.card-meta'),/Try another/);
    if([4,6,8].includes(i)){
      await page.click('#answer-'+(i===6?1:0));
      assert.equal(await page.locator('#continue').count(),0);
      assert.ok(await page.textContent('.feedback'));
    }
    await shot('round-'+i);
    const target='#answer-'+keys[i];
    if(i===4)await page.dragAndDrop(target,'.rs-drop');
    else if(i===1)await page.press(target,'Enter');
    else await page.click(target);
    if(i===0)await act('rs-again');
    await page.click('#continue');
  }
  await checkProgress(page, 'M13', 7);
  assert.equal(await page.textContent('[data-action=next]'),'Start M14');
}
