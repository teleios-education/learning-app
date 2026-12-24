import { sticks } from './stick-street.js';

const teams=['🪁 Kites','🧸 Bears','🚗 Cars'];
const words=['is less than','is equal to','is greater than'];
const symbols=['&lt;','=','&gt;'];
const relation=([a,b])=>1+Math.sign(a-b);
const wrap=body=>'<section class="team-game">'+body+'</section>';
const dots=n=>'<span class="score-dots" aria-hidden="true">'+'<i></i>'.repeat(n)+'</span>';

function groups(pair,spread=false,reverse=false) {
  return '<div class="point-rows">'+pair.map((n,i)=>{
    const team=reverse?1-i:i;
    const picture=n>10?sticks(n):dots(n);
    return '<div class="score-side side-'+team+(spread&&i?' spaced':'')+'"><strong>'+teams[team]+' · '+n+'</strong>'+picture+'</div>';
  }).join('')+'</div>';
}
function sentence([a,b],middle) {
  return '<div class="score-sentence"><b>'+a+'</b><strong data-basket="compare">'+middle+'</strong><b>'+b+'</b></div>';
}
function podium(scores,order,active) {
  return '<div class="score-podium">'+['Least','Middle','Most'].map((name,i)=>
    '<div '+(i===active?'data-basket="place"':'')+'>'+name+'<b>'+(scores[order[i]]??(active===i?'?':'·'))+'</b></div>').join('')+'</div>';
}
function teachingArt(scene) {
  if (scene==='rank') return wrap(podium([2,5,7],[0,1,2]));
  if (scene==='match') return wrap(groups([6,4])+'<strong>6 is more than 4</strong>');
  const pair={greater:[6,4],less:[4,6],same:[6,6],tens:[24,31]}[scene];
  const sign=relation(pair);
  return wrap(groups(pair,scene==='same',scene==='less')+sentence(pair,symbols[sign])+
    '<strong>'+pair[0]+' '+words[sign]+' '+pair[1]+'</strong>');
}

export function createTeamScores({task,state,report,error,finishRound}) {
  let phase,order;
  function reset() {
    order=[];
    phase=task().teams?'least':'words';
  }
  function prompt() {
    if (phase==='least') return 'Which team has the fewest points? Tap it or drag it to Least.';
    if (phase==='most') return 'Which team has the most points? Tap it or drag it to Most.';
    if (phase==='middle') return 'Which score goes between the other two? Put that team in the middle.';
    if (phase==='words') return 'Compare the scores. Choose the words that fit between the numbers.';
    return 'Say the sentence aloud. Tap or drag the matching sign into the gap.';
  }
  const slot=()=>({least:0,most:2,middle:1})[phase];
  function board() {
    const {teams:scores,pair,spread}=task();
    const done=state.roundDone;
    if (scores) {
      const cards=scores.map((n,i)=>'<button class="quiet side-'+i+'" id="team-'+i+'" data-team="'+i+'" data-drag-icon="'+n+'" '+
        (order.includes(i)?'disabled':'')+'>'+teams[i]+dots(n)+'<b>'+n+'</b></button>').join('');
      return wrap('<div class="toy-scores">'+cards+'</div>'+podium(scores,order,done?-1:slot()));
    }
    const sign=relation(pair);
    const reading=phase==='words';
    const options=(reading?words:symbols).map((text,i)=>
      '<button class="quiet" id="compare-'+i+'" data-mode="'+phase+'" data-choice="'+i+'" data-drag-icon="'+text+'" aria-label="'+words[i]+'">'+text+'</button>').join('');
    return wrap(groups(pair,spread)+
      (reading?'':'<strong>'+pair[0]+' '+words[sign]+' '+pair[1]+'</strong>')+
      sentence(pair,done?symbols[sign]:'?')+
      (done?'':'<div class="score-options '+phase+'">'+options+'</div>'));
  }
  function clue() {
    if (phase==='least') return 'Find the smallest score. That team has the fewest points.';
    if (phase==='most') return 'Find the biggest score.';
    if (phase==='middle') return 'Choose the team that is still waiting.';
    const {pair}=task();
    if (phase==='words') {
      if (pair[0]>10) return 'Count the bundles in each row first.';
      return pair[0]===pair[1]?'Count each row. Spreading the dots out does not add any points.':
        'Count the dots in each row. Does the top team have more or fewer points?';
    }
    return pair[0]===pair[1]?'The scores match. Look for two short lines.':'The wide end faces the bigger number. The tip points to the smaller number.';
  }
  function choose(d) {
    if (state.roundDone) return;
    const {teams:scores,pair}=task();
    if (scores) {
      const i=Number(d.team);
      if (!Number.isInteger(i)||order.includes(i)) return;
      const sorted=[...scores].sort((a,b)=>a-b);
      if (scores[i]!==sorted[slot()]) return error(clue(),'team-'+i);
      order[slot()]=i;
      if (phase==='middle') return finishRound('From least to most. '+sorted.join(', ')+'.');
      phase=phase==='least'?'most':'middle';
      return report('','instruction');
    }
    if (d.mode!==phase) return;
    const correct=relation(pair);
    if (Number(d.choice)!==correct) return error(clue(),'compare-'+d.choice);
    if (phase==='words') {
      phase='sign';
      return report('','instruction');
    }
    finishRound(pair[0]+' '+words[correct]+' '+pair[1]+'.');
  }
  function drop(d,target) {
    if (target===(task().teams?'place':'compare')) choose(d);
  }
  return {reset,prompt,teachingArt,board,drop,handle:button=>choose(button.dataset),hint:()=>report(clue(),'hint')};
}
