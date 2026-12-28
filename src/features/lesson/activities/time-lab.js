import { months } from '../../../curriculum/grade-1-maths/calendar-duration.js';
import { days } from '../../../curriculum/grade-1-maths/routines.js';

export const panel = html => '<div class="fm-panel time-lab">'+html+'</div>';
export const pick = (n,text,attrs='') => `<button class="quiet" id="answer-${n}" data-answer="${n}" ${attrs}>${text}</button>`;
export const actions = html => '<div class="fm-actions">'+html+'</div>';

export const weekday = (year,month,n) => (new Date(Date.UTC(year,month,n)).getUTCDay()+6)%7;
const length = (year,month) => new Date(Date.UTC(year,month+1,0)).getUTCDate();
export const nextPage = ({year,month}) => ({year:month===11?year+1:year,month:(month+1)%12});
const heading = ({year,month}) => months[month]+' '+year;
const numbered = values => '<div class="month-list">'+values.map(i=>'<span><b>'+(i+1)+'</b> '+months[i]+'</span>').join('')+'</div>';

function calendar(page,selected,active=false,from,showDay=true){
  const {year,month}=page;
  const offset=weekday(year,month,1);
  const titles=days.map((d,i)=>'<b class="'+(showDay&&!active&&selected&&weekday(year,month,selected)===i?'date-head':'')+'">'+d.slice(0,3)+'</b>').join('');
  const cells=Array.from({length:length(year,month)},(_,i)=>{
    const n=i+1;
    const style=n===selected?'date-picked':n===from?'date-from':'';
    const content=active?pick(n,n,'aria-label="'+n+' '+heading(page)+'"'):n;
    return '<span class="'+style+'">'+content+'</span>';
  }).join('');
  return '<div class="month-page"><strong>'+heading(page)+'</strong><div class="date-grid">'+titles+'<i></i>'.repeat(offset)+cells+'</div></div>';
}
export function createCalendarTrail({state,task,report,error,finishRound}){
  let phase,placed;
  const missed=[];
  function reset(){
    const t=task();
    if(state.stage==='guided')missed.length=0;
    phase=state.alternate&&t.kind==='date' ? missed[0]??t.kind : t.kind;
    placed=[];
  }
  function prompt(){
    const t=task();
    switch(phase){
      case 'months':return (placed.length?'Which month comes after '+months[placed.at(-1)]+'?':'Arrange the months in order. Start with '+months[t.start]+'.')+' Tap a card or drag it to the next space.';
      case 'date':return t.event+' is on '+t.number+' '+heading(t)+'. Tap the date on the calendar.';
      case 'weekday':return 'What day of the week is '+t.number+' '+months[t.month]+'? Look straight up from the date.';
      case 'week':return 'Find the same day one week later. Tap the date.';
      case 'turn':return 'Today is '+length(t.year,t.month)+' '+heading(t)+'. Which calendar page comes next?';
      case 'first':return 'You turned the page! Tap the first day of the new month.';
    }
  }
  function board(){
    const t=task(),done=state.roundDone;
    if(phase==='months'){
      return panel(numbered(placed)+(done?'':'<div class="time-gap" data-basket="month">'+(placed.length?'Next month':'First month')+'</div>'+
        actions(t.options.map(i=>placed.includes(i)?'':pick(i,months[i],'data-drag-icon="'+months[i]+'"')).join(''))));
    }
    if(phase==='turn'){
      const next=nextPage(t);
      const choices=[next,{...next,year:t.month===11?t.year:t.year+1},{year:t.year,month:t.month}];
      return panel(calendar(t,length(t.year,t.month),false,null,false)+actions(choices.map((_,i)=>{
        const id=(i+t.year)%3;
        return pick(id,heading(choices[id]));
      }).join('')));
    }
    if(phase==='first')return panel(calendar(nextPage(t),done?1:null,!done));
    if(phase==='weekday'&&!done){
      const index=weekday(t.year,t.month,t.number);
      const options=[index,(index+1)%7,(index+6)%7].sort((a,b)=>a-b);
      return panel(calendar(t,t.number,false,null,state.stage==='guided')+actions(options.map(i=>pick(i,days[i])).join('')));
    }
    return panel(calendar(t,done&&phase==='week'?t.number+7:phase==='week'||done?t.number:null,!done,done&&phase==='week'?t.number:null));
  }
  function clue(){
    if(phase==='months')return placed.length?'Say the months aloud. Which one comes next?':'Find '+months[task().start]+' first.';
    if(phase==='turn')return task().month===11?'December ends the year. Look for January of the next year.':'Move on one month. Keep the same year.';
    if(phase==='first')return 'Find the square marked 1.';
    if(phase==='week')return 'Move down one row. Stay under the same day name.';
    if(phase==='weekday')return 'Follow the marked date straight up to the short day name.';
    return 'Look for the number '+task().number+' below the day names.';
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    const wrong=()=>{
      if(state.stage==='check'&&!state.alternate&&t.kind==='date'){
        if(!missed.includes(phase))missed.push(phase);
      }
      return error(clue(),'answer-'+n);
    };
    const change=step=>{
      if(state.alternate&&t.kind==='date'){
        const next=missed[missed.indexOf(phase)+1];
        if(!next)return finishRound(days[weekday(t.year,t.month,t.number)]+' '+t.number+' '+heading(t)+'. You found it!');
        step=next;
      }
      phase=step;
      report('','instruction');
    };
    switch(phase){
      case 'months':
        if(n!==(t.start+placed.length)%12)return wrong();
        placed.push(n);
        if(placed.length<t.options.length)return report('','instruction');
        return finishRound(placed.map(i=>months[i]).join(', ')+'. You put them in order!');
      case 'date':return n===t.number?change('weekday'):wrong();
      case 'weekday':return n===weekday(t.year,t.month,t.number)?change('week'):wrong();
      case 'week':return n===t.number+7?finishRound(days[weekday(t.year,t.month,n)]+' '+n+' '+heading(t)+' is one week later.'):wrong();
      case 'turn':return n===0?change('first'):wrong();
      case 'first':return n===1?finishRound('Tomorrow is 1 '+heading(nextPage(t))+'. '+(t.month===11?'A new year begins!':'The year stays the same.')):wrong();
    }
  }
  function drop(source,target){
    if(phase==='months'&&target==='month'&&source.answer!==undefined)answer(Number(source.answer));
  }
  return {reset,prompt,board,answer,drop,hint:()=>report(clue(),'hint'),
    teachingArt:s=>panel(s.list?numbered(months.map((_,i)=>i)):calendar(s,s.number,false,s.from))};
}
