import { sticks } from './stick-street.js';
import { lineCards } from './number-line.js';

const labels={
  town:['Tower','House','homes','🏢','🏠'],
  shop:['Pack','Pencil','pencils','📦','✏️'],
  sticks:['Bundle','Stick','sticks','10','1'],
};
const wrap=html=>'<section class="builder">'+html+'</section>';
const digits=(tens,ones)=>'<div class="city-digits"><span>Tens<b>'+tens+'</b></span><span>Ones<b>'+ones+'</b></span></div>';

function objects(kind,tens,ones) {
  if (kind==='sticks') return sticks(tens*10+ones,ones>=10);
  const shop=kind==='shop';
  return '<div class="city-pieces" role="img" aria-label="'+tens+' '+(shop?'packs and '+ones+' loose pencils':'towers and '+ones+' houses')+'">'+
    ('<span class="'+(shop?'pencil-pack':'tower')+'"></span>').repeat(tens)+
    ('<span>'+(shop?'✏️':'🏠')+'</span>').repeat(ones)+'</div>';
}
function teachingArt(scene) {
  if (scene==='town' || scene==='shop') return wrap(objects(scene,3,2)+'<strong>30 + 2 = 32 '+labels[scene][2]+'</strong>');
  if (scene==='digits') return wrap(sticks(32)+digits(3,2));
  if (scene==='build') return wrap(sticks(32)+'<div class="build-line"><span>0</span><span>10</span><span>20</span><span>30</span><b>32</b></div>');
  const open=scene==='open';
  const display=loose=>sticks(32,loose)+'<strong>'+(loose?'20 + 12':'30 + 2')+' = 32</strong>';
  return wrap(display(!open)+'<span>↓ '+(open?'Untie 1 bundle':'Tie 10 sticks')+'</span>'+display(open));
}

