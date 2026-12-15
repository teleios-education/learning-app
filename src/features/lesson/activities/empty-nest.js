import { toyPark } from './toy-park.js';

const bird = `<svg class="nest-bird" viewBox="0 0 100 90" aria-hidden="true">
  <path d="M37 68v12h9m11-14v14h9" fill="none" stroke="#984f22" stroke-width="5" stroke-linecap="round"/>
  <path d="M24 50Q17 4 59 12Q87 16 81 53Q78 81 39 73L7 65L1 46Z" fill="#418be5" stroke="#26599b" stroke-width="3"/>
  <ellipse cx="60" cy="56" rx="19" ry="16" fill="#d9faff"/>
  <path d="M49 46Q37 33 12 56Q38 72 49 46" fill="#265fc2"/>
  <path d="M78 32L98 41L78 47Z" fill="#ffa418"/>
  <circle cx="64" cy="32" r="6" fill="#282049"/><circle cx="66" cy="30" r="2" fill="white"/>
  <ellipse cx="61" cy="43" rx="6" ry="3" fill="#ffb5a4"/>
</svg>`;

const egg = `<svg class="play-toy" viewBox="0 0 44 54" aria-hidden="true">
  <path d="M22 2C11 2 2 24 2 33a20 19 0 0 0 40 0C42 24 33 2 22 2Z" fill="#fff6d8" stroke="#a9602b" stroke-width="3"/>
  <path d="M9 34Q8 44 22 48Q40 48 38 27Q31 43 9 34" fill="#ffdda6"/>
  <g fill="#cc884e"><circle cx="17" cy="21" r="2"/><circle cx="28" cy="28" r="2.5"/><circle cx="13" cy="31" r="2"/></g>
</svg>`;

const twigs = `<svg class="twigs" viewBox="0 0 180 56" aria-hidden="true">
  <path d="M5 6Q90 26 175 6Q164 56 90 53T5 6" fill="#c68039" stroke="#844725" stroke-width="4"/>
  <path d="M6 17L103 43M26 34L149 13M74 15L162 28M74 48L179 13M6 6L63 41" fill="none" stroke="#935126" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 21L76 35M63 46L139 21M104 42L163 17M36 17L102 26" fill="none" stroke="#ffca68" stroke-width="5" stroke-linecap="round"/>
</svg>`;

function eggs(count, moving = false) {
  return Array.from({ length: count }, (_, i) => moving
    ? `<button class="egg" id="egg-${i}" data-action="remove-egg" data-drag-icon="🥚" aria-label="Move egg ${i + 1} to the basket">${egg}</button>`
    : `<span class="still-egg">${egg}</span>`).join('');
}

function total(count) {
  return `${count} ${count === 1 ? 'egg' : 'eggs'}`;
}

export function nestScene(left, moved, { teaching = false, moving = false } = {}) {
  const showBasket = teaching || moving || moved > 0;
  return `<div class="nest-park">${toyPark()}${bird}
    <div class="egg-transfer">
      <div class="egg-place">
        <div class="nest" role="group" aria-label="Nest with ${total(left)}">${eggs(left, moving)}${twigs}</div>
        <strong>${teaching ? `${total(left)} in the nest` : 'Nest'}</strong>
      </div>
      ${showBasket ? `<div class="egg-place egg-basket" ${moving ? 'data-basket="egg-storage"' : ''} role="group" aria-label="Egg basket with ${total(moved)}">
        <span class="basket-art" aria-hidden="true"><span class="basket-handle"></span><span class="basket-opening"></span>
          <span class="packed">${eggs(moved)}</span><span class="basket-weave"></span><span class="basket-rim"></span>
        </span><strong>Basket</strong>
      </div>` : ''}
    </div>
  </div>`;
}
