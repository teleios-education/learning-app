const items = {
  orange: ['🍊','basket','baskets'], flower: ['🌷','pot','pots'], seed: ['🌰','bag','bags'],
  crayon: ['🖍️','box','boxes'], bow: ['🎀','kite','kites'], cracker: ['🍘'], pear: ['🍐'],
  counter: ['🔵'], berry: ['🍓'], dot: ['●','circle','circles'],
};
const friends = ['🐻','🐰','🦊','🐼','🐸','🐱','🐶','🐨','🐵','🐯'];
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const sum = (n,size) => Array(n).fill(size).join(' + ');
const plural = (item,n) => n===1 ? item : item==='berry' ? 'berries' : item+'s';
const panel = (body,tools='',picnic=false) =>
  '<div class="gs-panel '+(picnic?'gs-picnic':'')+'">'+body+(tools?'<div class="gs-tools">'+tools+'</div>':'')+'</div>';
const banner = text => '<strong class="gs-banner">'+text+'</strong>';
const button = (action,text,main=false) =>
  '<button class="'+(main?'primary':'quiet')+'" data-gs="'+action+'" id="gs-'+action+'">'+text+'</button>';
const supply = item => '<button id="gs-supply" class="quiet gs-supply" data-gs="supply" data-drag-icon="'+items[item][0]+'">'+items[item][0]+' Add 1 '+item+'</button>';
const pieces = (item,n) => '<span class="gs-items" aria-hidden="true">'+
  repeat(n,()=>'<i>'+items[item][0]+'</i>')+'</span>';

function groups(item,amounts,interactive=false,shape=items[item][1]) {
  const tag=interactive?'button':'div';
  return '<div class="gs-groups">'+amounts.map((n,i)=>{
    const label=shape+' '+(i+1)+', '+n+' '+plural(item,n);
    const props=interactive?'data-target="'+i+'" data-basket="'+i+'" id="gs-group-'+i+'"':'role="img"';
    return '<'+tag+' class="gs-card gs-'+shape+'" '+props+' aria-label="'+label+'">'+
      (shape==='kite'?'🪁':'')+(n?pieces(item,n):'<b>+</b>')+'<span class="gs-base">'+n+'</span></'+tag+'>';
  }).join('')+'</div>';
}

function storyArt(scene) {
  const bowls=()=>groups('orange',[2,2,2],false,'bowl');
  switch(scene) {
    case 'bowls': return panel(bowls()+banner('3 bowls · 2 in each'));
    case 'dots': return panel(groups('dot',[2,2,2])+banner('2 + 2 + 2 = 6'));
    case 'sum': return panel(bowls()+banner('2 + 2 + 2 = 6'));
    case 'make': return panel(groups('flower',[2,2])+banner('2 + 2 = 4'));
    case 'single': return panel(groups('orange',[2],false,'bowl')+banner('1 × 2 = 2'));
    case 'times': return panel(bowls()+banner('3 × 2 = 6'));
  }
}

