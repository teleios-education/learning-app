import {graphStories} from './graph-stories.js';
import {objects,mixed,storyDemo,pictureDemo,sortView,editor} from './picture-art.js';
import {pictureQuestions} from './picture-questions.js';
import {panel} from './shape-art.js';
import {surveyQuestions} from './survey-questions.js';
import {surveyBoard,surveyDemo,teachingPanel} from './survey-art.js';

export function createSurveyCards({activity,lesson,state,task,report,error,finishRound,narration}){
  let queue,step,values;
  const pictures=()=>lesson().type==='picture-records';
  function advance(){
    step=queue.shift();
    values=step.edit?.initial.slice();
  }
  function board(){
    if(step.plot)return panel(sortView(step,state.roundDone));
    if(step.edit)return panel(editor(step,values,state.roundDone));
    if(step.pickMark)return panel(state.roundDone?objects(task(),mixed(task().counts).map(()=>1)):step.art);
    return surveyBoard(step,state.roundDone);
  }
  const mistakes=new Map();
  let missed;
  const teachingArt=(scene,shown=false)=>teachingPanel(pictures()?(pictureDemo(scene,shown)||storyDemo(scene,shown)):surveyDemo(scene,shown),shown);
  function reset(){
    const key=lesson().id+task().kind;
    if(!state.alternate)mistakes.set(key,new Set());
    missed=mistakes.get(key)||new Set();
    const questions=!pictures()?surveyQuestions(task(),state.stage==='guided'):
      ['match','poll'].includes(task().kind)?pictureQuestions(task()):graphStories(task());
    const pending=new Set(missed);
    queue=state.alternate&&pending.size?questions.filter(q=>pending.delete(q.key)):questions;
    advance();
  }
  function answer(i){
    if(state.roundDone)return;
    narration?.stop();
    if(step.edit?!step.edit.target.every((x,j)=>values[j]===x):step.options[i]!==step.correct){
      missed.add(step.key);
      return error(step.hint,step.edit?'picture-check':step.pickMark?'mark-'+i:'answer-'+i);
    }
    const message=step.feedback;
    if(!queue.length)return finishRound(message);
    advance();
    report(message,'instruction');
  }
  function mark(i){
    if(state.roundDone)return;
    if(step.pickMark)return answer(i);
    if(step.edit?.kind!=='marks')return;
    values[i]=1-values[i];
    report('','mark-'+i);
  }
  function handle(button){
    if(state.roundDone)return;
    const {picture,plus,minus,mark:index}=button.dataset;
    if(picture==='check')return answer();
    if(index!==undefined)return mark(Number(index));
    if(plus!==undefined||minus!==undefined){
      const i=Number(plus??minus);
      values[i]=Math.max(0,Math.min(10,values[i]+(plus!==undefined?1:-1)));
      return report('',button.id);
    }
    if(button.dataset.demo===undefined)return;
    const shown=button.dataset.demo==='1';
    activity.querySelector('.shape-lab').outerHTML=teachingArt(lesson().teaching[state.round].scene,shown);
    activity.querySelector('#record-demo').focus({preventScroll:true});
  }
  return {reset,teachingArt,board,prompt:()=>step.prompt,
    answer,handle,drop:(_,target)=>step.edit?.kind==='marks'?mark(Number(target)):answer(Number(target)),canHint:()=>!!step.hint,hint:()=>report(step.hint,'hint')};
}
