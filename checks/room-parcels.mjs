import { checkCapacity } from './capacity.mjs';
import { checkPathsWeight } from './paths-weight.mjs';
import assert from 'node:assert/strict';
import { m09 } from '../src/curriculum/grade-1-maths/m09.js';

export async function checkRoomAndParcels(page) {
  const click = selector => page.click(selector);
  const answer = n => click('#answer-' + n);
  async function learn(lesson) {
    assert.equal(await page.textContent('#activity-title'),lesson.title);
    for (const [i, step] of lesson.teaching.entries()) {
      if (i) await click('[data-action="teach-next"]');
      assert.ok((await page.textContent('#instruction')).includes(step.text));
    }
    await click('[data-action="teach-replay"]');
    for (const step of lesson.teaching.slice(1)) await click('[data-action="teach-next"]');
    await click('[data-action="guided"]');
  }
  const [length, room, , , parcels, challenge] = m09;
  await learn(length);
  for(const t of [...length.guided,...length.check,length.retry[3]]){
    const pick=i=>click('#pick-'+i);
    if(t.kind==='pencils'){
      if(t===length.guided[0]) await page.dragAndDrop('[data-ls="align"]','.ls-align',{targetPosition:{x:4,y:12}});
      else await click('#align');
      for(const size of t.sizes.slice().sort((a,b)=>a-b))await pick(t.sizes.indexOf(size));
    }else if(t.kind==='towers'){
      if(t.find==='same'){
        for(const [i,n] of t.sizes.entries())if(t.sizes.indexOf(n)!==t.sizes.lastIndexOf(n))await pick(i);
      }else await pick(t.sizes.indexOf(Math.min(...t.sizes)));
    }else if(t.kind==='draw'){
      if(t===length.check[3]){await click('#stop-5');await click('#check-line');}
      if(t.goal==='longer') await page.dragAndDrop('.ls-dot','#stop-6');
      else await click('#stop-2');
      await click('#check-line');
    }else{
      await page.dragAndDrop('#plus','[data-basket="tower"]');
      for(let i=0;i<t.size;i++) await page.locator('#plus').press('Enter');
      await click('#check-tower');
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(room);
  for (const task of [...room.guided, ...room.check, room.retry[0]]) {
    if (task.gap || task.overlap) {
      if (task === room.check[0]) await answer(0);
      await answer(task.gap?1:0);
    } else if(task.book){
      await answer(0);
      await answer(1);
    } else {
      const sizes = task.objects.map(o => o[2]);
      for (const [index,size] of sizes.entries()) {
        if (task.spans) await answer(size-1);

        if (!task.ruler) {
          if (!index) await page.dragAndDrop('#lay-room-unit','[data-basket="track"]');
          else await page.locator('#lay-room-unit').press('Enter');
          for (let i=1;i<size;i++) await click('#lay-room-unit');
        }
        await answer(size);
      }
      if (task.compare) {
        const pick = n => click('#room-object-' + sizes.indexOf(n));
        for (const size of sizes.slice().sort((a,b)=>a-b)) await pick(size);
        await click(sizes[0]<sizes[1] ? '#room-less' : '#room-more');
        await click('#room-more');
        await pick(sizes[0]*2);
      }
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await checkPathsWeight(page,learn);
  await click('[data-action="next"]');
  await learn(parcels);
  for (const task of [...parcels.guided,...parcels.check,parcels.retry[0]]) {
    if (task.kind !== 'mass') {
      await answer(task.kind === 'match' ? task.sets.findIndex(set=>set!=='mixed') : task.reason);
      await click('#continue');
      continue;
    }
    const sizes = task.objects.map(o=>o[2]);
    await click('#lab-object-0');
    for (const size of sizes) {
      await page.dragAndDrop('#lab-add','[data-basket="scale"]');
      for (let i=1;i<=size;i++) await click('#lab-add');
      assert.match(await page.textContent('.lab-scale'),/blocks are lower/);
      await click('#lab-remove');
      await answer(size);
    }
    const correct = sizes.indexOf(task.compare==='heavier' ? Math.max(...sizes) : Math.min(...sizes));
    if (task === parcels.check[0]) await click('#lab-object-' + (1-correct));
    await click('#lab-object-' + correct);
    await click('#continue');
  }
  await click('[data-action="next"]');
  await learn(challenge);
  for (const task of [...challenge.guided,...challenge.check,challenge.retry[1]]) {
    const sizes = task.objects.map(o=>o[2]);
    const order = [0,1,2].sort((a,b)=>sizes[a]-sizes[b]);
    if (task.kind === 'read') {
      await answer(0);
      for (const [i,n] of sizes.entries()) {
        if (i===1) await page.locator('#answer-'+n).press('Enter');
        else await page.dragAndDrop('#answer-'+n,'[data-basket="label-'+i+'"]');
      }
    } else if (task.kind === 'pack') {
      await answer(order[0]);
      if (task === challenge.check[1]) {
        await answer(order[2]);
        assert.equal(await page.locator('.weight-bag .weight-ticket').count(),1);
      }
      await page.dragAndDrop('#answer-'+order[1],'[data-basket="bag"]');
      await answer(order[2]);
    } else {
      await answer(task.kind==='why'?task.reason:task.kind==='lightest'?order[0]:order[2]);
    }
    await click('#continue');
  }
  await click('[data-action="next"]');
  await checkCapacity(page,learn);
}
