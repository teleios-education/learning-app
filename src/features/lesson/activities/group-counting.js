const repeat = (n, render) => Array.from({length:n}, (_,i)=>render(i)).join('');
const sum = (groups,size) => Array(groups).fill(size).join(' + ');
const counts = (groups,size) => Array.from({length:groups},(_,i)=>(i+1)*size).join(', ');
const wrap = html => '<div class="gc-board">'+html+'</div>';
const icons = { shoe:'👟', sock:'🧦', wheel:'🛞', star:'⭐', finger:'✋' };
const muffin = '<i class="gc-cake" aria-hidden="true"></i>';
const names = {shoe:'pair',sock:'pair',wheel:'pair',star:'card',finger:'hand',stick:'bundle',pencil:'pack',button:'bag'};

function groupPicture(item,size) {
  if(item==='pencil') return '<span class="gc-pencils">'+'<i></i>'.repeat(size)+'</span>';
  if(item==='stick') return '<span class="gc-bundle">'+'<i></i>'.repeat(size)+'</span>';
  if(item==='button') return '<span class="gc-bag">'+'<i></i>'.repeat(size)+'</span>';
  return '<span class="gc-icons">'+icons[item].repeat(item==='finger'?1:size)+'</span>';
}

function sets(item,groups,size,visited) {
  return '<div class="gc-sets">'+repeat(groups,i=>{
    const content = groupPicture(item,size);
    const label = names[item]+' '+(i+1)+', '+size+' '+item+(size===1?'':'s');
    if(!visited) return '<div class="gc-set" role="img" aria-label="'+label+'">'+content+'</div>';
    return '<button class="gc-set" id="gc-group-'+i+'" aria-label="'+label+'" data-count="'+i+'" '+
      (visited.has(i)?'disabled':'')+'>'+content+'</button>';
  })+'</div>';
}

function tray(rows,size,{dots=false,first=false,holes=false,filled=new Set()}={}) {
  return '<div class="gc-tray" style="--across:'+size+'">'+repeat(rows,r=>
    '<div class="gc-row '+(first && !r?'gc-highlight':'')+'">'+repeat(size,c=>{
      const index=r*size+c;
      if(holes && (index===1 || index===size+3) && !filled.has(index))
        return '<button class="gc-hole" id="gc-hole-'+index+'" data-hole="'+index+'" data-basket="'+index+'" aria-label="Add a muffin to row '+(r+1)+'">+</button>';
      return dots?'<i class="gc-dot"></i>':muffin;
    })+'</div>')+'</div>';
}

function teachingArt(scene) {
  const sums = (r,s) => '<strong>'+sum(r,s)+' = '+r*s+'</strong>';
  const times = (g,s) => '<strong>'+g+' × '+s+' = '+g*s+'</strong>';
  const plateSize = {plates1:1,plates2:2,plates3:3}[scene];
  if(plateSize) {
    const plate = '<div class="gc-plate" role="img" aria-label="Plate with '+plateSize+' '+(plateSize===1?'button':'buttons')+'">'+'<i></i>'.repeat(plateSize)+'</div>';
    return wrap('<div class="gc-sets">'+plate+plate+'</div>'+sums(2,plateSize)+times(2,plateSize));
  }
  switch(scene) {
    case 'pairs': return wrap(sets('shoe',3,2)+sums(3,2));
    case 'jumps': return wrap(sets('shoe',3,2)+'<strong>0 ⟶ 2 ⟶ 4 ⟶ 6</strong>'+sums(3,2));
    case 'hands': return wrap(sets('finger',2,5)+sums(2,5)+times(2,5));
    case 'sticks': return wrap(sets('stick',2,10)+times(2,10));
    case 'oneBag': return wrap(sets('button',1,7)+'<strong>1 bag · 7 buttons</strong>');
    case 'manyBags': return wrap(sets('button',7,1)+'<strong>7 bags · 7 buttons</strong>');
    case 'row': return wrap(tray(3,4,{first:true})+'<strong>1 row → 4 muffins</strong>');
    case 'tray': return wrap(tray(3,4)+sums(3,4)+times(3,4));
    case 'turn': return wrap(tray(4,3)+sums(4,3)+times(4,3));
    case 'dots': return wrap(tray(4,3,{dots:true})+sums(4,3));
    case 'fives': return wrap(tray(5,2)+times(5,2)+times(2,5));
    case 'tens': return wrap(tray(10,2,{dots:true})+times(10,2)+times(2,10));
  }
}

