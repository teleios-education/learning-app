import { tenFrame } from './boards.js';
import { animateOnes, bundle, looseLabel, singles, teachingArt, total } from './stick-models.js';

export function createBundleTen({ activity, lesson, task, state, report, error, finishRound }) {
  let step, loose, packed;
  const guided = () => state.stage==='guided';
  const amount = () => (packed ? 10 : 0) + loose;
  const controls = html => `<div class="frame-actions bundle-actions">${html}</div>`;
  const button = (action,text) => `<button class="quiet" id="${action}" data-action="${action}">${text}</button>`;

  function reset() {
    const t = task();
    loose = t.startLoose ?? 0;
    packed = !t.pack;
    step = 'build';
    if (t.tie) step = 'tie';
    if (t.predict) step = 'predict';
    if (t.picture) step = 'picture';
    if (t.takeAway) step = 'take-away';
  }

  function prompt() {
    const {speech} = lesson();
    switch (step) {
      case 'tie': return speech.trade;
      case 'inside': return 'How many sticks are inside the bundle?';
      case 'why': return 'Why do we write 0 in the Ones box?';
      case 'predict': return 'If we add one loose stick, which box will change?';
      case 'take-away': return 'There are 12 sticks. If you take away 1 loose stick, how many will be left?';
      case 'picture': return 'Which picture shows 12 sticks?';
      case 'build':
        if (!packed) return 'Put the bundle in the basket. Tap it or drag it in.';
        if (!guided()) return speech['shop'+task().count];
        if (amount()===task().count) return 'You have '+amount()+' sticks. Tap Check my sticks.';
        return amount()<task().count ? 'Make '+task().count+' sticks. Add 1 loose stick.' : 'Take 1 loose stick away.';
      case 'tens': return speech.tens;
      case 'ones': return guided() && !loose ? speech.emptyOnes : speech.ones;
      case 'number': return guided() ? 'How many sticks are there altogether?' : 'Choose the total number of sticks to deliver the order.';
    }
  }

  function column(place,title,art,label,value) {
    const active = step===place;
    return `<div class="bundle-column${active?' bundle-column-active':''}"><strong>${title}</strong>${art}
      <span class="bundle-label">${label}</span>
      <output aria-label="Digit in the ${place} box">${value ?? '?'}</output>
      ${active?`<div class="bundle-digits">${[0,1,2].map(n =>
        `<button class="number" id="${place}-${n}" data-place="${place}" data-digit="${n}">${n}</button>`).join('')}</div>`:''}</div>`;
  }

  function places() {
    return `<div class="bundle-columns">
      ${column('tens','Tens',bundle,'Bundle of 10',step==='tens'?null:1)}
      ${column('ones','Ones',singles(loose),loose?'Loose sticks':'No loose sticks',['why','done','predict'].includes(step)?loose:null)}
    </div>`;
  }

  function basket() {
    return `<div class="stick-basket" data-basket="order" role="group" aria-label="Stick basket">
      ${packed ? bundle+singles(loose) : '🧺 Empty basket'}</div>`;
  }

  function buildBoard() {
    const t=task();
    const order=guided() ? `<div class="bundle-tally"><span>Make <strong>${t.count}</strong></span><span>You have <strong>${amount()}</strong></span></div>`
      : `<strong>🏪 The Little Stick Shop</strong><span>${t.customer} needs <b>${t.count} sticks</b> for ${t.order}.</span>`;
    if (!packed) return order+basket()+`<button class="quiet" data-action="pack" id="pack" data-drag-icon="🪵">${bundle}1 bundle</button>`;
    return order+basket()+controls(`
      <button class="quiet" id="add-stick" data-action="add-stick" data-drag-icon="🪵" ${loose===2?'disabled':''}>${singles(1)}Add 1 stick</button>
      <button class="quiet" id="undo-stick" data-action="undo-stick" ${!loose?'disabled':''}>Remove 1 stick</button>
      <button class="primary" id="check-sticks" data-action="check-sticks">Check my sticks</button>`);
  }

  function content() {
    switch (step) {
      case 'tie': return tenFrame(10,'<i class="loose-stick"></i>','stick')+
        '<button class="primary" id="bundle-sticks" data-action="bundle-sticks">Tie ten sticks together</button>';
      case 'inside': return bundle+controls(button('one','1 stick')+button('ten','10 sticks'));
      case 'why': return places()+controls(button('no-loose','No loose sticks')+button('no-bundle','No bundles'));
      case 'predict': return places()+controls(button('change-tens','Tens')+button('change-ones','Ones'));
      case 'picture': return '<div class="load-pictures">'+[2,1].map(n=>button('picture-'+n,bundle+singles(n))).join('')+'</div>';
      case 'build': return buildBoard();
      case 'take-away':
      case 'number': {
        const numbers = state.alternate ? [12,10,11] : [11,12,10];
        const prefix = step==='take-away' ? 'left-' : 'total-';
        return basket()+controls(numbers.map(n=>button(prefix+n,n)).join(''));
      }
      case 'done': return places()+total(loose);
      default: return places();
    }
  }

  function move(next,message='') {
    step=next;
    report(message,'instruction');
  }

  function finish() {
    step='done';
    const message = loose ? '10 in the bundle and '+looseLabel(loose)+' make '+amount()+' sticks!' : 'One bundle and no loose sticks make 10!';
    finishRound(guided()?message:`${task().customer} got ${amount()} sticks! ${message}`);
  }

  function build(action) {
    if (!packed) {
      if (action==='pack') {
        packed=true;
        report('The bundle holds 10 sticks.', 'instruction');
      }
      return;
    }
    if (action==='add-stick' || action==='undo-stick') {
      const next = loose+(action==='add-stick'?1:-1);
      if (next<0 || next>2) return;
      loose=next;
      return report('',loose===2 || !loose ? 'check-sticks' : action);
    }
    if (action!=='check-sticks') return;
    const diff=task().count-amount();
    if (diff) return error(`You have ${amount()} sticks. ${diff>0?'Add':'Remove'} ${looseLabel(Math.abs(diff))} to make ${task().count}.`,diff>0?'add-stick':'undo-stick');
    move('tens');
  }

  function handle({dataset:{action,place,digit}}) {
    if (state.roundDone) return;
    if (step==='tie' && action==='bundle-sticks') return move('inside','The ribbon holds the sticks together.');
    if (step==='inside') {
      if (action==='ten') return move('tens','Yes! The bundle still has 10 sticks.');
      if (action==='one') return report('That is one bundle. Count the sticks inside it.', 'instruction');
    }
    if (step==='predict') {
      if (action==='change-ones') return move('build','Yes! The bundle stays the same.');
      if (action==='change-tens') return report('We are adding a loose stick. The bundle stays the same.', 'instruction');
    }
    if (step==='picture') {
      if (action==='picture-2') return move('build','Yes! Now make 12 from 11.');
      if (action==='picture-1') return report('That is 10 and 1 more. Look for 2 loose sticks.', 'instruction');
    }
    if (step==='take-away' && action?.startsWith('left-')) {
      if (action!=='left-11') return error('There are 2 loose sticks. Cover one with your finger. Count again.', 'instruction');
      return move('build','Yes! Now take 1 stick out of the basket.');
    }
    if (step==='build') return build(action);
    if (step==='tens' && place==='tens') {
      if (Number(digit)!==1) return error('Look for the green ribbon. How many bundles can you see?', 'tens-'+digit);
      return move('ones','We write 1 because we have one bundle of 10 sticks.');
    }
    if (step==='ones' && place==='ones') {
      if (Number(digit)!==loose) return error(loose?'Count only the sticks outside the green ribbon.':'There are no loose sticks. Choose 0.', 'ones-'+digit);
      if (task().tie) return move('why');
      return move('number');
    }
    if (step==='why') {
      if (action==='no-loose') return move('number','Right! Zero means no loose sticks.');
      if (action==='no-bundle') return report('The bundle is in Tens. Look in the Ones box.', 'instruction');
    }
    if (step==='number' && action?.startsWith('total-')) {
      if (action!=='total-'+amount()) return error(loose
        ? 'Start at 10 for the bundle. Count on for each loose stick.'
        : 'There are 10 sticks in the bundle and none outside it.', 'instruction');
      finish();
    }
  }

  function hint() {
    const hints = {
      tie:'Five sticks in each row make 10 altogether.', inside:'Count the sticks, not the ribbon.',
      build:'One bundle holds 10 sticks. Count on for each loose stick.',
      tens:'Count the green ribbons.', ones:'Count the sticks outside the bundle.',
      predict:'Loose sticks go in Ones.', picture:'Start at 10 and count on to 12.',
      'take-away':'Keep the bundle. Imagine taking away just one loose stick.',
      why:'Look for sticks outside the bundle.', number:'Start with 10. Count the loose sticks too.',
    };
    report(hints[step],'hint');
  }

  return {reset,teachingArt,prompt,board:()=>`<div class="stick-order">${content()}</div>`,handle,hint,
    afterRender(){ if(state.stage==='intro') animateOnes(activity); },
    drop(data,target){ if (target==='order' && step==='build' && !state.roundDone) build(data.action); },
  };
}
