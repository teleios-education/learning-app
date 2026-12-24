// The standard bowl emoji already contains a spoon.
const bowl = '<svg aria-hidden="true" viewBox="0 0 48 36" width="1.42em"><path d="M2 9Q4 27 17 30V33H31V30Q44 27 46 9" fill="#2879bd"/><path d="M5 18Q24 26 43 18" stroke="#92e2ff" stroke-width="3" fill="none"/><ellipse cx="24" cy="9" rx="21" ry="6" fill="#e1f6ff" stroke="#579eda" stroke-width="3"/></svg>';
const picture = t => t.place === '🥣' ? bowl : t.place;

function table(t, items, matched, moving = false) {
  const size = moving ? t.places : Math.max(t.places, items);
  return `<div class="tea-table" style="--places:${size}">
    ${Array.from({ length: size }, (_, i) => {
      const hasPlace = i < t.places;
      const filled = matched.has(i);
      const extra = !hasPlace && !moving;
      const label = hasPlace ? t.group + ' ' + (i + 1) : 'Extra';
      return `<div class="tea-place ${filled ? 'paired' : moving ? '' : 'left-over'}"
        ${moving && hasPlace ? 'data-basket="' + i + '"' : ''}
        role="img" aria-label="${label}, ${filled || extra ? 'with a ' + t.single : 'no ' + t.single}">
        <span>${hasPlace ? picture(t) : ''}</span>
        <span>${filled || extra ? t.item : ''}</span>
      </div>`;
    }).join('')}
  </div>`;
}

export function createComparePairs({ task, lesson, state, report, error, finishRound }) {
  let phase, items;
  const matched = new Map();
  const speech = key => lesson().speech['pair-' + key];
  const extended = () => lesson().countDifference;
  const limit = () => extended() ? 10 : 5;
  function reset() {
    matched.clear();
    items = task().items;
    phase = 'pair';
  }
  function teachingArt(scene) {
    const t = lesson().examples[lesson().teaching.findIndex(e => e.scene === scene)];
    const pairs = new Set(Array.from({ length: Math.min(t.places, t.items) }, (_, i) => i));
    return `<section class="tea-party demo">${table(t, t.items, pairs)}
      <strong>${t.places} ${t.group.toLowerCase()} · ${t.items} ${t.name.toLowerCase()}</strong></section>`;
  }
  function prompt() {
    if (phase === 'pair') return task().instruction;
    if (phase === 'difference') return speech('gap');
    return speech(phase === 'compare' ? task().question + '-q' : 'fix');
  }
  function board() {
    const t = task();
    const moving = phase === 'pair';
    const paired = matched;
    let controls = '';
    if (moving) {
      const used = new Set(matched.values());
      controls = '<div class="tea-tray">' + Array.from({ length: items }, (_, i) => used.has(i) ? '' :
        `<button id="serve-${i}" data-serve="${i}" data-drag-icon="${t.item}" aria-label="Move ${t.single} ${i + 1}">${t.item}</button>`).join('') + '</div>';
    } else if (!state.roundDone && phase === 'compare') {
      controls = [t.group, t.name, 'Equal'].map((name, i) =>
        `<button class="quiet" id="compare-${i}" data-compare="${i}">${[picture(t), t.item, '='][i]} ${name}</button>`).join('');
    } else if (!state.roundDone && phase === 'difference') {
      controls = [1,2,3,4].map(n =>
        `<button class="quiet" id="gap-${n}" data-gap="${n}">${n}</button>`).join('');
    } else if (!state.roundDone) {
      controls = `<button class="quiet" data-action="less" id="less" ${items ? '' : 'disabled'}>− 1 ${t.single}</button>
        <button class="quiet" data-action="more" id="more" ${items === limit() ? 'disabled' : ''}>+ 1 ${t.single}</button>
        <button class="primary" data-action="check-pairs" id="check-pairs">Check</button>`;
    }
    const title = t.group === 'Gold coins' ? '<strong>🧰 Gold coins · 🧰 Silver coins</strong>' : '';
    return `<section class="tea-party${extended() ? ' big-pairs' : ''}">${title}${table(t, items, paired, moving)}
      <div class="mini-actions">${controls}</div></section>`;
  }
  function drop({ serve }, target) {
    const i = Number(serve), j = Number(target);
    const t = task();
    if (phase !== 'pair' || !Number.isInteger(i) || !Number.isInteger(j) || !(i >= 0 && i < items && j >= 0 && j < t.places) || [...matched.values()].includes(i)) return;
    if (matched.has(j)) return report('That one already has a ' + t.single + '. Find an empty spot.', 'serve-' + i);
    matched.set(j, i);
    if (matched.size === Math.min(t.places, items)) phase = 'compare';
    report('', 'instruction');
  }
  function handle({ dataset: d }) {
    if (state.roundDone) return;
    const t = task();
    if (d.serve !== undefined) return drop(d, Array.from({ length: t.places }, (_, i) => i).find(i => !matched.has(i)));
    if (phase === 'compare' && d.compare !== undefined) {
      const more = t.places > items ? 0 : 1;
      const answer = t.places === items ? 2 : t.question === 'more' ? more : 1 - more;
      if (Number(d.compare) !== answer) {
        return error(answer === 2 ? 'Every pair is complete. Do both groups have the same number?'
          : 'Look at the pink spaces. The group with extras has more. The other group has fewer.', 'compare-' + d.compare);
      }
      if (answer === 2) return finishRound('Every pair is complete. The groups are equal!');
      phase = extended() ? 'difference' : 'fix';
      return report('Yes! There are ' + t.question + ' ' + [t.group, t.name][answer].toLowerCase() + '.', 'instruction');
    }
    if (phase === 'difference' && d.gap !== undefined) {
      const gap = Math.abs(t.places - items);
      if (Number(d.gap) !== gap) return error('Count only the spaces with a missing partner.', 'gap-' + d.gap);
      phase = 'fix';
      const larger = items > t.places ? t.name : t.group;
      return report('Yes! ' + gap + ' more ' + (gap === 1 ? larger.slice(0,-1) : larger).toLowerCase() + '.', 'instruction');
    }
    if (phase !== 'fix') return;
    if (d.action === 'check-pairs') {
      if (items === t.places) return finishRound('Both groups have ' + items + '. They are equal!');
      return error(items < t.places ? 'Look for an empty spot. Add a ' + t.single + '.' : 'There is an extra ' + t.single + '. Take one away.', 'check-pairs');
    }
    if (d.action === 'more' || d.action === 'less') {
      items = Math.max(0, Math.min(limit(), items + (d.action === 'more' ? 1 : -1)));
      if (items > matched.size && matched.size < t.places) {
        const empty = Array.from({ length: t.places }, (_, i) => i).find(i => !matched.has(i));
        matched.set(empty, items);
      } else if (items < matched.size) matched.delete([...matched.keys()].at(-1));
      report('', items === 0 || items === limit() ? 'check-pairs' : d.action);
    }
  }
  function hint() {
    if (phase === 'difference') return report('Count the pictures that have no partner.', 'hint');
    if (extended() && phase === 'fix') return report('Make one pair in each space. Check for empty spaces.', 'hint');
    return report(phase === 'pair' ? 'Tap one ' + task().single + ' at a time.'
      : phase === 'compare' ? 'Look for a picture without a partner. That group has more.'
        : 'Give each ' + (task().place === '🥣' ? 'bowl' : 'doll') + ' just one ' + task().single + '.', 'hint');
  }
  return { teachingArt, reset, prompt, board, drop, handle, hint };
}
