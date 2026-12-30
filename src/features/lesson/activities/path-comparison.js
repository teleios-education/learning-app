import {panel,choices} from './shape-art.js';
import {caption} from './movement-art.js';

// Match the first marks in each row. Only the extra ones stay bright.
export function pairs(a,b,matched,foot=false){
  const mark=foot?'<svg aria-hidden="true" viewBox="0 0 24 26" width="21" height="24"><g transform="rotate(18 12 13)" fill="currentColor"><ellipse cx="12" cy="21" rx="4" ry="3"/><path d="M8 16C8 12 3 8 7 4C12 -1 19 3 17 10L16 16Z"/></g></svg>':'◔';
  const row=(n,label)=>'<div><b>'+label+'</b>'+Array.from({length:n},(_,i)=>
    '<i class="'+(i<matched?'paired':'')+'">'+mark+'</i>').join('')+'</div>';
  return '<div class="trail-match">'+row(a,foot?'A':'↷')+row(b,foot?'B':'↶')+'</div>';
}

export function createComparison({state,report,error,finishRound,narration}){
  const missed=new Map();
  let questions,wrong;
  const current=()=>questions[0];
  function reset(key,items){
    if(!state.alternate)missed.set(key,new Set());
    wrong=missed.get(key)||new Set();
    questions=state.alternate&&wrong.size?items.filter(q=>wrong.has(q.id)):items;
  }
  function answer(i){
    const q=current();
    narration?.stop();
    if(i!==q.correct){
      wrong.add(q.id);
      return error(q.hint,'answer-'+i);
    }
    if(questions.length===1)return finishRound(q.feedback);
    questions.shift();
    report(q.feedback,'instruction');
  }
  function board(art){
    const q=current();
    return panel(art+(state.roundDone?(q.result?caption(q.result):''):choices(q.options)));
  }
  return {reset,answer,board,prompt:()=>current().prompt,hint:()=>report(current().hint,'hint'),id:()=>current().id};
}