export function createGroupCounting({task,state,report,error,finishRound,nearbyChoices}) {
  let phase, visited, drawing, turned;
  function reset() {
    visited = new Set();
    drawing = [];
    turned = false;
    const t=task();
    if(!t) return;
    if(t.mode) phase=t.mode==='turn'?'rotate':t.mode;
    else if(t.item==='button') phase='bags';
    else if(state.stage==='guided') phase=t.item==='shoe'?'predict':'count';
    else phase=t.groups===1?'total':'sum';
  }
  function prompt() {
    const {item,groups,size} = task();
    switch(phase) {
      case 'predict': return 'Three pairs make 6 shoes. Add one more pair. How many shoes will there be?';
      case 'count': return 'Count in '+({2:'twos',5:'fives',10:'tens'})[size]+'. Tap each '+names[item]+' once.';
      case 'bags': return 'Put 1 button in each bag. How many bags will you need?';
      case 'spread': return 'Put one button in each bag. Tap an empty bag or drag a button to it.';
      case 'fill': return 'Finish 2 rows of 5 muffins. Tap each empty space or drag a muffin into it.';
      case 'draw': return drawing.length===groups?'Check the dots in each row. Tap “Check rows”.':'Draw '+groups+' rows of '+size+' dots. Tap a number to draw that many dots in one row.';
      case 'sum': return item==='muffin'?'Which sum shows one number for each row?':
        'Which sum shows one number for each '+names[item]+'?';
      case 'total': return 'How many '+item+'s are there in all?';
      case 'rotate': return 'Will the total change? Tap “Turn the tray” to find out.';
      case 'rows': return 'How many rows do you see now? Count from top to bottom.';
      case 'again': return 'How many muffins are there now? Count in '+({2:'twos',3:'threes',4:'fours'})[groups]+'.';
    }
  }
  function drawBoard() {
    const {groups,size}=task();
    const width=size<5?5:10;
    return '<div class="gc-sketch" style="--step:'+100/width+'%">'+drawing.map(n=>'<div class="gc-line">'+'<i class="gc-dot"></i>'.repeat(n)+'</div>').join('')+
      (drawing.length<groups?'<div class="gc-keys">'+repeat(width,i=>
        '<button class="gc-end" data-end="'+(i+1)+'" aria-label="Draw '+(i+1)+' dots">'+(i+1)+'</button>')+'</div>':'')+'</div>'+
      (drawing.length?'<button class="quiet" data-undo>Undo row</button>':'')+
      (drawing.length===groups?'<button class="primary" data-check>Check rows</button>':'');
  }
  function sumChoices(g,s) {
    const options=[sum(g,s),sum(g-1,s),g===s || s>5 ? sum(g,s-1) : sum(s,g)];
    const offset=(g+s+state.round)%3;
    return '<div class="gc-options">'+options.map((_,i)=>{
      const value=options[(i+offset)%3];
      return '<button class="quiet" data-sum="'+value+'">'+value+'</button>';
    }).join('')+'</div>';
  }
  function board() {
    const {groups:g,size:s,item,mode}=task();
    if(phase==='draw') return wrap((mode==='fill'?tray(g,s):'')+
      '<b>'+drawing.length+' of '+g+' rows drawn</b>'+drawBoard());
    if(phase==='spread') return wrap(
      '<button class="quiet gc-source" data-drag-icon="🟣" data-button>'+groupPicture('button',g-visited.size)+'</button>'+
      '<div class="gc-sets">'+repeat(g,i=>'<button class="gc-set" aria-label="Bag '+(i+1)+'" data-bag="'+i+'" data-basket="'+i+'" '+
        (visited.has(i)?'disabled>'+groupPicture('button',1):'><span class="gc-bag">+</span>')+'</button>')+'</div>');
    let picture;
    if(mode) {
      picture=tray(turned?s:g,turned?g:s,
        {dots:mode==='draw' || mode==='fill',holes:phase==='fill',filled:visited});
    } else if(phase==='bags') picture=sets('button',1,g);
    else picture=sets(item,phase==='predict'?3:g,s,phase==='count'?visited:null);
    if(phase==='total' && s>1 && g>1) picture+='<strong>'+sum(g,s)+' = ?</strong>';
    if(state.roundDone) return wrap(picture+'<strong>'+(
      item==='button'?g+' bags · '+g+' buttons':
      turned?s+' × '+g+' = '+g*s:g+' × '+s+' = '+g*s)+'</strong>');
    let tools='';
    switch(phase) {
      case 'count': tools='<strong>0'+repeat(visited.size,i=>' → '+(i+1)*s)+'</strong>';break;
      case 'bags': tools=nearbyChoices(g);break;
      case 'fill': tools='<button class="quiet gc-source" data-drag-icon="🧁" data-cake>'+muffin+' Muffin</button>';break;
      case 'sum': tools=sumChoices(g,s);break;
      case 'rotate': tools='<button class="primary" data-turn>Turn the tray ↻</button>';break;
      case 'rows': tools=nearbyChoices(s);break;
      default: tools=nearbyChoices(g*s);
    }
    return wrap(picture+tools);
  }
  function advance(next,text='') {
    phase=next;
    report(text,'instruction');
  }
  function fill(index) {
    if(state.roundDone || phase!=='fill' || ![1,task().size+3].includes(index)) return;
    visited.add(index);
    if(visited.size===2) return advance('draw','Each row has 5 muffins.');
    report('One more space to fill.','instruction');
  }
  function spread(index) {
    if(state.roundDone || phase!=='spread' || !Number.isInteger(index) || index<0 || index>=task().groups || visited.has(index)) return;
    visited.add(index);
    if(visited.size===task().groups) return advance('total');
    report('','instruction');
  }
  function drop(source,target) {
    if(source.button!==undefined) return spread(Number(target));
    if(source.cake!==undefined) fill(Number(target));
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    const {groups:g,size:s,item}=task();
    if(phase==='count' && d.count!==undefined) {
      visited.add(Number(d.count));
      if(visited.size===g) return advance('sum','You counted '+counts(g,s)+'.');
      const next=Array.from({length:g},(_,i)=>i).find(i=>!visited.has(i));
      return report(visited.size*s+' '+item+'s so far.','gc-group-'+next);
    }
    if(d.bag!==undefined) return spread(Number(d.bag));
    if(d.button!==undefined) return report('Tap an empty bag to put the button in it.','instruction');
    if(phase==='fill') {
      if(d.hole!==undefined) return fill(Number(d.hole));
      if(d.cake!==undefined) return report('Tap an empty space to put the muffin there.','instruction');
    }
    if(phase==='draw') {
      if(d.end && drawing.length<g) drawing.push(Number(d.end));
      else if(d.undo!==undefined) drawing.pop();
      else if(d.check!==undefined && drawing.length===g) {
        if(drawing.every(n=>n===s)) return advance('sum');
        drawing = drawing.filter(n=>n===s);
        return error('I kept the rows with '+s+' dots. Draw each missing row with '+s+' dots.','instruction');
      } else return;
      return report(drawing.length===g?'Tap Check rows.':'','instruction');
    }
    if(phase==='sum' && d.sum) {
      if(d.sum!==sum(g,s)) return error('Use '+s+' for each '+(item==='muffin'?'row':names[item])+'. Count how many times you need it.','instruction');
      if(state.stage==='guided' && !task().mode) return finishRound('Each '+names[item]+' adds '+s+' more.');
      return advance('total',d.sum+' is right.');
    }
    if(phase==='rotate' && d.turn!==undefined) {
      turned=true;
      return advance('rows');
    }
  }
  function answer(n) {
    if(state.roundDone) return;
    const {groups:g,size:s,item,mode}=task();
    if(phase==='bags') {
      if(n!==g) return error('Each button needs its own bag. Count the buttons.','instruction');
      return advance('spread');
    }
    if(phase==='rows') {
      if(n!==s) return error('Count the lines across. Start with the top one.','instruction');
      return advance('again',s+' rows with '+g+' in each.');
    }
    if(!['predict','total','again'].includes(phase)) return;
    if(n!==g*s) return error(phase==='predict'?'One more pair means 2 more shoes.':item==='button'?
      'Each bag holds one button. Count the bags.':'Count each group once. Add '+(turned?g:s)+' each time.','instruction');
    if(phase==='predict') return advance('count','Yes! Let’s check by counting.');
    if(phase==='again') return finishRound('Still '+g*s+'! Turning the tray keeps the total the same.');
    if(mode) return advance('rotate',g*s+' muffins.');
    finishRound(item==='button'?'The same '+g+' buttons fit in one bag or '+g+' little bags.':sum(g,s)+' = '+g*s+'.');
  }
  function hint() {
    const {groups:g,size:s,item}=task();
    report(phase==='draw'?(drawing.length===g?'Count the dots across each row. Tap Undo row to change the last row.':'Tap '+s+' to draw a line of '+s+' dots.'):
      phase==='fill'?'Tap each space marked with a plus sign.':
      phase==='again'?'Count from the top row. '+counts(s,g)+'.':
      phase==='total' && task().mode?'Count from the top row. '+counts(g,s)+'.':
      phase==='rows'?'Follow each row across. Count the rows from the top.':
      phase==='rotate'?'Turning the tray moves the muffins. None fall off.':
      phase==='predict'?'Start at 6 and count 2 more.':item==='button'?'Moving the buttons does not change how many you have.':
      'Count '+(turned?g:s)+' for each '+(item==='muffin'?'row':names[item])+'.','hint');
  }
  return {reset,teachingArt,board,prompt,handle,answer,drop,hint};
}
