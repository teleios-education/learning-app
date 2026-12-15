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

function row(type, amount, number = false) {
  const words = ['one', 'two', 'three', 'four', 'five'];
  return Array.from({ length: amount }, (_, i) => `<span class="example-item" style="--item:${i}">${toyPicture(type)}
    ${number ? `<b>${i + 1}</b>${words[i]}` : ''}</span>`).join('');
}

export function teachingArt(scene) {
  if (scene === 'pack') return picnic(row('apple', 3), row('apple', 2), false);
  let example;
  if (scene === 'mixed') example = row('bear', 1) + row('car', 1) + row('bear', 1);
  if (scene === 'groups') example = `<div>${row('bear', 2, true)}</div><div>${row('car', 1, true)}</div>`;
  if (scene === 'baskets') example = ['bear', 'car'].map(type =>
    basket(row(type, type === 'bear' ? 2 : 1), '', `<span class="example-tag">${toyPicture(type)}</span>`)).join('');
  if (scene === 'three' || scene === 'five') example = row('apple', scene === 'three' ? 3 : 5, true);
  return `<div class="worked-example ${scene}" aria-hidden="true">${toyPark()}${fruit}${example}</div>`;
}

export function picnicBoard({ toy, count, pack }, counted, done, choices, label) {
  function snack(i, inside) {
    if (done || (inside && !pack)) return `<span class="snack" role="img" aria-label="${label}">${toyPicture(toy)}</span>`;
    const action = inside ? 'unpack' : 'count';
    const name = inside ? `Put ${label} ${i + 1} back` : `Pack ${label} ${i + 1}`;
    return `<button class="snack" id="${action}-${i}" data-${action}="${i}" data-drag-icon="${toy}" aria-label="${name}">${toyPicture(toy)}</button>`;
  }
  const loose = Array.from({ length: pack ?? count }, (_, i) => counted.includes(i) ? '' : snack(i, false)).join('');
  const packed = counted.map(i => snack(i, true)).join('');
  const actions = pack ? `<div class="lesson-steps">
    <button class="quiet" data-action="undo-snack" ${counted.length ? '' : 'disabled'}>Undo</button>
    <button class="primary" id="check-picnic" data-action="check-picnic">Check my basket</button></div>` : loose ? '' : choices();
  return picnic(packed, loose, !done) + (done ? '' : actions);
}
