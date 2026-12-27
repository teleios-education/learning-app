const icons={cherry:'🔴',apple:'🍎',seed:'🌰',marble:'🔵',bead:'🟣',cake:'🧁',mango:'🥭',pen:'🖊️',roll:'🥖'};
const plurals={cherry:'cherries',child:'children',box:'boxes',mango:'mangoes'};
const plural=word=>plurals[word] || word+'s';
const words=(n,word)=>n+' '+(n===1?word:plural(word));
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const sum=(g,s)=>Array(g).fill(s).join(' + ')+' = '+g*s;
const action=(id,label,attrs='')=>'<button class="quiet" id="gcq-'+id+'" data-gcq="'+id+'" '+attrs+'>'+label+'</button>';
const panel=(body,tools='')=>'<div class="gcq-panel">'+body+(tools?'<div class="gcq-tools">'+tools+'</div>':'')+'</div>';
const note=text=>'<strong>'+text+'</strong>';
function model(g,s,item,box,focus=''){
  return '<div class="gcq-grid '+focus+'">'+repeat(g,i=>
    '<div class="gcq-card" role="img" aria-label="'+box+' '+(i+1)+', '+words(s,item)+'"><b>'+box+' '+(i+1)+'</b>'+
    '<span aria-hidden="true">'+(s?repeat(s,()=>'<i>'+icons[item]+'</i>'):'…')+'</span></div>')+'</div>';
}
const examples={
  cherries:[4,3,'cherry','child','3 + 3 + 3 + 3 = 12'],
  short:[4,2,'cherry','child','8 shared · 4 left 🔴🔴🔴🔴'],
  fixed:[4,3,'cherry','child','12 ÷ 4 = 3 · 4 × 3 = 12'],
  extra:[3,3,'apple','friend','6 apples · 9 needed'],
  less:[3,2,'apple','friend','2 + 2 + 2 = 6'],
  seeds:[5,8,'seed','bag','40 ÷ 5 = 8 · 40 ÷ 8 = 5'],
  all:[2,4,'mango','basket','4 + 4 = 8 mangoes','all'],
  each:[2,4,'mango','basket','8 ÷ 2 = 4 mangoes each','each'],
  groups:[2,4,'mango','basket','8 ÷ 4 = 2 baskets','groups'],
  wrong:[2,4,'mango','basket','2 baskets · 4 mangoes each','groups'],
  beads:[3,9,'bead','jar','3 × 9 = 27 beads','all'],
  jars:[3,9,'bead','jar','27 ÷ 3 = 9 beads each','each'],
};
function teachingArt(scene){
  const [g,s,item,box,text,focus]=examples[scene];
  return panel(model(g,s,item,box,focus)+note(text));
}
function question(t){
  if(t.kind==='all')return 'How many '+plural(t.item)+' are there in all?';
  if(t.kind==='each')return 'How many '+plural(t.item)+(t.box==='friend'?' does each friend get?':' go in each '+t.box+'?');
  return 'How many '+plural(t.box)+' do you fill?';
}
function story(t){
  const total=words(t.total,t.item);
  if(t.kind==='all')return 'You have '+words(t.groups,t.box)+' with '+words(t.size,t.item)+' in each.';
  if(t.kind==='each')return 'Share '+total+' equally among '+words(t.groups,t.box)+'.';
  return 'Pack '+total+' with '+t.size+' in each '+t.box+'.';
}
function result(t){
  if(t.kind==='each')return words(t.size,t.item)+' each';
  return t.kind==='groups'?words(t.groups,t.box):words(t.total,t.item)+' in all';
}
function solution(t){
  const numbers=t.kind==='all'?t.groups+' × '+t.size+' = '+t.total:
    t.total+' ÷ '+(t.kind==='each'?t.groups:t.size)+' = '+(t.kind==='each'?t.size:t.groups);
  return panel(model(t.groups,t.size,t.item,t.box,t.kind)+note(numbers)+note(sum(t.groups,t.size))+note(result(t)));
}

