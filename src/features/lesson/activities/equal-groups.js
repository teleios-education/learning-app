const examples = {
  extra: ['grape',[2,2,3]], same: ['grape',[2,2,2]], spread: ['grape',[2,2,2]],
  before: ['egg',[1,3]], after: ['egg',[2,2]], first: ['plum',[3,0]],
  six: ['plum',[3,3],'3 + 3 = 6'], uneven: ['plum',[2,4],'2 + 4 = 6'],
  fixed: ['plum',[3,3],'3 + 3 = 6'], wings: ['spot',[2,2],'2 + 2 = 4'],
};
const vessel = item => item === 'egg' ? 'nest' : item === 'spot' ? 'wing' : 'plate';
const piece = item => '<i aria-hidden="true" class="eg-piece eg-'+item+'"></i>';
const wrap = html => '<div class="eg-garden">'+html+'</div>';
const pick = (key,label) => '<button class="quiet" id="eg-'+key+'" data-pick="'+key+'">'+label+'</button>';

function groups(item, counts, { active, selected, spread, labels } = {}) {
  const shape = vessel(item);
  return '<div class="eg-groups eg-'+shape+'s">'+counts.map((n,i)=>{
    const label = shape+' '+(i+1)+', '+n+' '+item+(n===1?'':'s');
    const props = active ? 'id="eg-group-'+i+'" data-group="'+i+'" data-basket="'+i+'"'+
      (active==='move' ? ' aria-pressed="'+(selected===i)+'" data-drag-icon="'+({egg:'🥚',plum:'🟣',grape:'🟢'})[item]+'"' : '') : 'role="img"';
    const tag = active ? 'button' : 'div';
    return '<'+tag+' '+props+' aria-label="'+label+'" class="eg-holder">'+
      '<span class="eg-dish eg-'+shape+(spread && i===1?' eg-wide':'')+'">'+piece(item).repeat(n)+'</span>'+
      (labels?'<b>'+n+'</b>':'')+'</'+tag+'>';
  }).join('')+'</div>';
}

