export function sumFrame(size, first, extra, icon) {
  return `<div class="sum-frame" role="group" aria-label="${first} to start, ${extra} added">
    ${Array.from({ length: size }, (_, i) => {
      const style = i < first ? 'base-counter' : i < first + extra ? 'added-counter' : '';
      return `<span class="${style}" aria-hidden="true">${style ? icon : ''}</span>`;
    }).join('')}
  </div>`;
}

export function sumPockets(first, extra, filled, icon) {
  return sumFrame(10, Math.min(first, 10), Math.max(0, Math.min(filled, 10 - first)), icon)
    + (first + extra > 10 ? sumFrame(10, Math.max(0, first - 10), Math.max(0, filled - Math.max(0, 10 - first)), icon) : '');
}

export function sumGroup(icon, count, label) {
  return `<div class="sum-group" role="group" aria-label="${label}: ${count}">
    <strong>${label}</strong>
    <div class="sum-objects" aria-hidden="true">${count ? `<span>${icon}</span>`.repeat(count) : '<small>None left</small>'}</div>
  </div>`;
}

export function tenFrame(count, piece, name, interactive = false) {
  const cells = Array.from({ length: 10 }, (_, i) => {
    if (interactive && i === count) {
      return `<button class="frame-cell next-slot" id="add-piece" data-action="add-piece" aria-label="Add one ${name}">+</button>`;
    }
    return `<span class="frame-cell ${i < count ? 'filled' : ''}" aria-hidden="true">${i < count ? piece : ''}</span>`;
  });
  return `<div class="ten-frame" ${interactive ? 'role="group"' : 'role="img"'} aria-label="Ten-frame with ${count} ${name} ${count === 1 ? 'counter' : 'counters'}">${cells.join('')}</div>`;
}

export function equalArray(rowCounts, icon, name) {
  return `<div class="equal-array" role="group" aria-label="${name}">
    ${rowCounts.map((count, i) => `<div class="equal-array-row" role="img" aria-label="Row ${i + 1}: ${count} items">
      ${`<span aria-hidden="true">${icon}</span>`.repeat(count) || '<small>Empty</small>'}
    </div>`).join('')}
  </div>`;
}

export function analogueClock(hourPosition, minutePosition) {
  const hour = Math.floor(hourPosition ?? 0);
  const next = hour % 12 + 1;
  const fraction = hourPosition - hour;
  const short = hourPosition === null ? 'Short hand is missing'
    : fraction === 0 ? `Short hand points to ${hour}`
    : fraction === 0.5 ? `Short hand is halfway between ${hour} and ${next}`
    : `Short hand is between ${hour} and ${next}, closer to ${fraction < 0.5 ? hour : next}`;
  const long = minutePosition === null ? 'Long hand is missing' : `Long hand points to ${minutePosition}`;
  const hand = (position, name) => position === null ? ''
    : `<span class="clock-hand ${name}-hand" style="--hand-angle:${position * 30}deg" aria-hidden="true"></span>`;
  return `<div class="lesson-clock" role="img" aria-label="Clock with hands. ${long}. ${short}.">
    ${Array.from({ length: 12 }, (_, i) => `<span class="clock-number clock-n${i + 1}" aria-hidden="true">${i + 1}</span>`).join('')}
    ${hand(hourPosition, 'hour')}${hand(minutePosition, 'minute')}<span class="clock-centre"></span>
  </div>`;
}

export function patternBridge({ tiles, shape, options }, roundDone, shapeTiles) {
  return `<div class="number-path"><ol class="path-stones" aria-label="Shape pattern">
    ${tiles.map(tile => {
      const current = tile ?? (roundDone ? shape : null);
      return `<li class="path-stone ${current ? 'tile-' + current : 'missing-stone'}" aria-label="${current ?? 'Missing shape'}">${current ? shapeTiles[current] : '?'}</li>`;
    }).join('')}
  </ol></div>${roundDone ? '' : `<div class="choices" aria-label="Choose a shape">
    ${options.map(tile => `<button class="number tile-${tile}" id="tile-${tile}" data-shape="${tile}" aria-label="${tile}">${shapeTiles[tile]}</button>`).join('')}
  </div>`}`;
}
