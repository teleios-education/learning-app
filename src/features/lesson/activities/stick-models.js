export const bundle = '<div class="stick-bundle" role="img" aria-label="One bundle of ten sticks">' + '<i></i>'.repeat(10) + '</div>';
export const singles = n => `<div class="loose-sticks" role="img" aria-label="${looseLabel(n)}">${'<i></i>'.repeat(n)}</div>`;
export const looseLabel = n => `${n || 'No'} loose stick${n === 1 ? '' : 's'}`;
export const total = n => `<div class="shop-total">1<em>${n}</em> sticks</div>`;

function countingSticks() {
  const sticks = Array.from({length:10},(_,i) => {
    const x = (i%5-2)*42;
    const y = i<5 ? -42 : 42;
    return `<span style="--i:${i};--x:${x}px;--y:${y}px;--end:${(i-4.5)*11}px"><b>${i+1}</b></span>`;
  }).join('');
  return `<div class="tie-example">
    <div class="count-sticks" role="img" aria-label="Two rows of five sticks tied into one bundle">${sticks}<i></i></div>
    <strong>5 and 5 make 10. Still 10 sticks!</strong></div>`;
}

export function teachingArt(scene) {
  if (scene==='tied') return countingSticks();
  if (scene==='side') return `<div class="shop-line">${[0,1,2].map(n =>
    `<div>${bundle}${singles(n)}<strong>1<em>${n}</em></strong></div>`).join('')}</div>`;
  const left = scene==='left';
  const changing = scene==='change';
  return `<div class="bundle-columns stick-demo">
    <div class="bundle-column ${left?'bundle-column-active':''}"><strong>Tens</strong>${bundle}1 bundle<output>1</output></div>
    <div class="bundle-column ${left?'':'bundle-column-active'}"><strong>Ones</strong>
      ${singles(0)}<span class="bundle-label">No loose sticks</span><output>${left?'?':0}</output>
    </div></div>
    ${left?'':total(0)}
    ${changing?'<strong class="change-cue">Start with 10 sticks.</strong>':''}`;
}

// Update just the right column so the child sees the same bundle throughout.
export function animateOnes(activity) {
  const cue = activity.querySelector('.change-cue');
  if (!cue) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cue.textContent = '10 → 11 → 12 → 11 → 10';
    return;
  }
  const column = activity.querySelector('.stick-demo .bundle-column-active');
  const sticks = column.querySelector('.loose-sticks');
  function change(index) {
    if (!cue.isConnected) return;
    const n = [1,2,1,0][index];
    if (index<2) sticks.append(document.createElement('i'));
    else sticks.lastElementChild.remove();
    sticks.setAttribute('aria-label',looseLabel(n));
    column.querySelector('.bundle-label').textContent = looseLabel(n);
    const digit = column.querySelector('output');
    digit.textContent = n;
    digit.animate([{transform:'scale(1.25)',background:'#ffdf8d'}, {transform:'scale(1)'}],600);
    activity.querySelector('.shop-total em').textContent = n;
    cue.textContent = index<2 ? 'Add 1 stick.' : 'Take 1 stick away.';
    if (index<3) setTimeout(()=>change(index+1),1900);
  }
  setTimeout(()=>change(0),1500);
}