export function createEqualGroups({ task, state, report, error, finishRound }) {
  let counts, selected, predicted, moved, history;
  function reset() {
    counts = [...(task()?.counts ?? [])];
    history = [];
    selected = null;
    predicted = moved = false;
  }
  function teachingArt(scene) {
    const [item,values,sum] = examples[scene];
    return wrap(groups(item,values,{ labels:true, spread:scene==='spread' })+(sum?'<strong>'+sum+'</strong>':''));
  }
  const matches = () => counts.every(n=>n===counts[0]);
  const moving = () => task().kind==='move' || task().kind==='explain';
  function prompt() {
    const { kind,item,goal } = task();
    const box = vessel(item);
    if(kind==='compare') return 'Count the '+item+'s. Does each '+box+' have the same number?';
    if(kind==='fill') return 'Put '+goal+' eggs in each nest. Tap a nest or drag an egg to it. Then tap Check.';
    if(kind==='double') return predicted
      ? 'Make the wings match. Tap the right wing or drag spots onto it. Then tap Check.'
      : 'The left wing has '+counts[0]+' spots. How many spots will there be in all when both wings match?';
    if(moved) return 'At first, one plate had '+task().counts[0]+' plums and the other had '+task().counts[1]+'. Why wasn’t that double '+counts[0]+'?';
    if(selected!==null) return 'Tap the '+box+' where you want to put the '+item+'.';
    return 'Move one '+item+' to make the '+box+'s match. Drag it across or tap one '+box+' and then another.';
  }
  function board() {
    const { kind,item } = task();
    const done = state.roundDone;
    const adding = kind==='fill' || predicted;
    const active = done || moved ? null : moving() ? 'move' : adding ? 'add' : null;
    const n = counts[0];
    let html = groups(item,counts,{active,selected,spread:kind==='compare',labels:done});
    if(done) return wrap(html+(kind==='double'||kind==='explain'?'<strong>'+n+' + '+n+' = '+2*n+'</strong>':''));
    if(kind==='compare') html += pick('yes','Yes')+pick('no','No');
    else if(moved) html += '<b>Before: '+task().counts.join(' + ')+'</b>'+
      pick('same','Both plates had the same number')+pick('different','One plate had more');
    else if(kind==='double' && !predicted) {
      const options = n===5 ? [n,2*n,2*n-1] : [2*n,n,2*n+1];
      html += options.map(x=>pick(x,x)).join('');
    } else if(adding) {
      html += '<button id="eg-add" class="quiet" data-drag-icon="'+(item==='egg'?'🥚':'⚫')+'" data-add="1">'+piece(item)+' Add '+(item==='egg'?'an egg':'a spot')+'</button>'+
        '<button class="quiet" data-undo="1">Undo</button><button class="primary" data-check="1">Check</button>';
    }
    return wrap(html);
  }
  function add(i) {
    const {kind} = task();
    if(kind!=='fill' && !predicted) return;
    if(predicted && i!==1) return report('Keep the left wing as it is. Add spots to the right wing.','eg-group-1');
    if(counts[i]>=6) return report('That is full. Tap Undo to take one back.','eg-add');
    counts[i]++;
    history.push(i);
    report('', 'eg-group-'+i);
  }
  function move(from,to) {
    if(from===to || moved || !counts[from]) return;
    selected=null;
    const next = counts.map((n,i)=>n+(i===to?1:i===from?-1:0));
    if(!next.every(n=>n===next[0])) return error('Start with the fullest '+vessel(task().item)+'. Move one to the one with the fewest.','eg-group-'+from);
    counts=next;
    if(task().kind==='explain') {
      moved=true;
      return report('The plates match now.', 'instruction');
    }
    finishRound('Each '+vessel(task().item)+' has '+counts[0]+'. The groups are equal!');
  }
  function drop(source,target) {
    if(state.roundDone || !Number.isInteger(counts[Number(target)])) return;
    if(source.add) add(Number(target));
    else if(moving() && source.group!==undefined) move(Number(source.group),Number(target));
  }
  function handle({dataset:d}) {
    if(state.roundDone) return;
    const { kind,goal,item } = task();
    if(d.group!==undefined) {
      const i=Number(d.group);
      if(!moving()) return add(i);
      if(selected!==null && selected!==i) return move(selected,i);
      selected=selected===i?null:i;
      return report('','eg-group-'+i);
    }
    if(d.add) return predicted ? add(1) : report('Tap a nest to put the egg in it.','instruction');
    if(d.undo) {
      if(history.length) counts[history.pop()]--;
      return report('','eg-add');
    }
    if(d.check) {
      const target = goal ?? counts[0];
      if(!counts.every(n=>n===target)) return error(counts.some(n=>n>target)?
        'There are too many. Tap Undo and count again.':'Count again. Which '+vessel(item)+' needs more?', 'instruction');
      return finishRound(predicted?'Double '+target+' is '+2*target+'!':'Every nest has '+target+' eggs!');
    }
    if(!d.pick) return;
    if(kind==='compare') {
      if((d.pick==='yes')!==matches()) return error('Count each group again. Look at how many there are, even when they are spread out.','instruction');
      return finishRound(matches()?'They match! Each group has '+counts[0]+'.':'You spotted it! The groups have '+counts.join(', ')+'.');
    }
    if(moved) return d.pick==='different' ? finishRound('Yes! A double needs two equal groups.') :
      error('Look at the first two numbers. Were they the same?','instruction');
    if(kind==='double' && !predicted) {
      if(Number(d.pick)!==2*counts[0]) return error('Count '+counts[0]+' spots, then count '+counts[0]+' more.','instruction');
      predicted=true;
      report('Let’s check your idea.', 'eg-group-1');
    }
  }
  function hint() {
    report(moved?'Compare the numbers after “Before”.':moving()?'Start with the group that has the most.':
      task().kind==='double'?'Each spot on the left needs a partner on the right. Count both wings.':
      'Count each group from the start. Check if the numbers match.','hint');
  }
  return {reset, teachingArt, board, prompt, handle, drop, hint};
}
