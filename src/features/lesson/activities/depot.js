const row = (icon,n) => Array.from({length:n},(_,i)=>`<span style="--i:${i}">${icon}</span>`).join('');
const parcels = n => `<span class="parcel-load" aria-hidden="true">${row('📦',n)}</span>`;

export function depotExample(scene) {
  if (scene === 'deliver') return `<div class="delivery-example depot-demo">
    <div><small style="--i:0">🍎</small><span style="--i:1">🍎</span><b>🏠🍎</b></div>
    <div><span style="--i:2">⭐</span><b>🏠⭐</b></div></div>`;
  if (scene === 'label6') return `<div class="delivery-example depot-five">
    <div>${row('🍎',5)}</div><b>5 already here</b>
    <div class="extra-apple">🍎</div><b class="six-total">5 and 1 make 6</b></div>`;
  if (scene === 'hats') return `<div class="delivery-example hat-lesson">
    <div class="hat-children">${Array.from({length:6},(_,i)=>`<span style="--i:${i}">🧒<i>🧢</i></span>`).join('')}</div>
    <strong>🧢 🧢</strong><strong class="extra-hats">2 hats left over. There are more hats than children!</strong></div>`;
  const order = scene === 'fewest' ? [6,7,8,9] : [9,8,7,6];
  return `<div class="delivery-example route-example">${order.map((n,i) =>
    `<div style="--i:${i}"><b>${n}</b><span>${'📦'.repeat(n)}</span></div>`).join('')}</div>`;
}

export function createCompareDeliveries({ task, state, report, error, finishRound, lesson }) {
  // Put the smaller group in pairs with the larger group, in any order.
  const paired = new Set();
  let showExtra;
  const remaining = () => Math.min(task().top[2],task().bottom[2]) - paired.size;
  function board() {
    const { top, bottom } = task();
    const [source,target] = top[2]<bottom[2] ? [top,bottom] : [bottom,top];
    return `<section class="delivery-example match-deliveries">
      ${remaining() ? `<button class="quiet" id="partner" data-action="pair" data-drag-icon="${source[0]}">${source[0].repeat(remaining())}</button>` : ''}
      <div class="partner-grid${target[0]==='🧢'?' cap-pairs':''}${showExtra || state.roundDone ? ' show-extra' : ''}">${Array.from({length:target[2]},(_,i)=>{
        const filled=paired.has(i);
        return `<button id="pair-${i}" data-pair="${i}" data-basket="pair-${i}" ${filled || !remaining() ? 'disabled' : ''}>
          <span>${filled ? source[0] : remaining() ? '+' : ''}</span><span>${target[0]}</span></button>`;
      }).join('')}</div>
      ${remaining() ? '' : `<div class="frame-actions">${[top,bottom].map(([icon,label,count],i) =>
        `<button class="quiet" id="answer-${i}" data-answer="${i}" ${state.roundDone ? 'disabled' : ''}>${icon} ${label} ${state.roundDone ? count : ''}</button>`).join('')}</div>`}
    </section>`;
  }
  function pair(i) {
    if (!remaining() || paired.has(i) || !Number.isInteger(i) || i<0 || i>=Math.max(task().top[2],task().bottom[2])) return;
    paired.add(i);
    report('',remaining()?'partner':'instruction');
  }
  function answer(i) {
    if (remaining() || state.roundDone) return;
    const { top, bottom } = task();
    const [more, fewer] = top[2] > bottom[2] ? [top,bottom] : [bottom,top];
    if ([top,bottom][i] !== more) {
      showExtra=true;
      return error('Look at the yellow boxes. Which pictures have no partner?', 'instruction');
    }
    const extra=more[2]-fewer[2];
    const name=more[1].toLowerCase();
    finishRound(`There are ${more[2]} ${name} and ${fewer[2]} ${fewer[1].toLowerCase()}. ${extra===1?'There is 1 extra '+name.slice(0,-1):'There are '+extra+' extra '+name}. So there are more ${name}!`);
  }
  return {board,answer,reset(){paired.clear();showExtra=false;},
    prompt:()=>remaining() ? 'Make pairs. Tap a + or drag a picture to it.' : lesson().speech.compare,
    handle({dataset:d}) {
      if (d.pair!==undefined) pair(Number(d.pair));
      if (d.action==='pair') report('Tap a + to put this picture there.', 'instruction');
    },
    drop(d,target) { if (d.action==='pair' && target.startsWith('pair-')) pair(Number(target.slice(5))); },
    hint(){
      showExtra=!remaining();
      report(remaining()?'Put one picture above each partner.':'Look at the yellow boxes. Which pictures are left over?', 'hint');
    }};
}

export function createParcelAddress({task,state,report,error,finishRound}) {
  let index;
  function deliver(n) {
    if (state.roundDone || index>=task().loads.length) return;
    if (task().loads[index]!==n) return error('There are 5 on top. Count on as you point to each parcel below.', 'instruction');
    index++;
    if (index===task().loads.length) return finishRound('All four houses have their parcels!');
    report(`House ${n} got ${n} parcels!`, 'instruction');
  }
  return {
    reset(){index=0;},
    prompt:()=>'Count the parcels. Tap the house with that number or drag the parcels to it.',
    board(){
      const {loads}=task();
      return `<section class="delivery-example little-driver"><strong>The Little Delivery Driver</strong>
        ${index<loads.length?`<div data-drag-icon="📦" role="img" aria-label="${loads[index]} parcels" class="driver-load">${parcels(loads[index])}</div>`:''}
        <div class="driver-stops">${[8,6,9,7].map(n=>{
          const done=loads.indexOf(n)<index;
          return `<button class="quiet" data-answer="${n}" data-basket="${n}" id="answer-${n}" ${done?'disabled':''}>${done?'✓':'🏠'}<br>${n}</button>`;
        }).join('')}</div></section>`;
    },
    answer:deliver, drop(d,target){if(d.dragIcon==='📦')deliver(Number(target));},
    hint:()=>report('Start at 5. Count the parcels in the second row too.', 'instruction'),
  };
}

export function houseRoute(steps, numbers, showLoads=false) {
  const next = steps.indexOf(null);
  return `<div class="house-route"><ol>${steps.map((n,i) =>
    `<li ${i === next ? 'data-basket="next-step"' : ''}>🏠<b>${n ?? (i === next ? '?' : '')}</b></li>`).join('')}</ol>
    <div class="choices${showLoads?' load-choices':''}">${numbers.filter(n => !steps.includes(n)).map(n =>
      `<button class="number" id="answer-${n}" data-answer="${n}" data-drag-icon="${n}">${n}${showLoads?parcels(n):''}</button>`).join('')}</div></div>`;
}
