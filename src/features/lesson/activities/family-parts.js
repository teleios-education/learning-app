import { lineCards } from './number-line.js';

const wrap=(kind,body)=>'<section class="first-sums bead-game '+kind+'">'+body+'</section>';
const maths=text=>'<strong class="ten-sum">'+text+'</strong>';
const slot=text=>'<div class="match-drop" data-basket="fact">'+maths(text)+'</div>';
function string(n,label,shade,gone=false) {
  const beads=n===null?'Hidden':n===0?'Empty':'<div class="beads" aria-hidden="true">'+'<i></i>'.repeat(n)+'</div>';
  return `<div class="bead-string ${shade} ${gone?'removed':''}"><b>${label} · ${n??'?'}</b>${beads}</div>`;
}
function pair(a,b,away,swap=false) {
  const strings=[string(a,'Blue','blue',away===a),string(b,'Yellow','yellow',away===b)];
  return '<div class="bead-pair">'+(swap?strings.reverse():strings).join('')+'</div>';
}
const factsList=rows=>'<div class="bead-keys">'+rows.map(row=>'<b>🔑 '+row+'</b>').join('')+'</div>';
function familyArt(scene) {
  const [a,b]=scene==='twenty'?[11,9]:[3,4],w=a+b;
  const rows=[a+' + '+b+' = '+w,b+' + '+a+' = '+w,w+' − '+a+' = '+b,w+' − '+b+' = '+a];
  const away=scene==='blue'?a:scene==='yellow'?b:undefined;
  const index=['add','swap','blue','yellow'].indexOf(scene);
  return wrap('key-lock',pair(a,b,away,scene==='swap')+
    (scene==='beads'?maths('3 + 4 = ?'):factsList(index<0?rows:[rows[index]])));
}

export function createFactKeys({task,state,report,error,finishRound}) {
  let rows,filled,firstAdd,firstTake;
  function reset(){rows=[];filled=[];firstAdd=firstTake=undefined;}
  function prompt(){
    if(state.roundDone) return 'You found all four keys!';
    const adding=rows.length<2;
    if(!filled.length) return [
      'Make a necklace. Choose either group of beads to start adding.',
      'Swap the parts. Which group comes first now?',
      'Take one part away. Choose the whole to start.',
      'Take the other part away. Start with the whole again.',
    ][rows.length];
    if(filled.length===1) return adding?'Add the other group. Choose its number.':
      rows.length===2?'Choose one group to take away.':'This time, take away the other group.';
    return adding?'How many beads are there in all?':'How many beads are left?';
  }
  function board(){
    const [a,b]=task(),w=a+b;
    const art=pair(a,b,rows.length>=2?filled[1]:undefined,rows.length<2&&filled[0]===b);
    if(state.roundDone) return wrap('key-lock',art+factsList(rows));
    const op=rows.length<2?'+':'−';
    const expression=[0,1,2].map(i=>filled[i]??(i===filled.length?'□':'…'));
    return wrap('key-lock','<b>🔒 Key '+(rows.length+1)+' of 4</b>'+art+
      slot(expression[0]+' '+op+' '+expression[1]+' = '+expression[2])+
      lineCards([a,b,w].sort((x,y)=>x-y))+factsList(rows));
  }
  function clue(){
    if(rows.length<2) {
      if(filled.length===2) return 'Count both colours together to find the whole.';
      if(rows.length===1&&!filled.length) return 'Your first sum started with '+firstAdd+'. Start with the other colour.';
      return filled.length?'Choose the other colour. Each group goes in once.':'Start with just the blue beads or just the yellow beads.';
    }
    if(!filled.length) return 'Start with all the beads. Count both colours.';
    if(filled.length===1) return rows.length===3?'You took away '+firstTake+' last time. Take away the other colour now.':'Take away just one colour.';
    return 'Leave out the crossed-out group. Count the beads that stay.';
  }
  function answer(n){
    if(state.roundDone) return;
    const [a,b]=task(),w=a+b,adding=rows.length<2;
    const parts=[a,b];
    const valid=adding
      ? [parts.filter(x=>x!==firstAdd),[w-filled[0]],[w]]
      : [[w],parts.filter(x=>x!==firstTake),[w-filled[1]]];
    if(!valid[filled.length].includes(n)) return error(clue(),'answer-'+n);
    filled.push(n);
    if(filled.length<3) return report('','instruction');
    if(rows.length===0) firstAdd=filled[0];
    if(rows.length===2) firstTake=filled[1];
    rows.push(filled[0]+(adding?' + ':' − ')+filled[1]+' = '+n);
    filled=[];
    if(rows.length===4) return finishRound('Four keys! You used the same three numbers each time.');
    report('Key '+rows.length+' found!','instruction');
  }
  function drop(d,target){if(target==='fact'&&d.answer!==undefined) answer(Number(d.answer));}
  return {reset,prompt,teachingArt:familyArt,board,answer,drop,hint:()=>report(clue(),'hint')};
}