export function createCity({task,state,report,error,finishRound}) {
  let phase,tens,ones;
  const kind=()=>labels[task().kind]?task().kind:'sticks';
  const total=()=>10*tens+ones;
  function reset() {
    const {kind,start,count}=task();
    const tying=kind==='tie';
    tens=tying?Math.floor(count/10)-1:start/10;
    ones=tying?10+count%10:0;
    phase=tying?'tie':'build';
  }
  function prompt() {
    const {count}=task();
    switch(phase) {
      case 'build': {
        const goal=kind()==='shop'?'The shop needs '+count+' pencils.':kind()==='town'?'Build '+count+' homes.':'Make '+count+' sticks.';
        return goal+' Tap or drag the pieces you need.';
      }
      case 'tens': return 'How many bundles are there? Put that number under Tens.';
      case 'ones': return 'How many loose sticks are there? Put that number under Ones.';
      case 'open': return 'What will happen to the total? Tap “Untie 1 bundle” to find out.';
      case 'tie': return 'Make a new bundle from the loose sticks. Tap “Tie 10 sticks”.';
      case 'loose': return 'How many sticks are loose now? Choose a number.';
      case 'prove': return 'Count the bundles and the loose sticks. How many sticks are there altogether?';
    }
  }
  function tools() {
    const [big,small,,bigIcon,smallIcon]=labels[kind()];
    function control(name,icon,value,max,amount) {
      return '<div><button class="quiet" id="add-'+amount+'" data-change="'+amount+'" data-drag-icon="'+icon+'" '+
        (value>=max?'disabled':'')+'>+ '+name+' ('+amount+')</button>'+
        '<button class="quiet" data-change="-'+amount+'" aria-label="Remove one '+name.toLowerCase()+'" '+
        (value?'':'disabled')+'>− '+name+'</button></div>';
    }
    return '<div class="city-tools">'+control(big,bigIcon,tens,10,10)+control(small,smallIcon,ones,9,1)+'</div>'+
      '<button class="primary" id="check-city" data-city="check">Check</button>';
  }
  function correct() {
    if (phase==='tens') return tens;
    if (phase==='ones' || phase==='loose') return ones;
    return total();
  }
  function options() {
    const n=correct();
    const other=phase==='tens'?ones:phase==='ones'?tens:phase==='loose'?Math.abs(ones-10):n-10;
    const values=[n,other,phase==='prove'?n+10:n+1];
    if (values[2]===other) values[2]++;
    const offset=(n+tens)%3;
    return lineCards([...values.slice(offset),...values.slice(0,offset)]);
  }
  function board() {
    const done=state.roundDone;
    const editing=phase==='build' && !done;
    const zone=editing?'pieces':'result';
    let html='<div class="build-zone" data-basket="'+zone+'">'+
      (total()?objects(kind(),tens,ones):'Drop pieces here')+'</div>';
    if (editing) {
      if (state.stage==='guided') html+='<strong>'+10*tens+' + '+ones+' = '+total()+'</strong>';
      return wrap(html+tools());
    }
    if (phase==='tens' || phase==='ones') html+='<div data-basket="result">'+digits(phase==='tens'?'?':tens,'?')+'</div>';
    if (done) return wrap(html+'<strong>'+10*tens+' + '+ones+' = '+total()+'</strong>');
    if (phase==='open' || phase==='tie') {
      return wrap(html+'<button class="primary" id="exchange" data-city="exchange">'+(phase==='open'?'Untie 1 bundle':'Tie 10 sticks')+'</button>');
    }
    return wrap(html+options());
  }
  function clue() {
    if (phase==='tens') return 'Count each tied bundle once.';
    if (phase==='ones' || phase==='loose') return 'Count only the sticks without a band.';
    if (phase==='prove') return 'Each bundle holds 10. Count in tens first. Then count on in ones.';
    if (phase==='tie' || phase==='open') return 'Tying or untying sticks keeps the same number of sticks.';
    return {town:'Each tower has 10 homes. A house has 1.',shop:'Each pack holds 10 pencils. Count loose pencils one at a time.',
      sticks:'Count 10 for each bundle. Count 1 for each loose stick.'}[kind()];
  }
  function change(amount) {
    if (phase!=='build' || state.roundDone) return;
    if (Math.abs(amount)===10) tens=Math.max(0,Math.min(10,tens+amount/10));
    else if (Math.abs(amount)===1) ones=Math.max(0,Math.min(9,ones+amount));
    report('', 'add-'+Math.abs(amount));
  }
  function handle({dataset:d}) {
    if (state.roundDone) return;
    if (d.change) return change(Number(d.change));
    if (phase==='build' && d.city==='check') {
      if (total()!==task().count) return error('You have '+total()+'. '+clue(),'check-city');
      if (kind()!=='sticks') return finishRound('You made '+total()+' '+labels[kind()][2]+'!');
      phase='tens';
      return report('','instruction');
    }
    if (d.city==='exchange' && (phase==='open'||phase==='tie')) {
      const delta=phase==='tie'?1:-1;
      tens+=delta;
      ones-=10*delta;
      phase='loose';
      report('','instruction');
    }
  }
  function answer(n) {
    if (state.roundDone || !['tens','ones','loose','prove'].includes(phase)) return;
    if (n!==correct()) return error(clue(),'answer-'+n);
    if (phase==='prove' && state.stage==='guided' && ones>=10) {
      phase='tie';
      return report('Still '+total()+' sticks! Now tie a bundle again.','instruction');
    }
    if (phase==='prove') return finishRound('Still '+total()+' sticks! We only moved them.');
    if (phase==='ones' && task().kind==='sticks') return finishRound('Yes! '+(tens*10)+' and '+ones+' make '+total()+'.');
    phase={tens:'ones',ones:'open',loose:'prove'}[phase];
    report('','instruction');
  }
  function drop(source,target) {
    if (target==='pieces' && source.change) change(Number(source.change));
    if (target==='result' && source.answer!==undefined) answer(Number(source.answer));
  }
  return {reset,teachingArt,prompt,board,handle,answer,drop,hint:()=>report(clue(),'hint')};
}
