const range = (n, start = 0) => Array.from({length:n}, (_,i) => start+i);
const full = range(10);
const trail = range(5,16);

function bus(seats, { target, mask = false, active = false, hidden = false, reveal = false, tally = true } = {}) {
  const block = (taken, first) => {
    const cells = full.map(i => {
      if (taken.includes(i)) return '<span class="aboard">🧒</span>';
      if (!active) return '<span></span>';
      return `<button id="seat-${i}" data-seat="${i}" data-basket="seat-${i}" aria-label="Add a child to seat ${11+i}">+</button>`;
    }).join('');
    const cover = !first && hidden;
    return `<div class="journey-deck ${first ? 'first-ten' : 'more-ten'}">
      <strong>${first ? 'First 10' : cover ? 'How many more?' : taken.length === 10 ? 'Next 10' : 'More children'}</strong>
      <div class="journey-seats">${cover ? '<b class="bus-curtain">?</b>' : cells}
        ${reveal && !first ? '<b class="bus-curtain reveal">?</b>' : ''}</div></div>`;
  };
  const n = seats.length;
  return `<div class="journey-bus">
    <strong class="journey-sign">🚌 ${mask ? 'Count the groups' : target ? 'Bus for ' + target : (n+10) + ' children'}</strong>
    <div class="journey-seating">${block(full,true)}${block(seats,false)}</div>
    </div>${tally && !hidden ? `<div class="journey-sum"><b>10</b> + <b>${n}</b> = <strong>${10+n}</strong></div>` : ''}`;
}

function pond(numbers, frog, target = -1) {
  return `<ol class="frog-pond" aria-label="Stepping stones">${numbers.map((n,i) =>
    `<li ${i === target ? 'data-basket="stone"' : ''} class="${i === frog ? 'frog-here' : ''}">
      ${i === frog ? '<span aria-hidden="true">🐸</span>' : ''}${n ?? (i === target ? '?' : '')}</li>`).join('')}</ol>`;
}

function digits(tens, ones) {
  return `<div class="journey-digits"><div>Full groups of 10<b>${tens}</b></div><div>Extra children<b>${ones}</b></div></div>`;
}