function splitArt(scene){
  const [a,b,lines]={
    ten:[10,6,['10 + 6 = 16']],move:[9,7,['9 + 7 = 16']],empty:[16,0,['16 + 0 = 16']],
    hide:[9,null,['9 + □ = 16']],check:[9,7,['16 − 9 = 7','16 − 7 = 9']],
    mistake:[9,7,['10 + 6 = 16','9 + 7 = 16']],
  }[scene];
  return wrap('flip-card',strings(a,b)+lines.map(maths).join(''));
}
function strings(a,b){
  return '<div class="bead-pair">'+string(a,'First','blue')+string(b,'Next','yellow')+'</div>';
}
function options(n,w,offset) {
  const start=Math.min(Math.max(0,n-offset%3),w-2);
  return lineCards([start,start+1,start+2]);
}

export function createTeenParts({task,state,report,error,finishRound}){
  let phase,part;
  function reset(){
    const t=task();
    phase=t.hidden===undefined?'ten':'find';
    part=t.hidden??10;
  }
  function prompt(){
    const {whole:w}=task();
    if(state.roundDone) return 'You checked your parts!';
    if(phase==='ten') return 'Make '+w+' beads. There are 10 on the first string. How many go on the next string?';
    if(phase==='choose') return 'Split '+w+' a different way. Pick a new number for the first string.';
    if(phase==='find') return 'You have '+part+' beads on the first string. How many more make '+w+'?';
    return 'Take '+part+' away from '+w+'. Which answer is right?';
  }
  function board(){
    const {whole:w,hidden}=task(),other=w-part;
    const set=state.stage==='guided'?'<b>'+(w<=15?'Set 1 · 11 to 15':'Set 2 · 16 to 20')+'</b>':'';
    const previous=phase!=='ten'&&hidden===undefined?'<b>First pair · 10 + '+(w-10)+' = '+w+'</b>':'';
    if(state.roundDone) return wrap('flip-card',previous+strings(part,other)+maths(part+' + '+other+' = '+w)+maths(w+' − '+part+' = '+other));
    if(phase==='choose') {
      const starts=Array.from({length:w+1},(_,i)=>i).filter(i=>i!==10&&i!==w-10);
      return wrap('flip-card',previous+slot('□ + ? = '+w)+lineCards(starts));
    }
    if(phase==='check'){
      const rows=[w+' − '+part+' = '+other,w+' − '+part+' = '+(other===w?other-1:other+1)];
      const order=part%2?[1,0]:[0,1];
      return wrap('flip-card',strings(part,other)+maths(part+' + '+other+' = '+w)+
        '<div class="clue-options">'+order.map(i=>'<button class="quiet" data-proof="'+i+'" id="proof-'+i+'">'+rows[i]+'</button>').join('')+'</div>');
    }
    return wrap('flip-card',(phase==='ten'?set:'')+previous+strings(part,null)+slot(part+' + □ = '+w)+options(other,w,w+part));
  }
  function clue(){
    const {whole:w}=task();
    if(phase==='choose') return 'Use two new parts. Try a number smaller than '+(w-10)+'.';
    if(phase==='check') return 'Cover the first string. Count the beads on the next string.';
    if(part===w) return 'You have all the beads already. Which number means none?';
    return 'Start at '+part+'. Count up to '+w+'. How many steps did you take?';
  }
  function answer(n){
    if(state.roundDone||phase==='check') return;
    const t=task(),w=t.whole;
    if(phase==='choose'){
      if(n===10||n===w-10||!Number.isInteger(n)||n<0||n>w) return error(clue(),'instruction');
      part=n;
      phase='find';
    } else {
      if(n!==w-part) return error(clue(),'answer-'+n);
      if(phase==='ten'){
        phase=t.choose?'choose':'find';
        if(!t.choose) part=t.first;
        return report('10 and '+n+' make '+w+'. Try another pair.','instruction');
      }
      phase='check';
    }
    report('','instruction');
  }
  function handle({dataset:d}){
    if(state.roundDone||phase!=='check'||d.proof===undefined) return;
    if(d.proof!=='0') return error(clue(),'proof-1');
    const {whole:w}=task();
    finishRound(w+' minus '+part+' equals '+(w-part)+'. The parts fit!');
  }
  function drop(d,target){if(target==='fact'&&d.answer!==undefined) answer(Number(d.answer));}
  return {reset,prompt,teachingArt:splitArt,board,answer,handle,drop,hint:()=>report(clue(),'hint')};
}