export function createGroupStories({task,state,report,error,finishRound,nearbyChoices}) {
  let phase,item,amounts,history;
  function reset() {
    const t=task();
    if(!t) return;
    history=[];
    item=t.item;
    phase=({tell:'choose',read:'total',swap:'swap'})[t.kind] ?? 'build';
    amounts=Array(t.groups).fill(phase==='build'||phase==='choose'?0:t.size);
  }
  function prompt() {
    const {size,groups:g,kind}=task();
    if(phase==='choose') return 'Make a story for '+sum(g,size)+'. Choose a picture.';
    const [,one,many]=items[item];
    switch(phase) {
      case 'howMany': return 'Each number in the sum stands for one '+one+'. How many '+many+' do you need?';
      case 'build':
        if(amounts.every(n=>n===size)) return 'Every '+one+' has '+size+'. Tap “Check groups”.';
        if(amounts.some(n=>n>size)) return 'One '+one+' has too many. Tap Undo to go back one step.';
        if(amounts.includes(size) && amounts.includes(0) && amounts.every(n=>!n||n===size))
          return 'Tap “Copy to empty '+many+'” to put '+size+' in each empty '+one+'.';
        return (kind==='tell'?'Show '+sum(g,size)+'. ':'Put '+size+' '+plural(item,size)+' in each '+one+'. ')+
        'Tap a '+one+' or drag a '+item+' to it.';
      case 'swap': return 'Here are '+g+' baskets of '+size+' oranges. Tap “Make '+size+' baskets” to put '+g+' in each.';
      case 'swapped': return 'We moved the oranges. How many oranges are there in all now?';
      case 'total': return 'There are '+g+' '+many+' with '+size+' '+plural(item,size)+' '+(item==='bow'?'on':'in')+' each. How many '+plural(item,2)+' are there in all?';
    }
  }
  function board() {
    const {groups:g,size,kind}=task();
    if(phase==='choose') return panel(banner(sum(g,size)),['flower','orange','seed'].map(key=>
      button(key,items[key][0]+' '+items[key][2])).join(''));
    if(phase==='howMany') return panel(banner(sum(g,size)),nearbyChoices(g));
    const build=phase==='build';
    const visual=groups(item,amounts,build);
    if(state.roundDone) return panel(visual+banner(amounts.length+' × '+amounts[0]+' = '+g*size));
    if(phase==='swap') return panel(visual+banner(g+' × '+size+' = '+g*size),button('swap','Make '+size+' baskets',true));
    if(!build) return panel(visual+banner(sum(amounts.length,amounts[0])+' = ?'),nearbyChoices(g*size));
    const tools=supply(item)+(amounts.some(Boolean)?button('undo','Undo'):'')+
      (amounts.some(Boolean)&&amounts.includes(0)?button('copy','Copy to empty '+items[item][2]):'')+
      button('check','Check groups',true);
    return panel((kind==='tell'?banner(sum(g,size)):'')+visual,tools);
  }
  function add(i) {
    if(phase!=='build'||state.roundDone||!Number.isInteger(amounts[i])) return;
    if(amounts[i]>=10) return report('That one is full. Try another one.','instruction');
    history.push([...amounts]);
    amounts[i]++;
    report('', 'gs-group-'+i);
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    const action=d.gs;
    if(phase==='choose' && ['flower','orange','seed'].includes(action)) {
      item=action;
      phase='howMany';
      return report('','instruction');
    }
    if(phase==='swap' && action==='swap') {
      amounts=Array(task().size).fill(task().groups);
      phase='swapped';
      return report('Now each basket has '+task().groups+' oranges.','instruction');
    }
    if(phase!=='build') return;
    if(d.target!==undefined) return add(Number(d.target));
    if(action==='supply') return report('Tap the '+items[item][1]+' you want to fill.','instruction');
    if(action==='undo' && history.length) amounts=history.pop();
    if(action==='copy') {
      const first=amounts.find(Boolean);
      if(!first || amounts.some(n=>n && n!==first)) return report('Make the filled groups match first.','instruction');
      history.push([...amounts]);
      amounts=amounts.map(n=>n||first);
    }
    if(action==='check') {
      const i=amounts.findIndex(n=>n!==task().size);
      if(i!==-1) return error('Look at '+items[item][1]+' '+(i+1)+'. It needs '+task().size+'. '+(amounts[i]>task().size?'Tap Undo to take some back.':'Add more.'),'gs-group-'+i);
      phase='total';
    }
    report('', 'instruction');
  }
  function answer(n) {
    if(state.roundDone) return;
    const {groups:g,size}=task();
    if(phase==='howMany') {
      if(n!==g) return error('Point to each number in the sum. Count how many numbers you see.','instruction');
      phase='build';
      return report('Each '+items[item][1]+' needs the same number.','instruction');
    }
    if(phase!=='total' && phase!=='swapped') return;
    if(n!==g*size) return error('Count only the '+plural(item,2)+'. Start at 0 and add '+amounts[0]+' for each '+items[item][1]+'.','instruction');
    finishRound(phase==='swapped'?'Still '+n+'! The baskets changed, but we kept all the oranges.':
      'Your story has '+n+' '+plural(item,n)+' in all!');
  }
  function hint() {
    if(phase==='choose') return report('Pick any picture. You can make the story your own.','hint');
    if(phase==='howMany') return report('Count the numbers between the plus signs and at both ends.','hint');
    if(phase==='build') return report('Put '+task().size+' in one '+items[item][1]+'. Copy that group to the empty '+items[item][2]+'.','hint');
    report('Count one group at a time. '+amounts.map((n,i)=>n*(i+1)).join(', ')+'.','hint');
  }
  return {reset,teachingArt:storyArt,board,prompt,answer,handle,hint,drop(source,target){
    if(source.gs==='supply') add(Number(target));
  }};
}

function plates(item,amounts,action='',selected=null,first=0) {
  const tag=action?'button':'div';
  return '<div class="gs-plates">'+amounts.map((n,i)=>{
    const label='Friend '+(i+1+first)+', '+n+' '+plural(item,n);
    const props=action?'id="gs-plate-'+i+'" data-plate="'+i+'" data-basket="'+i+'"':'role="img"';
    const drag=action==='move'?' data-drag-icon="'+items[item][0]+'" aria-pressed="'+(selected===i)+'"':'';
    return '<'+tag+' class="gs-plate" '+props+drag+' aria-label="'+label+'"><span aria-hidden="true">'+friends[i+first]+'</span>'+
      (n?pieces(item,n):action?'<b>+</b>':'')+'</'+tag+'>';
  }).join('')+'</div>';
}

function picnicArt(scene) {
  const [item,shares,note]={
    start:['cracker',[0,0,0],'6 crackers to share'],
    once:['cracker',[1,1,1],'3 crackers left'],
    twice:['cracker',[2,2,2],'2 crackers each'],
    unfair:['cracker',[1,2,3],'1, 2 and 3'],
    fixed:['cracker',[2,2,2],'6 ÷ 3 = 2 · 2 each'],
    divide:['cracker',[3,3],'6 ÷ 2 = 3 · 3 each'],
  }[scene];
  const left=scene==='start'?6:scene==='once'?3:0;
  return panel((left?pieces(item,left):'')+plates(item,shares)+banner(note),'',true);
}