export function createGroupChecks({task,state,report,error,finishRound,nearbyChoices}){
  let phase,g,s;
  const amount=()=>g*s;
  function reset(){
    const t=task();
    if(!t)return;
    phase=t.start?'count':'build';
    g=t.kind==='each'?t.groups:t.start||0;
    s=t.kind==='each'?t.start||0:t.size;
  }
  function prompt(){
    const t=task();
    switch(phase){
      case 'count':return 'You have '+words(t.total,t.item)+'. Teddy plans to '+(['friend','child'].includes(t.box)?'give '+s+' to each of ':'put '+s+' in each of ')+words(g,t.box)+'. How many '+plural(t.item)+' would he need?';
      case 'gap':return amount()>t.total?'How many more '+plural(t.item)+' would Teddy need?':'How many '+plural(t.item)+' are left over?';
      case 'build':return story(t)+' '+(t.kind==='each'?'Give each '+t.box+' the same amount.':'Make one full bag at a time.')+' Tap “Check” when you are ready.';
      case 'repair':return 'Change Teddy’s plan to use exactly '+words(t.total,t.item)+'. Then tap “Check”.';
      case 'answer':return question(t);
      case 'total':return 'Count all the '+plural(t.item)+' in the groups. How many are there altogether?';
    }
  }
  function board(){
    const t=task();
    if(state.roundDone)return solution(t);
    const picture=model(g,s,t.item,t.box);
    const setup=note('You have '+words(t.total,t.item))+note(phase==='repair'||phase==='build'?'Your plan':'Teddy’s plan')+picture;
    if(phase==='count')return panel(setup,nearbyChoices(amount()));
    if(phase==='gap')return panel(setup+note(words(amount(),t.item)+' needed'),nearbyChoices(Math.abs(t.total-amount())));
    if(phase==='total')return panel(picture,nearbyChoices(t.total));
    if(phase==='answer')return panel(picture,nearbyChoices(t.kind==='each'?s:g));
    const each=t.kind==='each';
    const value=each?s:g;
    const label=each?'1 each':'1 bag of '+s;
    const tools=(value<10?action('plus','Add '+label,'data-drag-icon="'+icons[t.item]+'"'):'')+
      (value?action('minus','Remove '+label):'')+action('check','Check');
    return panel('<div class="gcq-work" data-basket="plan">'+(g?setup:note(words(t.total,t.item)+' to pack')+'<p>Put the bags here</p>')+'</div>',tools);
  }
  function handle({dataset:{gcq}}){
    if(state.roundDone||!['repair','build'].includes(phase))return;
    const t=task();
    if(gcq==='check'){
      if(amount()!==t.total)return error('You have '+t.total+'. Your groups need '+amount()+'. Try '+(amount()>t.total?'taking some away.':'adding more.'),'instruction');
      phase='answer';
    }else{
      const change=gcq==='plus'?1:gcq==='minus'?-1:0;
      const bounded=n=>Math.min(10,Math.max(0,n+change));
      if(t.kind==='each')s=bounded(s);
      else g=bounded(g);
    }
    report('',gcq==='check'?'instruction':'gcq-'+gcq);
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(phase==='count'){
      if(n!==amount())return error('Count every '+t.item+' in Teddy’s picture.','instruction');
      phase='gap';
    }else if(phase==='gap'){
      if(n!==Math.abs(t.total-amount()))return error('Count from '+Math.min(amount(),t.total)+' up to '+Math.max(amount(),t.total)+'. How many steps?','instruction');
      phase='repair';
    }else if(phase==='answer'){
      if(n!==(t.kind==='each'?s:g))return error(t.kind==='each'?'Count just one share.':'Count the full bags.','instruction');
      phase='total';
    }else if(phase==='total'){
      if(n!==t.total)return error('Count in steps of '+s+'. Count once for each '+t.box+'.','instruction');
      return finishRound('All '+t.total+' are here! '+g+' groups of '+s+' make '+t.total+'.');
    }else return;
    report('','instruction');
  }
  function hint(){
    const t=task();
    report(({gap:'Find the difference between the two numbers.',count:'Count the things in the picture, one group at a time.',answer:t.kind==='each'?'Look at just one group.':'Point to each bag once.',total:'Add '+s+' each time you count a group.'})[phase]||'Tap Add or Remove. Count again.','hint');
  }
  return {reset,prompt,board,handle,answer,hint,teachingArt,drop(source,target){
    if(source.gcq==='plus'&&target==='plan')handle({dataset:source});
  }};
}

