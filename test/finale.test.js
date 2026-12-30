import test from 'node:test';
import assert from 'node:assert/strict';
import {shop,adventure} from '../src/curriculum/grade-1-maths/finale.js';
import {createMarketMission,marketTarget} from '../src/features/lesson/activities/market-mission.js';
import {createPartyMission} from '../src/features/lesson/activities/party-mission.js';

function setup(l,t){
  const wins=[],errors=[];
  const game=(l===shop?createMarketMission:createPartyMission)({
    state:{stage:'check',alternate:l.retry.includes(t),round:[l.check,l.guided,l.retry].find(list=>list.includes(t)).indexOf(t)},task:()=>t,lesson:()=>l,
    report(){},error:msg=>errors.push(msg),finishRound:msg=>wins.push(msg),narration:{stop(){}}
  });
  game.reset();
  const tap=key=>game.handle({dataset:{[l===shop?'shop':'party']:String(key)}});
  return {game,tap,errors,wins};
}

test('Both lesson plans teach every mission before testing and retry the same skill',()=>{
  for(const lesson of [shop,adventure]){
    assert.deepEqual(lesson.guided.map(t=>t.kind),lesson.check.map(t=>t.kind));
    assert.deepEqual(lesson.retry.map(t=>t.kind),lesson.check.map(t=>t.kind));
    for(const [i,t] of lesson.check.entries())assert.notDeepEqual(t,lesson.retry[i]);
  }
  assert.equal(new Set(adventure.check.map(t=>t.kind)).size,9);
});
test('Every exact payment of twenty naira is accepted, including repeated notes',()=>{
  for(const notes of [[20],[5,5,5,5],[10,10],[5,10,5]]){
    const {tap,wins}=setup(shop,shop.check[1]);
    notes.forEach(tap);
    tap('check');
    assert.equal(wins.length,1);
  }
});
test('Kobo payments can be corrected without losing the right coins',()=>{
  const {game,tap,errors,wins}=setup(shop,shop.check[4]);
  game.drop({shop:'10'},'pay');
  tap(20);tap('check');
  assert.equal(errors.length,1);
  assert.equal(wins.length,0);
  tap('undo');tap(5);tap(5);tap('check');
  assert.equal(wins.length,1);
  assert.doesNotMatch(game.board(),/₦/);
});
test('Change stays within the kobo payment limit and the incorrect return needs repair',()=>{
  for(const list of [shop.guided,shop.check,shop.retry]){
    const t=list[5];
    assert.ok(t.b<=10&&list[4].a<=25);
    assert.notEqual(marketTarget(t),t.c);
    const {game,wins,errors}=setup(shop,t);
    game.answer(0);
    assert.equal(errors.length,1);
    game.answer(1);
    assert.equal(wins.length,0);
    const id=game.board().match(new RegExp('data-answer="([0-9])">'+(t.b-t.a)+'k'))[1];
    game.answer(Number(id));
    assert.equal(wins.length,1);
  }
});
test('A turn alone cannot earn the route mission. The parcel must be reached.',()=>{
  const {tap,wins,errors}=setup(adventure,adventure.check[5]);
  tap('left');tap('right');tap('move');tap('check');
  assert.equal(errors.length,2);
  assert.equal(wins.length,0);
  tap('move');tap('check');
  assert.equal(wins.length,1);
});
test('The party clock checks both the hour and the half hour',()=>{
  const {tap,wins,errors}=setup(adventure,adventure.check[6]);
  tap('half');tap('check');
  assert.equal(errors.length,1);
  tap('hour');tap('check');
  assert.equal(wins.length,1);
});
test('Any of four equal quarters can be chosen',()=>{
  for(let i=0;i<4;i++){
    const {game,wins}=setup(adventure,adventure.check[7]);
    game.answer(2);
    assert.equal(wins.length,0);
    game.handle({dataset:{slice:String(i)}});
    assert.equal(wins.length,1);
  }
});