export function createFairPicnic({task,state,report,error,finishRound,nearbyChoices}) {
  let amounts,phase,selected,history;
  const left=()=>task().total-amounts.reduce((a,b)=>a+b,0);
  const fair=()=>amounts.every(n=>n===amounts[0]);
  function reset() {
    const t=task();
    if(!t) return;
    amounts=t.start?[...t.start]:Array(t.guests).fill(0);
    history=[];
    selected=null;
    phase=t.start?'move':t.total>10?'predict':'give';
  }
  function prompt() {
    const {total,guests,item}=task();
    switch(phase) {
      case 'predict': return 'Share '+total+' '+plural(item,total)+' equally among '+guests+' friends. Give each friend 1 in each round. How many rounds do you need?';
      case 'give': return 'Share '+total+' '+plural(item,total)+' equally. Tap a friend or drag a '+item+' to a plate.';
      case 'move': return selected===null?'Make it fair. Tap the fullest plate, then the plate with the fewest. You can also drag a '+item+'.':'Tap the plate that needs one more '+item+'.';
      case 'point': return 'Everyone has the same number. Tap one plate to see one friend’s share.';
      case 'each': return 'How many '+plural(item,2)+' did each friend get?';
    }
  }
  function board() {
    const {item,total,guests}=task();
    const scene=plates(item,amounts,state.roundDone || phase==='predict' || phase==='each'?'':phase,selected);
    if(state.roundDone) return panel(scene+banner(total+' ÷ '+guests+' = '+total/guests),'',true);
    if(phase==='predict') return panel(banner(total+' '+plural(item,total)+' · '+guests+' friends')+scene,nearbyChoices(total/guests),true);
    if(phase==='each') return panel(plates(item,[amounts[selected]],'',null,selected)+banner('One friend’s share'),nearbyChoices(total/guests),true);
    if(phase==='give') {
      const tools=supply(item)+(left()>=guests?button('round','Give 1 to each',true):'')+(history.length?button('undo','Undo'):'');
      return panel(banner(left()+' left to share')+scene,tools,true);
    }
    return panel(scene,phase==='move' && history.length?button('undo','Undo'):'',true);
  }
  function give(i) {
    if(phase!=='give'||!left()||state.roundDone) return;
    if(i===null && left()<amounts.length) return;
    if(i!==null && !Number.isInteger(amounts[i])) return;
    history.push([...amounts]);
    if(i===null) amounts=amounts.map(n=>n+1);
    else amounts[i]++;
    if(!left()) {
      phase=fair()?'point':'move';
      if(!fair()) return error('Nothing is left, but the plates do not match. Move one from a fuller plate.','instruction');
      return report('All shared!','instruction');
    }
    report('',i===null?'instruction':'gs-plate-'+i);
  }
  function move(from,to) {
    if(state.roundDone || phase!=='move' || from===to) return;
    selected=null;
    if(!(amounts[from]>amounts[to]+1)) return error('Take one from the plate with the most. Give it to the plate with the fewest.','instruction');
    history.push([...amounts]);
    amounts[from]--;
    amounts[to]++;
    if(fair()) phase='point';
    report(fair()?'Now the plates match!':'Look for another plate with more.','instruction');
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    if(d.gs==='undo' && history.length) {
      amounts=history.pop();
      selected=null;
      phase=left()?'give':'move';
      return report('','instruction');
    }
    if(d.gs==='supply') return report('Tap a friend to give them one.','instruction');
    if(d.gs==='round') return give(null);
    if(d.plate===undefined) return;
    const i=Number(d.plate);
    if(phase==='give') return give(i);
    if(phase==='move' && selected!==null && selected!==i) return move(selected,i);
    if(phase==='point') {
      selected=i;
      phase='each';
    } else if(phase==='move') selected=selected===i?null:i;
    report('','instruction');
  }
  function answer(n) {
    if(state.roundDone || !['predict','each'].includes(phase)) return;
    const {total,guests,item}=task();
    if(phase==='predict') {
      if(n*guests!==total) return error(n+' rounds would use '+n*guests+'. We have '+total+'. Try '+(n*guests>total?'fewer':'more')+' rounds.','instruction');
      phase='give';
      return report('Let’s check. Tap “Give 1 to each” for one round.','instruction');
    }
    if(n!==total/guests) return error('Count only the '+plural(item,2)+' on this plate.','instruction');
    finishRound('Each friend gets '+n+' '+plural(item,n)+'. All '+total+' are shared fairly!');
  }
  function hint() {
    const {total,guests}=task();
    report(phase==='predict'?'Count in steps of '+guests+' until you reach '+total+'. Count the steps.':
      phase==='move'?'Find the fullest plate first. Move one to the plate with the fewest.':
      phase==='each'?'Count one plate, not all the plates.':phase==='point'?'Choose any friend.':'Give one to each friend before going round again.','hint');
  }
  return {reset,teachingArt:picnicArt,board,prompt,answer,handle,hint,drop(source,target){
    if(source.gs==='supply') give(Number(target));
    else if(source.plate!==undefined) move(Number(source.plate),Number(target));
  }};
}
