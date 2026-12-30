import {panel,tools,choices} from './shape-art.js';
import {button,strip,marks,line,dots,pairs,demo} from './model-art.js';

const actions={join:'Join',take:'Take away',compare:'Compare',groups:'Make groups',share:'Share'};
const subjects=[['🍎','apples','ate'],['🎈','balloons','lost'],['🚗','cars','gave away']];
export const result=({kind,a,b})=>({join:a+b,take:a-b,compare:a-b,groups:a*b,share:a/b})[kind];

export function createMathsModel({activity,lesson,state,task,nearbyChoices,report,error,finishRound,narration}){
  let phase,topic,way,steps,counts,first,placed;
  const twoWays=()=>lesson().id==='M16-L078';
  const grouped=()=>['groups','share'].includes(task().kind);
  function reset(){
    placed=[];
    first=null;
    way=null;
    steps=0;
    topic=task();
    const {kind,a,b}=topic;
    counts=Array(kind==='groups'?a:kind==='share'?b:1).fill(0);
    phase=twoWays()?(kind==='take'?'story':'way'):'action';
  }
  function instruction(){
    const {a,b,kind,item}=topic;
    if(phase==='story')return 'Make up a story for '+a+' − '+b+'. Choose what your story is about.';
    if(phase==='way')return 'How will you show it first?';
    if(phase==='action')return 'What will help you find out?';
    if(phase==='reason')return 'What does '+result(topic)+' tell us?';
    if(phase==='answer')return 'Choose the answer to the story.';
    if(way==='line')return 'Start at '+a+'. Tap the arrows to show the jumps. Then tap Check.';
    if(kind==='share'&&placed.length===a)return 'Are the plates equal? Tap Check or use Undo.';
    if(grouped())return 'Tap a '+(kind==='groups'?'row':'plate')+' or drag one of the '+item+' there. Then tap Check.';
    if(kind==='compare')return steps===b?'Each one has a partner below or a space. Tap Check.':'Tap Match a pair until all of Ada’s '+item+' have partners.';
    if(way==='dots')return kind==='join'?'Add a dot for each new one. Then tap Check.':'Cross out a dot for each one that went away. Then tap Check.';
    return kind==='join'?'Tap Add one for each new one. Then tap Check.':'Tap Take one for each one that goes away. Then tap Check.';
  }
  function clue(){
    const {kind,a,b}=topic;
    if(phase==='story')return 'Choose any picture. Tell your story out loud.';
    if(phase==='reason')return 'Say what changed. Which things did you count at the end?';
    if(phase==='answer')return ({join:'Count the two groups together.',take:'Count only the ones left.',share:'Count just one plate.',groups:'Count every row.',compare:'Count the ones without partners.'})[kind];
    if(phase==='action')return ({join:'More came along. Put both sets together.',take:'Some went away. Find what is left.',compare:'Match them in pairs. Find the extras.',groups:'We know how many in each row. Find the total.',share:'We know the total. Give each plate the same number.'})[kind];
    if(way==='line')return 'Do not count '+a+' as a jump. Go '+(kind==='join'?'forwards':'back')+' '+b+' steps.';
    if(grouped())return kind==='share'?'Use all '+a+'. Make every plate equal.':'Put '+b+' in each row.';
    if(kind==='compare')return 'Give every one of Ada’s '+b+' a partner.';
    return 'Start with '+a+'. '+(kind==='join'?'Add ':'Take away ')+b+'.';
  }
  function prompt(){return (topic.text?topic.text+' ':'')+instruction();}
  function reasonIndex(){return (topic.a+topic.b+state.round)%2?0:1;}
  function reason(){
    const {kind,item}=topic;
    const right=kind==='join'?'All the '+item+' now':'The '+item+' left';
    const wrong=kind==='join'?'Only the new '+item:'The '+item+' that went away';
    return reasonIndex()===0?[right,wrong]:[wrong,right];
  }
  function picture(){
    const {kind,a,b,icon,item}=topic;
    if(twoWays())return way==='line'?line(a,steps,kind==='take'):dots(a,steps);
    if(kind==='compare')return '<small>My '+item+' on top · Ada’s below</small>'+pairs(icon,a,steps)+(steps<b?strip('Ada '+marks(icon,b-steps)):'');
    if(!grouped())return dots(a,steps,icon);
    const total=counts.reduce((x,y)=>x+y,0);
    const active=phase==='build'&&!state.roundDone;
    const left=kind==='share'?a-total:null;
    const source=active&&left!==0?'<span class="mm-source" data-drag-icon="'+icon+'">'+icon+'</span>':'';
    return source+(left===null?'':' '+left+' left to share')+counts.map((n,i)=>{
      const label=(kind==='share'?'Plate ':'Row ')+(i+1);
      const content=label+' '+marks(icon,n);
      return active?button('put-'+i,content,'data-basket="'+i+'" aria-label="'+label+', '+n+' '+topic.item+'"'):strip(content);
    }).join('');
  }
  function board(){
    const {a,b,kind}=topic;
    if(phase==='story')return panel(strip(a+' − '+b+' = ?')+choices(subjects.map(([icon,name])=>icon+' '+name)));
    if(phase==='way')return panel(tools(button('dots','● Dots')+button('line','↔ Number line')));
    if(phase==='action')return panel(strip(topic.icon)+tools(Object.entries(actions).map(([k,label])=>button(k,label)).join('')));
    const art=picture();
    if(state.roundDone)return panel(art);
    if(phase==='reason')return panel(art+choices(reason()));
    if(phase==='answer')return panel(art+nearbyChoices(result(topic)));
    const label=kind==='compare'?'Match a pair':way==='dots'?(kind==='join'?'Add a dot':'Cross out'):(kind==='join'?'Add one':'Take one');
    const edit=way==='line'?button('back','← Back')+button('forward','Forward →'):grouped()?button('undo','Undo'):button('move',label);
    return panel(art+tools(edit+button('clear','Start again')+button('check','Check')));
  }
  function answer(n){
    if(phase==='story'){
      const [icon,item,verb]=subjects[n];
      topic={...topic,icon,item,text:'I had '+topic.a+' '+item+'. I '+verb+' '+topic.b+'. How many are left?'};
      phase='way';
      return report('Tell your story out loud.','instruction');
    }
    const correct=phase==='reason'?n===reasonIndex():n===result(topic);
    if(!correct)return error(clue(),'answer-'+n);
    if(phase==='answer'&&twoWays()){
      phase='reason';
      return report('','instruction');
    }
    const {kind,a,b,item}=topic;
    const value=result(topic);
    const summary={join:a+' + '+b+' = '+value,take:a+' − '+b+' = '+value,compare:value+' more '+item,groups:value+' '+item+' in all',share:value+' '+item+' on each plate'};
    finishRound(summary[kind]+'. Well done!');
  }
  function put(i){
    if(phase!=='build'||state.roundDone||!grouped())return;
    if(topic.kind==='share'&&counts.reduce((x,y)=>x+y,0)===topic.a)return report('All shared. Check that the plates match.','mm-check');
    if(counts[i]>=6)return report('Look at the other rows.','mm-check');
    placed.push(i);
    counts[i]++;
    report('','mm-put-'+i);
  }
  function handle({dataset:{model:key}}){
    if(!key||state.roundDone)return;
    narration.stop();
    if(key==='demo'){
      const shown=activity.querySelector('#mm-demo').textContent!=='Show again';
      activity.querySelector('.shape-lab').outerHTML=demo(lesson().teaching[state.round].scene,shown);
      return activity.querySelector('#mm-demo').focus({preventScroll:true});
    }
    const {a,b,kind}=topic;
    if(phase==='action'||phase==='way'){
      if(phase==='action'&&key!==kind)return error(clue(),'mm-'+key);
      way=key;
      phase='build';
      return report('','instruction');
    }
    if(key.startsWith('put-'))return put(Number(key.slice(4)));
    if(key==='clear'){steps=0;counts.fill(0);placed=[];}
    if(key==='undo'&&placed.length)counts[placed.pop()]--;
    const delta=kind==='take'?-b:b;
    if(key==='move'||key==='forward'||key==='back'){
      const change=key==='move'?Math.sign(delta):key==='forward'?1:-1;
      if(kind==='compare'&&steps===b)return report('All paired. Tap Check.','mm-check');
      if(kind!=='compare'&&(a+steps+change<0||a+steps+change>12))return report(clue(),'mm-'+key);
      steps+=change;
    }
    if(key==='check'){
      const ok=grouped()?counts.every(n=>n===(kind==='groups'?b:a/b)):steps===delta;
      if(!ok)return error(clue(),'mm-check');
      if(twoWays()&&!first){
        first=way;
        way=way==='line'?'dots':'line';
        steps=0;
        return report('That works! Show the same story another way.','instruction');
      }
      phase='answer';
      return report('','instruction');
    }
    report('','mm-'+key);
  }
  return {reset,board,prompt,answer,handle,teachingArt:scene=>demo(scene),hint:()=>report(clue(),'hint'),drop:(_,target)=>put(Number(target))};
}
