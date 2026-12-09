export function placeDigits(number) {
  return [Math.floor(number / 100), Math.floor(number / 10) % 10, number % 10];
}

export const places = ['Hundreds', 'Tens', 'Ones'];
const blocks = ['hundred', 'ten', 'one'];

export function placeBlocks(counts, { buttons = false, done = false, columns = [0, 1, 2], drop = false } = {}) {
  return `<div class="place-blocks ${columns.length === 2 ? 'two-places' : ''}">${columns.map(i => {
    const count = counts[i];
    const label = blocks[i];
    const items = Array.from({ length: count }, (_, index) => buttons
      ? `<button class="place-token ${label}" type="button" aria-label="Count ${label} ${index + 1}"
          id="count-block-${i}-${index}" data-place-count="${i}" ${done ? 'disabled' : ''}></button>`
      : `<span class="place-token ${label}" aria-hidden="true"></span>`).join('');
    return `<div class="place-column" ${drop ? `data-basket="place-${i}"` : ''}><strong>${places[i]}</strong>
      <div class="place-pieces" ${buttons ? '' : `role="img" aria-label="${count} ${places[i].toLowerCase()}"`}>${items || '–'}</div>
      </div>`;
  }).join('')}</div>`;
}
