import {picture,faces} from './coin-pictures.js';
import {panel,actions,button,pick} from './coin-board.js';

export function note(n,back=false,classic=false){
  const [file,w,h,a,b,x,y,u,v]=faces[classic&&n===100?'classic':classic&&n>=200?'alt'+n:n];
  const style=`background-image:url("./coins/${file}.png");aspect-ratio:${a}/${b};background-size:${w/a*100}% ${h/b*100}%;background-position:${100*(back?u:x)/(w-a)}% ${100*(back?v:y)/(h-b)}%`;
  return `<span class="naira-photo" style='${style}' role="img" aria-label="${back?'Back':'Front'} of ${n} naira note"></span>`;
}
export const stack=values=>'<div class="naira-row">'+values.map(n=>'<span>'+note(n)+'₦'+n+'</span>').join('')+'</div>';
const swaps={10:[5,5],20:[10,10],50:[20,20,10],100:[50,50]};
const label=n=>n===1000?'₦1,000 · 1000 naira':'₦'+n+' · '+n+' naira';
function demoCard(n,back=false,classic=false){
  return `<div class="note-demo" data-value="${n}" data-side="${back?'back':'front'}" data-classic="${classic}">
    ${note(n,back,classic)}<b role="status">${back?'Back':'Front'} · ${label(n)}</b>
    ${actions(button('note-flip','Turn over')+(n>=100?button('note-design','Other design'):''))}</div>`;
}
export function noteTeaching(s){
  const controls=s.notes.length>1?actions(s.notes.map(n=>button('note-view','₦'+n)).join('')):'';
  const compare=s.compare?'<div class="note-compare">'+picture('10k')+' 10k · 10 kobo</div>':'';
  return panel(controls+demoCard(s.notes[0])+compare+(s.exchange?button('note-swap','Swap')+'<div class="note-result" role="status"></div>':''));
}
export function showNote(b){
  const area=b.closest('.ng-coins'),card=area.querySelector('.note-demo');
  const action=b.dataset.action,old=Number(card.dataset.value);
  const n=action==='note-view'?Number(b.textContent.slice(1)):old;
  const compare=area.querySelector('.note-compare');
  if(compare)compare.hidden=n!==10;
  const result=area.querySelector('.note-result');
  if(action==='note-swap'){
    result.innerHTML=stack(swaps[n])+'<b>'+swaps[n].map(v=>'₦'+v).join(' + ')+' = ₦'+n+'</b>';
    return;
  }
  if(result)result.innerHTML='';
  card.outerHTML=demoCard(n,action==='note-flip'&&card.dataset.side==='front',
    action==='note-design'?card.dataset.classic!=='true':n===old&&card.dataset.classic==='true');
}

export function createNoteRound({task,state,report,error,finishRound}){
  let matched,back,chosen;
  function reset(){
    matched=false;
    back=task().back;
    chosen=[];
  }
  function prompt(){
    if(matched&&task().select)return 'You found it! Match the other side. Tap the picture or drag it to the note.';
    if(matched)return 'That label is right! Find the other side of the same note.';
    return task().prompt;
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(t.kind==='trade'){
      const all=[...t.start,...chosen];
      return panel(stack(t.from)+'<b>Same value</b><div class="market-basket" data-basket="notes">'+
        (all.length?stack(all):'Put notes here')+'</div>'+
        (done?'<b>₦'+t.value+' in both groups!</b>':
          actions(t.choices.map(n=>pick(n,note(n)+'₦'+n,'₦'+n)).join(''))+
          actions((chosen.length?button('undo-note','Undo'):'')+button('check-notes','Check my swap'))));
    }
    const pictureButtons=html=>t.value>=200?'<div class="big-note-options">'+actions(html)+'</div>':actions(html);
    if(t.select&&!matched)return panel(done?note(t.value,back,t.classic)+label(t.value):
      pictureButtons(t.choices.map((v,i)=>pick(i,note(v,back,t.classic))).join('')));
    const labels=t.choices.map((v,i)=>pick(i,v,v)).join('');
    const pairs=t.faces.map((v,i)=>pick(i,note(v,!t.back,t.classic),'₦'+v)).join('');
    return panel('<div data-basket="notes">'+note(t.value,back,t.classic)+'</div>'+
      (matched||done?'<b>'+label(t.value)+'</b>':'')+
      (done?'':(t.flip&&!matched?button('turn-note','Turn over'):'')+
      (t.flip&&back===t.back&&!matched?'':matched?pictureButtons(pairs):actions(labels))));
  }
  function clue(){
    const t=task();
    if(t.kind==='trade')return 'Count the notes in each group. Both groups must be worth '+t.value+' naira.';
    if(t.select&&t.value>=200)return t.value===1000?'Look for 1 with three zeros.':
      'Look for '+String(t.value)[0]+' with two zeros after it.';
    if(t.select)return 'Look for 2 with a zero after it.';
    if(matched)return 'Look for the same number on the other side.';
    return 'Read the number on the note. Choose the label with the naira sign, ₦.';
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(t.kind==='trade'){
      if(!t.choices.includes(n))return;
      if(chosen.length>=t.required.length)return report('Tap Undo to change a note.','instruction');
      chosen.push(n);
      return report('','answer-'+n);
    }
    if(t.flip&&!matched&&back===t.back)return;
    const correct=matched?t.faces[n]===t.value:t.choices[n]===(t.select?t.value:'₦'+t.value);
    if(!correct)return error(clue(),'answer-'+n);
    if(!matched&&t.match){
      matched=true;
      back=t.back;
      return report('','instruction');
    }
    return finishRound('Yes! This note is worth '+t.value+' naira.');
  }
  function handle(b){
    if(state.roundDone)return;
    const t=task();
    switch(b.dataset.action){
      case 'turn-note':back=!back;break;
      case 'undo-note':chosen.pop();break;
      case 'check-notes':{
        const sum=[...t.start,...chosen].reduce((a,b)=>a+b,0);
        if(sum!==t.value||chosen.length!==t.required.length)
          return error('You have '+sum+' naira. '+(chosen.length>=t.required.length?'Tap Undo to try a different note.':clue()),'instruction');
        return finishRound('A fair swap! Both groups are worth '+sum+' naira.');
      }
      default:return;
    }
    report('','instruction');
  }
  return {reset,prompt,board,answer,handle,hint:()=>report(clue(),'hint'),drop:(source,target)=>{
    if(target==='notes')answer(Number(source.answer));
  }};
}