export function createTeenJourney({ state, lesson, task, choices, report, error, finishRound }) {
  let phase, seats, placed;
  function reset() {
    const t = task();
    phase = t.mode;
    seats = range(phase === 'load' ? t.start-10 : phase === 'before' ? 9 : 0);
    placed = [];
  }
  function teachingArt(scene) {
    if (scene === 'trailOrder') return pond(trail,4);
    if (scene === 'trailGap') return pond([16,17,null,19,20],1,2) + '<strong>↓</strong>' + pond(trail,2);
    const n = Number(scene.slice(-2));
    return (n >= 16 ? pond(trail,n-16) : '') +
      bus(range(n-10), {reveal: scene === 'cover13', tally: scene !== 'cover13'}) +
      (scene === 'cover13' ? '<strong>10 and 3 make 13</strong>' : '') +
      (n === 14 || n === 20 ? digits(Math.floor(n/10),n%10) : '');
  }
  function prompt() {
    return lesson().speech[['load','hide'].includes(phase) ? phase + task().count : phase];
  }
  function pathBoard() {
    const t = task();
    const ordering = phase === 'order';
    const done = state.roundDone;
    const numbers = ordering ? t.options.map((_,i) => placed[i] ?? null)
      : range(t.size ?? 21-t.start,t.start).map(n => !done && n === (phase === 'before' ? 19 : t.count) ? null : n);
    const target = numbers.indexOf(null);
    const frog = ordering ? placed.length-1 : done ? numbers.indexOf(t.count) : target === 0 ? 1 : target-1;
    const cards = t.options.filter(n => !placed.includes(n));
    return pond(numbers,frog,target) + (done ? '' : `<div class="choices journey-cards">${cards.map(n =>
      `<button class="number" id="answer-${n}" data-answer="${n}" data-drag-icon="${n}">${n}</button>`).join('')}</div>`);
  }
  function board() {
    if (['order','gap','before'].includes(phase)) return pathBoard();
    const t = task();
    const done = state.roundDone;
    const active = !done && (phase === 'load' || phase === 'last');
    const crossing = t.mode === 'before';
    const showDigits = ['groups','tens','extra','ones'].includes(phase);
    const art = bus(seats, {
      active, mask: showDigits && !done, hidden: phase === 'hide' && !done, target: active ? (crossing ? 20 : t.count) : undefined,
      tally: done || (state.stage === 'guided' && phase === 'load'),
    });
    if (done) return art + (showDigits ? digits(crossing ? 2 : 1, crossing ? 0 : seats.length) : '');
    if (active) return art + `<div class="frame-actions journey-actions">
      <button class="quiet" id="board-passenger" data-action="board-passenger" data-drag-icon="🧒" ${seats.length === 10 ? 'disabled' : ''}>🧒 Add</button>
      ${crossing ? '' : `<button class="quiet" id="undo-passenger" data-action="undo-passenger" ${!seats.length ? 'disabled' : ''}>Undo</button>
      <button class="primary" id="check-bus" data-action="check-bus">Check</button>`}</div>`;
    if (phase === 'hide') return art + choices([seats.length-1,seats.length,seats.length+1].sort((a,b) => a%3-b%3));
    const first = phase === 'groups' || phase === 'tens';
    return art + digits(first ? '?' : crossing ? 2 : 1, '?') +
      choices(first || crossing ? [0,1,2] : [4,1,3]);
  }
  function change(next) {
    phase = next;
    report('', 'instruction');
  }
  function add(i) {
    if (state.roundDone || !['load','last'].includes(phase) || !full.includes(i) || seats.includes(i)) return;
    seats.push(i);
    if (phase === 'last') return change('groups');
    report('', seats.length === 10 ? 'check-bus' : 'board-passenger');
  }
  function handle({dataset:d}) {
    if (state.roundDone) return;
    if (d.seat !== undefined) return add(Number(d.seat));
    if (d.action === 'board-passenger') return add(full.find(i => !seats.includes(i)));
    if (phase !== 'load') return;
    if (d.action === 'undo-passenger' && seats.length) {
      seats.pop();
      return report('', seats.length ? 'undo-passenger' : 'board-passenger');
    }
    if (d.action !== 'check-bus') return;
    const total = 10 + seats.length;
    if (total !== task().count) return error(total < task().count
      ? 'The bus needs more children. Start at ten and count on.' : 'Too many children. Tap Undo to take one off.', total < task().count ? 'board-passenger' : 'undo-passenger');
    if (task().after === 'hide') return change('hide');
    if (task().after === 'digits') return change('tens');
    finishRound('Ten and ' + seats.length + ' more make ' + total + '!');
  }
  function answer(n) {
    if (state.roundDone) return;
    const t = task();
    const wrong = message => error(message,'answer-'+n);
    if (phase === 'order') {
      if (n !== 16+placed.length) return wrong(placed.length ? 'Count one more than ' + placed.at(-1) + '.' : 'Start with the smallest number below.');
      placed.push(n);
      if (placed.length === t.options.length) return finishRound('You helped the frog cross in order!');
      return report('', 'instruction');
    }
    if (phase === 'gap') return n === t.count ? finishRound('Yes! The frog landed on ' + n + '!') :
      wrong(t.count === t.start ? 'Count back one from ' + (t.start+1) + '.' : 'Count one more than ' + (t.count-1) + '.');
    if (phase === 'before') return n === 19 ? change('last') : wrong('Start at twenty. Count back one step.');
    if (phase === 'hide') return n === seats.length ? finishRound('You found all ' + n + ' hidden children!') : wrong('Count on from ten to ' + t.count + '. Hold up one finger for each step.');
    if (phase === 'groups') return n === 2 ? change('ones') : wrong('Each full set of seats holds ten. Count the full sets.');
    if (phase === 'ones') return n === 0 ? finishRound('Two groups of ten and no extras make 20!') : wrong('Everyone is in a full group. Which number means none?');
    if (phase === 'tens') return n === 1 ? change('extra') : wrong('Count only the full groups of ten.');
    if (phase === 'extra') return n === seats.length ? finishRound('You wrote ' + t.count + '!') : wrong('Count only the children behind the first ten.');
  }
  function drop(source, target) {
    if (target === 'stone' && source.answer !== undefined) answer(Number(source.answer));
    if (source.action === 'board-passenger' && target.startsWith('seat-')) add(Number(target.slice(5)));
  }
  function hint() {
    const hints = {
      order:'Start with sixteen. Count up one at a time.', gap:'Say the numbers from sixteen to twenty. Which one is missing?',
      before:'Count back one step from twenty.', last:'Look for the only empty seat.',
      groups:'Each full set of seats holds ten.', ones:'Everyone has a seat in a full group. No one is left over.',
      load:'The first ten seats are full. Count on from ten for each extra child.',
      hide:'Count from eleven up to the number on the bus. Raise a finger for each number.',
      tens:'Count only full groups of ten.', extra:'Count only the children in the second group.',
    };
    report(hints[phase],'hint');
  }
  return { teachingArt, reset, prompt, board, handle, answer, drop, hint };
}
