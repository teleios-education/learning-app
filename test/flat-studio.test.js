import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { m13Outline, m13 } from '../src/curriculum/grade-1-maths/m13.js';
import { fits, gridGoal } from '../src/features/lesson/activities/flat-studio.js';

const [studio,station]=m13;
test('M13 preserves released IDs and follows the complete workbook sequence',()=>{
  assert.deepEqual(m13Outline.map(l=>l.id.slice(4)),['L072','L115','L116','L091','L073','L117','L118']);
  assert.deepEqual(m13.map(l=>l.id),['M13-L072','M13-L115','M13-L116','M13-L091','M13-L073', 'M13-L117', 'M13-L118']);
  const sql=readFileSync(new URL('../supabase/migrations/20261229000500_grade_one_shape_sorting.sql',import.meta.url),'utf8');
  assert.match(sql,/\('grade-1-maths', 'M13-L115'\)/);
});
test('Shape checks cover all four shapes and preserve the missed skill',()=>{
  const models=studio.check.filter(t=>t.kind==='name');
  assert.equal(new Set(models.map(t=>t.shape)).size,4);
  for(const l of [studio,station])l.check.forEach((q,i)=>{
    const retry=l.retry[i];
    assert.equal(q.kind,retry.kind);
    assert.equal(q.rule,retry.rule);
    if(q.kind==='name')assert.equal(retry.shape,q.shape);
  });
});
test('Sorting always has one matching box, odd piece, grid fit or next shape',()=>{
  for(const t of [...station.guided,...station.check,...station.retry]){
    if(t.kind==='sort'){
      for(const p of t.pieces)assert.equal(t.groups.filter(g=>fits(t,p,g)).length,1);
    }else if(t.pieces){
      const matches=t.pieces.filter(p=>fits(t,p));
      assert.equal(matches.length,t.kind==='cake'?2:1);
      if(t.kind==='grid'){
        const {shape,size}=gridGoal(t);
        assert.equal(matches[0].shape,shape);
        assert.equal(matches[0].size,size);
      }
    }
  }
});
test('Ada needs both clues, even if a piece matches one',()=>{
  const cake=station.check.find(q=>q.kind==='cake');
  assert.deepEqual(cake.pieces.map(p=>fits(cake,p)),[false,true,false,true,false,false]);
});
