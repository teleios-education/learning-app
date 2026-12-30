import {panel,tools,choices} from './shape-art.js';
import {strip} from './model-art.js';
import {cake,clock} from './picnic-art.js';
import {followCommand} from './route-boards.js';
import {map,start,destination,rows,guests,votes,shapes,pattern,balloons,partyDemo} from './party-art.js';

const button=(key,text,attrs='')=>'<button class="quiet" id="party-'+key+'" data-party="'+key+'" '+attrs+'>'+text+'</button>';
const check=button('check','Check');
const clear=button('clear','Start again');
const tile=(key,text)=>button(key,text,'data-drag-icon="'+text+'"');
export function partyPrompt({kind,a,b}){
  return {
    guests:'Invite '+a+' friends. Tap or drag a group of 10 and then single friends. Tap Check.',
    chairs:'Seat '+a+' friends. Put '+b+' chairs in each row. Tap Add a row until everyone has a seat.',
    votes:'Which fruit got more votes? Count the dots.',
    flags:a===b?'The flags cost '+a+' naira. Which two notes pay the exact price?':'The flags cost '+a+' naira. You pay '+b+' naira. How much change do you get?',
    pattern:'Which shape comes next? Tap it or drag it to the gap.',
    route:'Face up. Make a quarter turn to the '+(a===1?'right':'left')+'. Then move '+b+(b===1?' square.':' squares.'),
    time:'Set the clock to half past '+a+'. Tap the buttons to move the hands. Then tap Check.',
    cake:'Cut the '+(b?'square ':'round ')+'cake into '+(a===4?'quarters':'halves')+'. Choose how many equal pieces to make.',
    missing:'We need '+b+' balloons. We have '+a+'. How many more do we need?'
  }[kind];
}
export function createPartyMission({lesson,task,state,activity,report,error,finishRound,narration,nearbyChoices}){
  let tens,ones,chairs,robot,steps,hour,half,phase,piece;
  function reset(){
    tens=ones=chairs=steps=0;
    robot=start;hour=task().kind==='time'?task().a-1:1;
    half=false;phase='build';piece=-1;
  }
  function prompt(){
    if(phase==='why')return 'How do you know every friend has a seat?';
    if(phase==='gap')return 'How many more votes did the winning fruit get?';
    if(phase==='piece')return 'Tap one '+(task().a===4?'quarter':'half')+' for your friend.';
    if(phase==='walk')return 'Go forward '+task().b+(task().b===1?' square.':' squares.')+' Tap Check when you reach the parcel.';
    return partyPrompt(task());
  }
  function hintText(){
    const {kind,b}=task();
    return {
      guests:'The box holds 10. Count on from 10 as you add each friend.',
      chairs:'Count each row in steps of '+b+'. Each friend needs one chair.',
      votes:'Match the dots in pairs. Count the ones with no partner.',
      flags:'The price plus the change should equal what you paid.',
      pattern:'Find the two shapes that repeat. Which one starts the pair?',
      route:'Look at the arrow. One quarter turn makes it point sideways.',
      time:'At half past, the long hand points to 6. The short hand is halfway to the next number.',
      cake:'Two equal pieces make halves. Four equal pieces make quarters.',
      missing:'Count just the empty spaces.'
    }[kind];
  }
  function board(){
    const {kind,a,b}=task();
    const active=!state.roundDone;
    let art,buttons='';
    switch(kind){
      case 'guests':
        art='<div class="party-drop" data-basket="invite">'+guests(tens,ones)+'</div>';
        buttons=tools(tile('ten','10 friends')+tile('one','1 friend')+clear+check);
        break;
      case 'chairs':
        art=rows(chairs,b)||strip('🪑 '+b+' chairs in each row');
        buttons=phase==='why'?choices(['I counted only the rows.','I counted all '+a+' chairs.']):tools(button('row','Add a row')+clear+check);
        break;
      case 'votes':
        art=votes(a,b);
        buttons=phase==='gap'?nearbyChoices(Math.abs(a-b)):choices(['Pear','Mango']);
        break;
      case 'flags':
        art=strip('🚩 Flags · ₦'+a)+(a===b?'':strip('Paid · ₦'+b));
        buttons=a===b?choices(['₦5 + ₦5','₦10 + ₦5','₦10 + ₦10']):choices(['₦0','₦5','₦10']);
        break;
      case 'pattern':
        art='<div class="party-drop" data-basket="gap">'+pattern(a,b,active?null:a)+'</div>';
        buttons=tools(Object.keys(shapes).map(key=>tile(key,shapes[key]+' '+key)).join(''));
        break;
      case 'route':
        art=map(robot,a,b);
        buttons=phase==='walk'?tools(button('move','Forward 1')+clear+check):tools(button('left','↶ Left')+button('right','Right ↷'));
        break;
      case 'time':
        art=clock(hour,half);
        buttons=tools(button('hour','Add 1 hour')+button('half',half?'Back half an hour':'Add half an hour')+clear+check);
        break;
      case 'cake':
        art=phase==='piece'?cake(a,b,false,piece,active):'<div class="picnic-cake '+(b?'square':'')+'"><span class="party-whole">🍓</span></div>';
        buttons=phase==='piece'?'':choices(['2 pieces','3 pieces','4 pieces']);
        break;
      case 'missing':
        art=balloons(a,b,!active);buttons=nearbyChoices(b-a);break;
    }
    return panel('<div class="party-game">'+art+(active?buttons:'')+'</div>');
  }
  function next(value){phase=value;report('','instruction');}
  function answer(n){
    if(state.roundDone)return;
    const {kind,a,b}=task();
    const wrong=()=>error(hintText(),'answer-'+n);
    switch(kind){
      case 'chairs':
        return n===1?finishRound(chairs+' rows of '+b+' seats make '+a+' seats.'):wrong();
      case 'votes':
        if(phase==='gap')return n===Math.abs(a-b)?finishRound('The difference is '+n+' votes.'):wrong();
        return n===Number(b>a)?next('gap'):wrong();
      case 'flags':
        if(a===b)return [10,15,20][n]===a?finishRound('₦10 + ₦5 = ₦15.'):error('Add the two notes. Look for ₦15.','answer-'+n);
        return n*5===b-a?finishRound('₦'+a+' + ₦'+(b-a)+' = ₦'+b+'.'):wrong();
      case 'cake':return n+2===a?next('piece'):wrong();
      case 'missing':return n===b-a?finishRound(a+' + '+n+' = '+b+' balloons.'):wrong();
    }
  }
  function handle({dataset:{party:key,slice,demo}}){
    narration.stop();
    if(demo!==undefined){
      activity.querySelector('.shape-lab').outerHTML=partyDemo(lesson().teaching[state.round].scene,demo==='1');
      return activity.querySelector('#record-demo').focus({preventScroll:true});
    }
    if(state.roundDone)return;
    const {kind,a,b}=task();
    const wrong=()=>error(hintText(),'party-'+key);
    if(slice!==undefined){piece=Number(slice);return finishRound('One of '+a+' equal pieces. A fair share!');}
    if(key==='clear'){reset();return report('','instruction');}
    if(key==='check'){
      if(kind==='guests')return tens===1&&ones===a-10?finishRound('10 + '+ones+' = '+a+' friends.'):wrong();
      if(kind==='chairs')return chairs*b===a?next('why'):wrong();
      if(kind==='time')return hour===a&&half?finishRound('Half past '+a+'. Time for cake!'):wrong();
      if(kind==='route'){
        const target=destination(a,b);
        return robot.x===target.x&&robot.y===target.y?finishRound('You found the parcel!'):error('Count the squares from the middle.','party-check');
      }
    }
    if(kind==='pattern')return key===a?finishRound('The pair starts again with a '+a+'.'):wrong();
    if(key==='left'||key==='right'){
      const turn=key==='left'?-1:1;
      if(turn!==a)return wrong();
      robot=followCommand(robot,{turn});
      return next('walk');
    }
    if(key==='move'){
      if(steps===2)return report('You reached the edge. Check your path.','party-check');
      robot=followCommand(robot,{move:'forward',steps:1});steps++;
    }
    if(key==='hour')hour=hour%12+1;
    if(key==='half')half=!half;
    if(key==='row')chairs=Math.min(5,chairs+1);
    if(key==='ten')tens=Math.min(2,tens+1);
    if(key==='one')ones=Math.min(9,ones+1);
    report('','party-'+key);
  }
  return {reset,prompt,board,answer,handle,teachingArt:s=>partyDemo(s),hint:()=>report(hintText(),'hint'),
    drop:(source,target)=>{if(target==='invite'||target==='gap')handle({dataset:source});}};
}
