import {panel,actions,button,pick,token,wallet} from './coin-board.js';

const toys=['🧸 Bear','🐰 Rabbit','🐶 Pup','🐱 Cat'];
const coins=n=>[...Array(Math.floor(n/5)).fill('5k'),...Array(n%5).fill('1k')];
const bowls=values=>'<div class="toy-shares">'+values.map((n,i)=>wallet(Array.isArray(n)?n:coins(n),toys[i])).join('')+'</div>';
const pile=values=>values.map(n=>token(n+'k')).join('');
const demos={
  exchange:[bowls([5,5]),'Two equal shares are halves. Each toy gets 5 kobo. Half of 10 kobo is 5 kobo.'],
  quarters:[bowls([2,2,2,2]),'Four equal shares are quarters. Each toy gets 2 kobo. One quarter of 8 kobo is 2 kobo.'],
  fair:[bowls([2,2,2,2]),'Now all four shares are equal!'],
  bundles:['<div class="toy-shares">'+wallet(['10k','10k','5k'],'25k').repeat(2)+'</div>','10 and 10 make 20. Add 5 to make 25. Half of 50 kobo is 25 kobo.'],
};
function teachingArt(s){
  if(s.swap)return panel(wallet(['10k'],'Our pot')+button('exchange','Swap 10k'));
  if(s.quarter)return panel(wallet(Array(8).fill('1k'),'Our pot')+button('quarters','Share'));
  if(s.fix)return panel('<div class="toy-shares"><div class="ng-wallet"><b>🧸 Bear</b><div>'+pile([1,1])+
    '<button class="quiet spare-kobo" data-action="fair" data-drag-icon="1k" aria-label="Give the extra coin to Rabbit">1k</button></div></div>'+
    '<div class="share-rabbit" data-basket="rabbit">'+wallet(['1k'],'🐰 Rabbit')+'</div>'+
    wallet(['1k','1k'],toys[2])+wallet(['1k','1k'],toys[3])+'</div>');
  return panel('<b class="pot-card">50k</b>'+button('bundles','Swap the card'));
}

export function createKoboShares({state,task,report,error,finishRound,activity}){
  let stage,each,kept,seen,dealt;
  function reset(){
    stage=task().kind==='split'?'parts':'bundles';
    each=0;
    dealt=[];
    kept=[];
    seen=[];
  }
  const fraction=()=>task().parts===2?'half':'quarter';
  function prompt(){
    if(stage==='deal')return 'Give each toy the same amount. Tap a coin or drag it to the toys to give one to each toy.';
    if(stage==='value')return 'How much does just one toy get?';
    if(stage==='bundles'&&kept.length)return 'You found 25 kobo. Find the other pile worth 25 kobo.';
    return task().prompt;
  }
  function clue(){
    if(stage==='parts')return 'Two equal shares make halves. Four equal shares make quarters.';
    if(stage==='bundles')return 'Count the money in one pile. Two 10k coins and a 5k coin make 25k.';
    if(stage==='value')return 'Look at the bear’s coins. Count just those coins.';
    return 'Give one coin to every toy each time. Share all the money.';
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(stage==='bundles')return panel('<b class="pot-card">50k</b>'+t.piles.map((values,i)=>{
      if(kept.includes(i))return '<div class="ng-wallet">✓ '+pile(values)+' = 25k</div>';
      if(done)return '';
      return pick(i,t.covered&&!seen.includes(i)?'👛 Open bag '+(i+1):pile(values));
    }).join(''));
    const left=t.total-each*t.parts;
    let body='<b>Whole pot · '+t.total+'k</b>';
    if(stage==='parts')return panel(body+actions([2,3,4].map(n=>pick(n,n+' toys')).join('')));
    body+='<div data-basket="toys">'+bowls(Array(t.parts).fill(dealt))+'</div>';
    if(done){
      const compare=t.total===20&&t.parts===4?'<div class="share-compare">2 toys · 10k each<br>4 toys · 5k each</div>':'';
      return panel(body+'<b>Each toy gets '+each+'k</b>'+compare);
    }
    if(stage==='value'){
      const low=Math.min(each-1,8);
      return panel(body+actions([low,low+1,low+2].map(n=>pick(n,n+'k')).join('')));
    }
    return panel(body+'<b>Left to share · '+left+'k</b>'+actions(
      [1,5].filter(n=>n*t.parts<=left).map(n=>pick(n,token(n+'k')+' each','🪙')).join('')));
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    switch(stage){
      case 'bundles':
        if(!t.piles[n]||kept.includes(n))return;
        if(t.covered&&!seen.includes(n)){
          seen.push(n);
          return report('Count the coins. Choose this pile if it makes 25 kobo.','answer-'+n);
        }
        if(t.piles[n].reduce((a,b)=>a+b,0)!==25)return error(clue(),'answer-'+n);
        kept.push(n);
        if(kept.length===2)return finishRound('Both piles are worth 25 kobo. Each is half of 50 kobo!');
        break;
      case 'parts':
        if(n!==t.parts)return error(clue(),'instruction');
        stage='deal';
        break;
      case 'deal':
        if(![1,5].includes(n)||(each+n)*t.parts>t.total)return;
        dealt.push(n+'k');
        each+=n;
        if(each*t.parts===t.total)stage='value';
        break;
      case 'value':
        if(n!==each)return error(clue(),'instruction');
        return finishRound('One '+fraction()+' of '+t.total+' kobo is '+each+' kobo.'+
          (t.total===20&&t.parts===4?' With two toys each got 10 kobo. With four toys each gets 5.':''));
    }
    report('','instruction');
  }
  function handle(b){
    const demo=demos[b.dataset.action];
    if(!demo)return;
    b.closest('.ng-coins').innerHTML=demo[0]+'<strong role="status">'+demo[1]+'</strong>';
  }
  function drop(source,target){
    if(target==='rabbit'){
      const extra=activity?.querySelector('.spare-kobo');
      if(extra)handle(extra);
      return;
    }
    if(target==='toys'&&stage==='deal')answer(Number(source.answer));
  }
  return {reset,prompt,board,answer,handle,drop,teachingArt,hint:()=>report(clue(),'hint')};
}