export function createStoryClues({task,state,report,error,finishRound,nearbyChoices}){
  let phase,steps;
  function reset(){phase='choose';steps=0;}
  function prompt(){
    const t=task();
    if(phase==='choose')return story(t)+' '+question(t)+' What do you need to count?';
    if(phase==='build')return story(t)+' '+(t.kind==='each'?'Tap “Give 1 to each”.':'Tap “Add 1 '+t.box+' of '+t.size+'”.');
    return question(t);
  }
  function board(){
    const t=task();
    if(state.roundDone)return solution(t);
    if(phase==='choose'){
      const option=(kind,label)=>action(kind,'<span class="gcq-key '+kind+'" aria-hidden="true">'+
        repeat(2,()=>'<i>● ●</i>')+'</span>'+label);
      return panel('<div class="gcq-options">'+option('all','All the '+plural(t.item))+
        option('each','The '+plural(t.item)+' in one '+t.box)+option('groups','The number of '+plural(t.box))+'</div>');
    }
    const each=t.kind==='each';
    const picture=model(each?t.groups:steps,each?steps:t.size,t.item,t.box);
    const left=t.total-steps*(each?t.groups:t.size);
    if(phase==='answer')return panel(picture,nearbyChoices(({each:t.size,groups:t.groups,all:t.total})[t.kind]));
    const more=each?'Give 1 to each':'Add 1 '+t.box+' of '+t.size;
    return panel('<div class="gcq-work" data-basket="story">'+
      note(t.kind==='all'?words(t.groups-steps,t.box)+' to make':words(left,t.item)+' left')+
      (steps||each?picture:'<p>Build your groups here</p>')+'</div>',
      action('make',icons[t.item]+' '+more,'data-drag-icon="'+icons[t.item]+'"'));
  }
  function handle({dataset:{gcq}}){
    if(state.roundDone)return;
    const t=task();
    if(phase==='choose'){
      if(gcq!==t.kind)return error(({all:'You know what is in one group. Find how many there are altogether.',each:'You know how many groups. Find what goes in just one.',groups:'You know how many go in each group. Count the groups you fill.'})[t.kind],'instruction');
      phase='build';
    }else if(phase==='build'&&gcq==='make'){
      steps++;
      if(steps===(t.kind==='each'?t.size:t.groups))phase='answer';
    }else return;
    report('',phase==='build'?'gcq-make':'instruction');
  }
  function answer(n){
    if(phase!=='answer'||state.roundDone)return;
    const t=task();
    if(n!==({all:t.total,each:t.size,groups:t.groups})[t.kind])return error('Look again. '+question(t),'instruction');
    finishRound('You found '+result(t)+'!');
  }
  function hint(){
    const t=task();
    report(phase==='build'?'Keep going until you have used everything.':
      ({each:'Look at one '+t.box+'.',groups:'Point to each '+t.box+' once.',all:'Count in steps of '+t.size+'.'})[t.kind],'hint');
  }
  return {reset,prompt,board,handle,answer,hint,teachingArt,drop(source,target){
    if(source.gcq==='make'&&target==='story')handle({dataset:source});
  }};
}
