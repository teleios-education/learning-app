export function fractionStrip([taken, parts], { grid = false, unequal = false, selected, controls = false } = {}) {
  const count = selected?.size ?? taken;
  const label = `${count} marked ${count === 1 ? 'part' : 'parts'} out of ${parts} ${unequal ? 'unequal' : 'equal'} parts`;
  return `<div class="fraction-strip${grid ? ' fraction-strip-grid' : ''}${unequal ? ' fraction-strip-unequal' : ''}"
    style="--parts:${parts}" role="${controls ? 'group' : 'img'}" aria-label="${label}">
    ${Array.from({ length: parts }, (_, i) => {
      const marked = selected ? selected.has(i) : i < taken;
      return controls
        ? `<button id="mark-fraction-${i}" type="button" data-fraction-part="${i}" aria-label="Part ${i + 1}" aria-pressed="${marked}"></button>`
        : `<span aria-hidden="true" class="${marked ? 'fraction-filled' : ''}"></span>`;
    }).join('')}
  </div>`;
}

export function shownFractions(strips) {
  return `<div class="fraction-visuals">${strips.map(({ fraction, label, unequal, grid }) =>
    `<div class="fraction-example">${label ? `<strong>${label}</strong>` : ''}${fractionStrip(fraction, { unequal, grid })}</div>`).join('')}</div>`;
}

export function fractionStop(quarters) {
  const whole = Math.floor(quarters / 4);
  const piece = ['', '¼', '½', '¾'][quarters % 4];
  return `${whole || !piece ? whole : ''}${piece}`;
}
