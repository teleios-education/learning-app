import assert from 'node:assert/strict';
import { shorterWay, heavyLight } from '../src/curriculum/grade-1-maths/paths-weight.js';
import { pathPoints } from '../src/features/lesson/activities/measure-paths.js';

export async function checkPathsWeight(page,learn){
  const click=selector=>page.click(selector);
  const answer=i=>click('#answer-'+i);
  async function trace(index,task){
    const svg=page.locator('#trace-road');
    await svg.scrollIntoViewIfNeeded();
    const box=await svg.boundingBox();
    for(const [j,[x,y]] of pathPoints(index,task.lengths[index],task.turn).entries()){
      await page.mouse.move(box.x+x*box.width/280,box.y+y*box.height/164,{steps:20});
      if(!j)await page.mouse.down();
    }
    await page.mouse.up();
    await page.waitForSelector('#road-straight');
  }
  await learn(shorterWay);
  for(const task of [...shorterWay.guided,...shorterWay.check,shorterWay.retry[3]]){
    const sizes=task.lengths, sorted=sizes.slice().sort((a,b)=>a-b);
    if(task.kind==='measure'){
      if(task===shorterWay.guided[0])await answer(2);
      for(const [index,n] of sizes.entries()){
        if(task===shorterWay.guided[0])await trace(index,task);
        else await page.locator('#road-follow').press('Enter');
        await click('#road-straight');
        await answer(n);
      }
    }else if(task.kind==='order'){
      for(const n of [...sorted,...sorted.slice().reverse()])await answer(sizes.indexOf(n));
    }else if(task.kind==='home')await answer(sizes.indexOf(sorted[0]));
    else{
      if(task===shorterWay.check[3])await answer(2);
      await answer(sorted[2]-sorted[0]);
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(heavyLight);
  for(const task of [...heavyLight.guided,...heavyLight.check,heavyLight.retry[2]]){
    if(task.explore){
      await answer(0);
      if(task.kind==='heavier'){
        await page.dragAndDrop('#pan-0','[data-basket="pan-1"]');
        await page.dragAndDrop('#pan-1','[data-basket="pan-0"]');
        await answer(0);
        await click('#pan-swap');
      }else await click('#pan-weigh');
    }
    if(task===heavyLight.check[2]){
      await answer(0);
      assert.match(await page.textContent('.feedback'),/same height/);
    }
    await answer(task.heavy===null?2:task.kind==='lighter'?1-task.heavy:task.heavy);
    await click('#continue');
  }
}
