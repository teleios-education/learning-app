const pictures = {
  sock: '<svg width="30" height="34" viewBox="0 0 32 36" aria-hidden="true"><path fill="#ed735b" stroke="#833e34" stroke-width="2" d="M13 2h15v18q0 5-6 8l-10 5C3 37-2 24 6 20l7-3Z"/><path stroke="#fff4cc" stroke-width="4" d="M14 8h13M5 22l6 10"/></svg>',
  button: '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#85cbef" stroke="#214b68" stroke-width="2"/><circle cx="16" cy="16" r="10" fill="none" stroke="#3877a0"/><path stroke="#214b68" stroke-width="4" stroke-dasharray="4" d="M10 12h12M10 20h12"/></svg>',
  shoe: '👟', shell: '🐚',
};
const icon = item => '<span class="play-toy" aria-hidden="true">'+pictures[item]+'</span>';
const row = content => '<div class="partner-row">'+content+'</div>';
const together = item => '<span class="partner-duo">'+icon(item).repeat(2)+'</span>';
const solo = item => '<span class="partner-solo">'+icon(item)+'</span>';
const wrap = content => '<div class="partner-board">'+content+'</div>';
const name = n => n%2 ? 'Odd' : 'Even';
const reason = (n,item) => !n ? 'No socks are left over.' : n%2 ? 'One '+item+' is left over.' : 'Every '+item+' has a partner.';
const many = (n,render) => Array.from({length:n},(_,i)=>render(i)).join('');

function teachingArt(scene) {
  function show(n,item) {
    return row(together(item).repeat(Math.floor(n/2))+(n%2 ? solo(item) : ''))+
      '<strong>'+n+' '+item+'s · '+name(n)+'</strong>';
  }
  if (scene===0) return wrap('<span class="partner-empty">Empty basket</span><strong>0 socks · Even</strong>');
  if (scene==='compare') return wrap(show(5,'shoe')+show(6,'shoe'));
  if (scene==='pack' || scene==='more') {
    const start=scene==='more'?6:0;
    return wrap(row((start ? '<strong>6 packed</strong>' : '')+
      many(start?2:3,i=>'<div>'+together('shoe')+'<strong>'+(start+2*i+2)+'</strong></div>')));
  }
  return wrap(show(scene,'sock'));
}

export function createSockPairs({task,state,report,error,finishRound}) {
  let loose, selected, packed, pointed;
  function reset() {
    loose=new Set(Array.from({length:task()?.n},(_,i)=>i));
    selected=null;
    packed=0;
    pointed=false;
  }
  function prompt() {
    const {n,item,from,pairs}=task();
    if (pairs) {
      if (packed===pairs) return 'How many shoes have you packed altogether?';
      return (from ? 'You have packed '+from+' shoes. ' : '')+'Count in twos. Tap each pair of shoes to pack it.';
    }
    if (!n) return 'The basket is empty. Is 0 even or odd?';
    if (loose.size===1 && !pointed) return 'Tap the '+item+' that has no partner.';
    if (loose.size<2) return 'Look at the '+item+'s. Is '+n+' even or odd?';
    if (selected!==null) return 'Tap another '+item+' to make a pair.';
    return 'Make pairs with '+n+' '+item+'s. Tap two '+item+'s or drag one onto another.';
  }
  function hideTotal() {
    return state.stage==='check' && !state.roundDone && packed===task().pairs;
  }
  function packBoard({from,pairs}) {
    const buttons=many(pairs,i=>'<button class="quiet" data-pack="'+i+'" id="pack-'+i+'" '+
      (i<packed?'disabled':i===packed?'data-next-pair':'')+' aria-label="Pair '+(i+1)+'">'+together('shoe')+
      (i<packed?'<strong>'+(hideTotal() && i===pairs-1?'?':from+2*i+2)+'</strong>':'')+'</button>');
    const total=from+2*pairs;
    const answers=[total-2,total,total+2];
    if (pairs%2) answers.push(answers.shift());
    else if (from) answers.unshift(answers.pop());
    return wrap('<strong>'+(packed===pairs?'All packed!':'Start at '+from)+'</strong>'+row(buttons)+
      (packed===pairs && !state.roundDone ? row(answers.map(n=>'<button class="quiet" data-total="'+n+'" id="total-'+n+'">'+n+'</button>').join('')):''));
  }
  function board() {
    const {item,n,pairs}=task();
    if (pairs) return packBoard(task());
    const ready=!loose.size || pointed;
    const pile=[...loose].map(i=>'<button class="quiet" id="piece-'+i+'" data-piece="'+i+'" aria-label="'+item+' '+(i+1)+
      '" aria-pressed="'+(selected===i)+'" data-basket="partner-'+i+'" data-drag-icon="'+item+'">'+icon(item)+'</button>').join('');
    const made=together(item).repeat(Math.floor((n-loose.size)/2));
    return wrap((!n?'<span class="partner-empty">Empty basket</span>':row(made+(pointed?solo(item):'')))+
      (ready?'':row(pile))+(ready && !state.roundDone ? row(['Even','Odd'].map(label=>
        '<button class="quiet" id="pick-'+label+'" data-parity="'+label+'">'+label+'</button>').join('')):''));
  }
  function join(a,b) {
    if (state.roundDone || a===b || !loose.has(a) || !loose.has(b)) return;
    loose.delete(a);
    loose.delete(b);
    selected=null;
    report('',loose.size?'piece-'+[...loose][0]:'instruction');
  }
  function drop(source,target) {
    if (target.startsWith('partner-')) join(Number(source.piece),Number(target.slice(8)));
  }
  function handle({dataset:d}) {
    if (state.roundDone) return;
    const {n,item,from,pairs}=task();
    if (pairs) {
      if (d.pack!==undefined && packed<pairs) {
        if (Number(d.pack)!==packed) return report('Start with the first pair you have not packed.','pack-'+packed);
        packed++;
        return report(hideTotal()?'':(from+2*packed)+' shoes packed!',packed<pairs?'pack-'+packed:'instruction');
      }
      if (packed!==pairs || !d.total) return;
      if (Number(d.total)!==from+2*pairs) return error('Look at the number before the question mark. Count on 2 more.','total-'+d.total);
      return finishRound('You packed '+d.total+' shoes! Each pair added 2.');
    }
    if (loose.has(Number(d.piece)) && !pointed) {
      const i=Number(d.piece);
      if (loose.size===1) {
        pointed=true;
        return report('You found the '+item+' without a partner!','instruction');
      }
      if (selected!==null && selected!==i) return join(selected,i);
      selected=selected===i?null:i;
      return report('','piece-'+i);
    }
    if (!d.parity || (loose.size && !pointed)) return;
    const why=reason(n,item)+' '+n+' is '+name(n).toLowerCase()+'.';
    if (d.parity!==name(n)) return error(why,'pick-'+d.parity);
    finishRound(why);
  }
  function hint() {
    report(task().pairs?'Start at '+task().from+'. Add 2 for each pair.':
      loose.size>1?'Choose one '+task().item+'. Then choose another one.':
      'One left over means odd. None left over means even.','hint');
  }
  return {reset,teachingArt,prompt,board,handle,drop,hint};
}
