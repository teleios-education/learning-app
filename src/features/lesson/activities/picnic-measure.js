import {panel,tools,choices} from './shape-art.js';
import {strip,marks} from './model-art.js';
import {cake,clock,lengths,measure,picnicDemo,toys} from './picnic-art.js';

const control=(key,label,attrs='')=>'<button class="quiet" id="pic-'+key+'" data-pic="'+key+'" '+attrs+'>'+label+'</button>';
const units={mass:'cubes',water:'cups',fit:'blocks'};
export const picnicPrompt=({kind,a,b})=>({
  fit:'The space is '+b+' blocks wide. Take a guess. Will the mat fit?',
  mass:'Weigh bag 1. Tap Add a cube or drag it to the scale. Stop when the sides are level.',
  water:'Fill jug 1. Tap Add a cup until the water reaches the top line.',
  clock:b?'The picnic starts at half past '+a+'. Set the clock.':'The toys eat at '+a+' o’clock and play at half past '+a+'. Which comes first?',
  deal:'Share '+a+' sandwiches equally among '+b+' toys. Tap a toy or drag a sandwich to it.',
  cake:'We need '+(a===2?'halves':'quarters')+'. Are these '+a+' pieces equal?'
})[kind];

export function createPicnicMeasure({lesson,state,task,report,error,finishRound,nearbyChoices,activity,narration}){
  let mode,count,index,history,half,selected,prediction;
  function reset(){
    mode='start';count=0;index=0;history=[];half=false;selected=-1;prediction=null;
  }
  const amount=()=>index?task().b:task().a;
  function prompt(){
    const t=task(),{kind,a}=t;
    if(mode==='measure'){
      if(kind==='fit')return 'Measure the mat. Tap Add a block. Start at the left edge and leave no gaps.';
      return picnicPrompt(t).replace(' 1.', ' 2.');
    }
    if(mode==='record')return 'How many '+units[kind]+' did you use? Tap the number to save it.';
    if(mode==='compare')return kind==='mass'?'Which bag is lighter?':kind==='water'?'Which jug holds more?':'Does the mat fit in the space?';
    if(mode==='explain')return 'How do you know?';
    if(mode==='slice')return 'Tap one '+(a===2?'half':'quarter')+' of the cake.';
    if(mode==='count')return 'How many sandwiches does each toy get?';
    if(kind==='deal'&&history.length===a)return 'Does each toy have the same number? Tap Check or use Undo.';
    return picnicPrompt(t);
  }
  function clue(){
    const {kind,a,b}=task();
    if(mode==='record')return 'Count every '+({mass:'cube',water:'blue strip',fit:'block'})[kind]+' once.';
    if(mode==='count')return 'Count the sandwiches beside just one toy.';
    if(kind==='clock')return b?'At half past, the long hand points to 6.':'The long hand reaches 12 for the hour before it reaches 6 for half past.';
    if(kind==='cake')return mode==='slice'?'Choose any one equal piece.':'Look at the pieces on the left and right. Are they the same size?';
    if(kind==='deal')return 'Give each toy one at a time. Use all '+a+' sandwiches.';
    if(kind==='fit')return 'Line up the left ends. Does the mat stick out?';
    if(mode==='compare')return kind==='mass'?'Find the bag that needs fewer cubes.':'Find the jug that needs more cups.';
    return kind==='mass'?'Add one cube at a time. Stop when the two sides match.':'One cup fills one blue strip.';
  }
  function art(){
    const {kind,a,b}=task();
    if(kind==='clock')return b?clock(a,half):'<div class="picnic-times">'+clock(a,true)+clock(a,false)+'</div>';
    if(kind==='cake')return cake(a,b===2,mode!=='slice'&&b!==1,selected,mode==='slice'&&!state.roundDone);
    if(kind==='deal'){
      const active=mode!=='count';
      const left=a-history.length;
      const source=active&&left?'<span class="mm-source" data-drag-icon="🥪">🥪</span> '+left+' left':'';
      return source+toys.slice(0,b).map((toy,i)=>{
        const n=history.filter(x=>x===i).length;
        const contents=toy+' '+marks('🥪',n);
        return active?control('toy-'+i,contents,'data-basket="'+i+'" aria-label="Toy '+(i+1)+', '+n+' sandwiches"'):strip(contents);
      }).join('');
    }
    if(kind==='fit')return lengths(a,b,count);
    const name=kind==='mass'?'Bag':'Jug';
    const record=(n,v)=>strip(name+' '+n+' · '+v+' '+(v===1?units[kind].slice(0,-1):units[kind]));
    return (index?record(1,a):'')+(mode==='compare'?record(2,b):measure(kind,index,amount(),count));
  }
  function controls(){
    const {kind,a,b}=task();
    if(mode==='record')return nearbyChoices(amount());
    if(mode==='count')return nearbyChoices(a/b);
    if(mode==='compare'&&kind!=='fit')return choices(kind==='mass'?['Bag 1','Bag 2']:['Jug 1','Jug 2']);
    if(mode==='explain')return choices(['The mat sticks out.','The mat fits inside.']);
    if(mode==='measure'||kind==='mass'||kind==='water')return tools(control('add',{fit:'Add a block',mass:'Add a cube',water:'Add a cup'}[kind],kind==='mass'?'data-drag-icon="🟦"':''));
    if(kind==='fit')return choices(['Yes','No']);
    if(kind==='clock')return b?tools(control('turn',half?'Go back half an hour':'Move on half an hour')+control('check','Check')):choices(['Half past '+a,a+' o’clock']);
    if(kind==='cake')return mode==='slice'?'':choices(['Yes','No']);
    return tools(control('undo','Undo')+control('check','Check'));
  }
  function board(){return panel('<div class="picnic-play">'+art()+(state.roundDone?'':controls())+'</div>');}
  function next(stage,text=''){mode=stage;report(text,'instruction');}
  function answer(n){
    const {kind,a,b}=task();
    const wrong=()=>error(clue(),'answer-'+n);
    if(mode==='record'){
      if(n!==amount())return wrong();
      if(kind==='fit'||index)return next('compare');
      index=1;count=0;return next('measure');
    }
    if(kind==='fit'){
      const fits=a<=b;
      if(mode==='start'){prediction=n===0;return next('measure','Let’s test your guess.');}
      if(mode==='compare'){
        if((n===0)!==fits)return wrong();
        return next('explain',prediction===fits?'Your guess was right.':'Measuring helped us check.');
      }
      if((n===1)!==fits)return wrong();
      return finishRound(a+' blocks '+(fits?'fit in ':'are too wide for ')+b+' blocks.');
    }
    if(kind==='cake'){
      if((n===0)!==(b===1))return wrong();
      return next('slice',b===1?'Yes! All the pieces match.':'You spotted it! Now the pieces are equal.');
    }
    if(kind==='clock'){
      if(n!==1)return wrong();
      return finishRound(a+' o’clock comes before half past '+a+'.');
    }
    if(kind==='deal'){
      if(n!==a/b)return wrong();
      return finishRound(a+' sandwiches for '+b+' toys. Each toy gets '+n+'.');
    }
    const first=kind==='mass'?a<b:a>b;
    if(n!==Number(!first))return wrong();
    finishRound(kind==='mass'?'Fewer cubes means a lighter bag.':'More cups means the jug holds more.');
  }
  function give(i){
    const {kind,a,b}=task();
    if(kind!=='deal'||mode==='count'||history.length>=a||i<0||i>=b)return;
    history.push(i);report('','pic-toy-'+i);
  }
  function handle({dataset:{pic,slice,demo}}){
    narration.stop();
    if(demo!==undefined){
      activity.querySelector('.shape-lab').outerHTML=picnicDemo(lesson().teaching[state.round].scene,demo==='1');
      return activity.querySelector('#record-demo').focus({preventScroll:true});
    }
    if(state.roundDone)return;
    const {kind,a,b}=task();
    if(pic==='add'){
      count++;
      if(count===amount())return next('record');
      return report('','pic-add');
    }
    if(pic==='turn'){half=!half;return report('','pic-turn');}
    if(pic==='undo'){history.pop();return report('','pic-undo');}
    if(pic?.startsWith('toy-'))return give(Number(pic.slice(4)));
    if(pic==='check'){
      if(kind==='clock')return half?finishRound('Half past '+a+'! The long hand points to 6.'):error(clue(),'pic-check');
      const equal=toys.slice(0,b).every((_,i)=>history.filter(x=>x===i).length===a/b);
      return equal?next('count'):error(clue(),'pic-check');
    }
    if(slice!==undefined){
      selected=Number(slice);
      finishRound('One of '+a+' equal pieces is a '+(a===2?'half':'quarter')+'!');
    }
  }
  return {reset,board,prompt,answer,handle,teachingArt:scene=>picnicDemo(scene),hint:()=>report(clue(),'hint'),drop:(_,target)=>{
    if(target==='scale'){
      if(task().kind==='mass'&&['start','measure'].includes(mode))handle({dataset:{pic:'add'}});
    }else give(Number(target));
  }};
}
