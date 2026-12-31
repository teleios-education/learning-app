import { toyPark, toyPicture } from './toy-park.js';

const fruit = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="play-apple" viewBox="0 0 100 104">
    <path d="M50 38Q55 20 44 10" fill="none" stroke="#743522" stroke-linecap="round" stroke-width="7"/>
    <path d="M52 24Q52 4 82 6Q76 26 52 24" fill="#379e39"/>
    <path d="M50 30C4 8 -4 61 24 92Q33 101 50 95Q67 101 76 92C104 61 96 8 50 30Z" fill="#ef3939" stroke="#af232b" stroke-width="4"/>
    <path d="M23 51Q24 40 33 39" stroke="#ffb5a2" stroke-linecap="round" fill="none" stroke-width="8"/>
  </symbol>
  <symbol id="play-banana" viewBox="0 0 100 104">
    <path d="M9 76Q65 78 71 24L66 10L78 7L83 21Q107 96 17 92L7 85Z" fill="#ffdd42" stroke="#995120" stroke-width="4"/>
    <path d="M22 84Q70 83 80 43" fill="none" stroke="#efa62a" stroke-width="5"/>
    <path d="M6 80L12 87M66 10L78 7" stroke="#733d26" stroke-width="7"/>
  </symbol>
</defs></svg>`;

function basket(contents, target = '', tag = '') {
  return `<div class="count-basket" ${target}><span class="basket-handle"></span>
    <div class="packed-fruit">${contents}</div>
    <span class="basket-weave"></span><span class="basket-rim"></span>${tag}</div>`;
}

function picnic(packed, loose, playable) {
  return `<div class="picnic-park">${toyPark()}${fruit}
    <div class="picnic-row">${toyPicture('bear')}${basket(packed, playable ? 'data-basket="picnic"' : '')}</div>
    <div class="blanket" ${playable ? 'data-basket="blanket"' : ''}>${loose}</div></div>`;
}

const words = ['one', 'two', 'three', 'four', 'five'];
const replay = '<button class="quiet picnic-replay" data-action="picnic-replay">Watch again</button>';

function teachingArt(scene) {
  if (scene === 'pack') {
    const packed = [1,2,3].map(n => `<span class="snack demo-apple">${toyPicture('apple')}<b>${n}</b></span>`).join('');
    const loose = words.map((_,i) => `<span class="snack">${i<3?'':toyPicture('apple')}</span>`).join('');
    return picnic(packed, loose, false) + '<strong class="picnic-stop">Stop! Teddy has 3 apples.</strong>' + replay;
  }
  const apples = words.map((word,i)=>`<span class="example-item" style="--item:${i};--offset:${i%2?1:-1}">
    ${toyPicture('apple')}<b>${i+1}</b>${scene==='move'?'':word}</span>`).join('');
  return `<div class="worked-example picnic-five picnic-${scene}">${toyPark()}${fruit}${apples}</div>${replay}`;
}

// Animate from the actual blanket slots so the demonstration also fits narrow screens.
function showPacking(activity) {
  const slots = activity.querySelectorAll('.blanket .snack');
  const apples = activity.querySelectorAll('.demo-apple');
  if (!apples.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  apples.forEach((apple,i)=>{
    const from = slots[i].getBoundingClientRect();
    const to = apple.getBoundingClientRect();
    const start = `translate(${from.left-to.left}px,${from.top-to.top}px)`;
    const delay = 800 + i*1300;
    apple.animate([{transform:start},{transform:'translate(0,0)'}],{delay,duration:800,fill:'backwards',easing:'ease-in-out'});
    apple.querySelector('b').animate([{opacity:0},{opacity:1}],{delay:delay+750,duration:180,fill:'backwards'});
  });
  activity.querySelector('.picnic-stop').animate([{opacity:0},{opacity:1}],{delay:4450,duration:250,fill:'backwards'});
}

export function createPicnic({ activity, state, task, choices, report, error, finishRound, render }) {
  let packed, recount, mistakes;
  const guided = () => state.stage==='guided';
  function reset() {
    packed = [];
    recount = null;
    mistakes = 0;
  }
  function prompt() {
    const {toy,count,pack} = task();
    if (pack) return `Teddy needs ${count} ${toy}s. Tap or drag them into the basket.`;
    if (packed.length<count) return 'Count the apples. Tap or drag them into the basket one at a time.';
    if (recount && recount.length<count) return 'Tap each apple in the basket once. Count out loud.';
    return 'How many apples are in the basket? Choose the number.';
  }
  function board() {
    const {toy,count,pack} = task();
    function snack(i,inside) {
      const action = !inside ? 'count' : pack ? 'unpack' : 'recount';
      const order = recount?.indexOf(i) ?? -1;
      const number = order>=0 ? order+1 : guided() && inside && !recount ? packed.indexOf(i)+1 : 0;
      const art = toyPicture(toy) + (number ? `<b>${number}</b>` : '');
      if (state.roundDone || (action==='recount' && !recount)) return `<span class="snack" role="img" aria-label="${toy}">${art}</span>`;
      const verb = !inside ? 'Pack' : pack ? 'Put back' : 'Count';
      const attr = action==='recount' ? `aria-pressed="${order>=0}"` : `data-drag-icon="${toy}"`;
      return `<button class="snack" id="${action}-${i}" data-${action}="${i}" ${attr} aria-label="${verb} ${toy} ${i+1}">${art}</button>`;
    }
    const loose = Array.from({length:pack??count},(_,i)=>packed.includes(i)?'':snack(i,false)).join('');
    const park = picnic(packed.map(i=>snack(i,true)).join(''),loose,!state.roundDone);
    if (state.roundDone) return park;
    if (!pack) return park + (!loose && (!recount || recount.length===count) ? choices() : '');
    return park + `<div class="lesson-steps">
      <button class="quiet" data-action="undo-snack" ${packed.length?'':'disabled'}>Put one back</button>
      <button class="primary" id="check-picnic" data-action="check-picnic">Check my basket</button></div>`;
  }
  function change(i,inside) {
    const {count,pack} = task();
    if (state.roundDone || packed.includes(i)===inside || (!inside && !pack)) return;
    if (inside) packed.push(i);
    else packed = packed.filter(n=>n!==i);
    const next = Array.from({length:pack??count},(_,j)=>j).find(j=>!packed.includes(j));
    const focus = pack && packed.length>=count ? 'check-picnic' : next===undefined ? 'instruction' : 'count-'+next;
    report(guided() && packed.length ? `You have ${packed.length} ${task().toy}${packed.length===1?'':'s'}.` : '', focus);
  }
  function check() {
    const {toy,count} = task();
    const diff = count-packed.length;
    if (!diff) return finishRound(`You packed exactly ${count} ${toy}s!`);
    mistakes++;
    if (guided() || mistakes>1) {
      const help = diff>0 ? `Add ${diff} more.` : `Put ${-diff} back on the blanket.`;
      return error(`Teddy needs ${count} ${toy}s. You have ${packed.length}. ${help}`, 'check-picnic');
    }
    error(diff>0 ? `Teddy needs more ${toy}s. Count what you have.` :
      `Too many ${toy}s! Tap one in the basket to put it back.`, 'check-picnic');
  }
  function handle({dataset:{action,count,unpack,recount:mark}}) {
    if (action==='picnic-replay') return render('instruction');
    if (state.roundDone) return;
    if (action==='undo-snack' && packed.length) return change(packed.at(-1),false);
    if (action==='check-picnic') return check();
    if (count!==undefined) return change(Number(count),true);
    if (unpack!==undefined) return change(Number(unpack),false);
    if (mark!==undefined && recount) {
      if (recount.includes(Number(mark))) return report('You counted this apple already.', 'recount-'+mark);
      recount.push(Number(mark));
      const next = packed.find(i=>!recount.includes(i));
      report(next===undefined?'The last number tells you how many.':'', next===undefined?'instruction':'recount-'+next);
    }
  }
  function answer(n) {
    if (state.roundDone || task().pack || packed.length!==task().count || (recount && recount.length!==packed.length)) return;
    if (n===packed.length) return finishRound(`Yes! You packed ${n} apples.`);
    recount = [];
    error('Let’s count together again.', 'recount-'+packed[0]);
  }
  function drop({count,unpack},basket) {
    if (count!==undefined && basket==='picnic') change(Number(count),true);
    if (unpack!==undefined && basket==='blanket') change(Number(unpack),false);
  }
  function hint() {
    report(task().pack ? `Stop at ${task().count}. Tap a snack in the basket to put it back.`
      : 'Say one number for each apple. The last number tells you how many.', 'hint');
  }
  return {reset, prompt, board, handle, answer, drop, hint, teachingArt,
    afterRender() { if (state.stage==='intro') showPacking(activity); }};
}
