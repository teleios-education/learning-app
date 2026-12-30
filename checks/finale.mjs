import assert from 'node:assert/strict';
import {shop,adventure} from '../src/curriculum/grade-1-maths/finale.js';

export async function checkFinale(page,shot=async()=>{}){
  const tap=id=>page.click('#'+id);
  const act=key=>page.click('[data-action="'+key+'"]');
  const answer=i=>tap('answer-'+i);
  const select=label=>page.getByRole('button',{name:label,exact:true}).click();
  const play=key=>tap('party-'+key);
  const money=n=>tap('shop-'+n);
  async function fit(name){
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);
    await shot(name);
  }
  for(const l of [shop,adventure]){
    if(await page.textContent('#activity-title')!==l.title)await act('next');
    assert.equal(await page.textContent('#activity-title'),l.title);
    for(const [i,s] of l.teaching.entries()){
      if(i)await act('teach-next');
      assert.ok((await page.textContent('#instruction')).includes(s.text));
      await tap('record-demo');
      await fit(s.scene);
    }
    await act('teach-replay');
    for(const s of l.teaching.slice(1))await act('teach-next');
    await act('guided');
    const missed=l===shop?1:5;
    for(const t of [...l.guided,...l.check,l.retry[missed]]){
      const {kind,a,b}=t;
      if(t===l.retry[missed])assert.match(await page.textContent('.card-meta'),/Try another/);
      if(l.check.includes(t))await fit('try-'+kind);
      switch(kind){
        case 'cheaper':await answer(a<b?0:1);break;
        case 'pay':
          await page.dragAndDrop('#shop-10','.fruit-tray');
          if(t===l.check[1]){await money('check');assert.match(await page.textContent('.feedback'),/more/);}
          await money(a+b-10);await money('check');break;
        case 'coins':
          for(const n of a===15?[10,5]:a===20?[10,10]:[20,5])await money(n);
          await money('check');break;
        case 'short':case 'refund':case 'change':
          if(kind!=='change')await select('No');
          await select(kind==='refund'?(b-a)+'k':'₦'+(b-a));
          if(kind==='change')await select('₦'+a+' + ₦'+(b-a)+' = ₦'+b);
          break;
        case 'guests':
          await page.dragAndDrop('#party-ten','.party-drop');
          for(let i=10;i<a;i++)await play('one');
          await play('check');break;
        case 'chairs':
          for(let i=0;i<a/b;i++)await page.press('#party-row','Enter');
          await play('check');await answer(1);break;
        case 'votes':await answer(Number(b>a));await answer(Math.abs(a-b));break;
        case 'flags':await answer(a===b?1:(b-a)/5);break;
        case 'pattern':await page.dragAndDrop('#party-'+a,'.party-drop');break;
        case 'route':
          if(t===l.check[5])await play('left');
          await play(a===1?'right':'left');
          for(let i=0;i<b;i++)await play('move');
          await play('check');break;
        case 'time':await play('hour');await play('half');await play('check');break;
        case 'cake':await answer(a-2);await tap('slice-0');break;
        case 'missing':await answer(b-a);break;
      }
      await fit('done-'+kind);
      if(t===adventure.check[5]){
        await page.reload();
        await act('resume-missions');
        assert.match(await page.textContent('#instruction'),/Set the clock/);
      }else await tap('continue');
    }
    console.log('Passed',l.title);
  }
}
