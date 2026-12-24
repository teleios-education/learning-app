import { envelope, mailExample, writeAddress, addressGuide } from './mail-board.js';
function mix(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function model(word) {
  return `<div class="label-model" aria-label="${word}">${[...word].map((letter, i) =>
    `<span aria-hidden="true" style="--i:${i}">${letter}</span>`).join('')}</div>`;
}

const button = (action, text, style = 'quiet') =>
  `<button class="${style}" id="${action}" data-action="${action}">${text}</button>`;

function sticks(n) {
  const stick = '<i></i>';
  const ten = '<span class="tied-ten">' + stick.repeat(10) + '</span>';
  const extra = n === 20 ? ten : '<span>' + stick.repeat(n-10) + '</span>';
  return `<div class="label-sticks" role="img" aria-label="${n} sticks">${ten}${extra}</div>`;
}

function contrast(n) {
  const small = {13:'three',15:'five',18:'eight'}[n];
  return small ? `<strong class="small-word">${n-10} · ${small}</strong>` : '';
}

export function createFirstWords({ activity, state, task, lesson, choices, progress, narration, report, error, finishRound }) {
  let phase, card, bank, picked, options, typed, saved, order, listened;
  const speech = key => lesson().speech['word-' + key];
  const guided = () => state.stage === 'guided';
  const save = () => progress?.savePractice(lesson().id, saved);
  const pictures = c => lesson().sticks ? sticks(c.n) : lesson().seedTray
    ? `<div class="seed-tray" role="img" aria-label="${c.n} ${c.icon === '🌱' ? 'plants' : 'seeds'}">${`<span>${c.icon === 'seed' ? '<i class="single-seed"></i>' : c.icon}</span>`.repeat(c.n)}</div>`
    : `<div class="word-pictures">${c.icon.repeat(c.n)}</div>`;

  function teachingArt(scene) {
    if (lesson().mail) return mailExample(lesson().cards,scene,model);
    if (lesson().sticks) {
      return `<div class="label-shop long-label">${sticks(15)}${scene === 'bundle' ? contrast(15) : ''}
        <b class="label-digit">15</b>${model('fifteen')}
        ${scene === 'build' ? '<div class="copy-strip seed-copy">✏️ ' +
          [...'fifteen'].map((l,i) => `<span style="animation-delay:${3+i*.4}s">${l}</span>`).join('') + '</div>' : ''}</div>`;
    }
    if (lesson().seedTray) {
      const eight = lesson().cards.find(c => c.n === 8);
      return `<div class="label-shop">${pictures(eight)}<b class="label-digit">8</b>
        ${model(eight.word)}${scene.key === 'copyEight' ? '<div class="copy-strip seed-copy">✏️ ' +
          [...eight.word].map((l,i) => `<span style="animation-delay:${2+i*.55}s">${l}</span>`).join('') + '</div>' : ''}</div>`;
    }
    return `<div class="label-shop">${pictures(lesson().cards[1])}<b class="label-digit">2</b>
      ${model('two')}${scene === 'word-how' ? '<div class="copy-strip">✏️ <span>t</span><span>w</span><span>o</span></div>' : ''}</div>`;
  }

  function start(next) {
    phase = next;
    typed = '';
    picked = [];
    listened = false;
    bank = mix([...card.word, [...'oat'].find(l => !card.word.includes(l))]);
    options = mix([card, ...mix(lesson().cards.filter(c => c.n !== card.n)).slice(0, 2)]);
  }

  function reset() {
    const stored = progress?.readPractice(lesson().id);
    saved = { next: 0, read: [], spell: [], ...stored };
    if (guided()) {
      card = task();
      start(lesson().mail ? 'figure' : 'learn');
    } else {
      if (!state.alternate && state.round === 0) {
        order = { read: mix(lesson().cards), number: mix(lesson().cards) };
        saved.read = [];
        saved.spell = [];
        save();
      }
      const { skill, n } = task();
      const position = lesson().cards.findIndex(c => c.n === n);
      card = lesson().mail ? task() : order?.[skill]?.[position] ?? task();
      if (skill === 'figure') return start('figure');
      if (lesson().mail && skill === 'spell') return start(task().rebuild ? 'rebuild' : 'cover');
      if (state.alternate) card = { ...card, icon: task().icon };
      if (skill === 'number') return start('number');
      start(task().skill === 'read' ? 'match' : state.alternate ? 'rebuild' : 'listen');
    }
  }

  function prompt() {
    if (lesson().mail && phase === 'cover' && !guided()) return 'Write ' + card.n + ' in words.';
    return speech(phase === 'learn' ? card.word : phase);
  }

  function tiles() {
    return `<div class="letter-slots" data-basket="letters" aria-label="Your word">${[...card.word].map((_, i) =>
      `<b>${bank[picked[i]] ?? ''}</b>`).join('')}</div>
      <div class="mini-actions letter-bank">${bank.map((l, i) =>
        `<button id="tile-${i}" data-tile="${i}" data-drag-icon="${l}" ${picked.includes(i) ? 'disabled' : ''}>${l}</button>`).join('')}</div>`;
  }

  function input() {
    return '<input id="write-word" aria-label="Write the word" placeholder="Write here" autocomplete="off" autocapitalize="off" spellcheck="false" autocorrect="off" maxlength="12">';
  }

  function content() {
    if (state.roundDone) return `<b class="label-digit">${card.n}</b>${model(card.word)}`;
    if (phase === 'figure') return writeAddress(card,guided(),narration?.browserAvailable);
    if (lesson().mail && phase === 'number') return envelope(card.word) + choices(options.map(c=>c.n));
    if (phase === 'learn') return pictures(card) + (lesson().sticks ? contrast(card.n) : '') + model(card.word) + choices(options.map(c => c.n));
    if (phase === 'number') return (state.alternate ? pictures(card) : '') + model(card.word) + choices(options.map(c => c.n));
    if (phase === 'match') {
      return (state.alternate ? pictures(card) : '') + `<b class="label-digit">${card.n}</b>
        <div class="mini-actions">${options.map(c => `<button class="quiet word-choice" data-word="${c.word}">${c.word}</button>`).join('')}</div>`;
    }
    if (phase === 'copy') return model(card.word) + input() +
      '<div class="mini-actions">' + button('copy-paper', 'I copied it on paper') + button('check-word', 'Check', 'primary') + '</div>';
    if (phase === 'listen' && !listened) return button('listen-word', '▶ Listen', 'primary');
    const building = phase === 'build' || phase === 'rebuild';
    return (building ? model(card.word) : phase === 'listen' ? button('listen-word', '▶ Listen again') : lesson().mail ? envelope(card.n) : pictures(card))
      + tiles() + (building ? '' : input()) + '<div class="mini-actions">' + button('undo-letter', 'Undo')
      + (building ? '' : button('check-word', 'Check', 'primary')) + '</div>';
  }

  function board() {
    const totals = lesson().check.filter(t => t.skill !== 'spell').length;
    const spells = lesson().check.length - totals;
    const summary = guided() ? 'Word ' + (state.round+1) + ' of ' + lesson().cards.length :
      'Reading ' + saved.read.length + ' of ' + totals + ' · Spelling ' + saved.spell.length + ' of ' + spells;
    if (lesson().mail) {
      const title = guided() ? 'Postbag ' + (1+Math.floor(state.round/5)) + ' of 4 · Letter ' + (state.round%5+1) + ' of 5' : summary;
      return `<section class="label-shop long-label mail-shop"><strong>${title}</strong>${content()}
        ${guided() && phase === 'figure' ? addressGuide(lesson().cards) : ''}</section>`;
    }
    return `<section class="label-shop${lesson().sticks ? ' long-label' : ''}"><strong>${summary}</strong>${content()}</section>`;
  }

  function afterRender() {
    const field = activity.querySelector('#write-word');
    if (!field) return;
    field.value = typed;
    field.addEventListener('input', () => {
      typed = field.value;
      if (picked.length) {
        picked = [];
        report('', 'write-word');
      }
    });
    field.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); check(); }
    });
  }

  function answer(n) {
    if (state.roundDone) return;
    if (phase === 'number') {
      if (n !== card.n) return error('Read the word again. Say it aloud and choose its number.', 'answer-' + n);
      return record('read');
    }
    if (phase !== 'learn') return;
    if (n !== card.n) return report('Count the pictures. Choose the number you say last.', 'answer-' + n);
    start('build');
    report('Yes! ' + n + ' and ' + card.word + ' mean the same thing.', 'instruction');
  }

  function drop({ tile }, target) {
    const i = Number(tile);
    if (!Number.isInteger(i) || state.roundDone || target !== 'letters' || !bank[i] || picked.includes(i) || picked.length === card.word.length) return;
    const building = phase === 'build' || phase === 'rebuild';
    if (building && bank[i] !== card.word[picked.length]) {
      return report('Find the next letter in the word above.', 'tile-' + i);
    }
    typed = '';
    picked.push(i);
    if (building && picked.length === card.word.length) {
      if (guided() && phase === 'rebuild') {
        start('cover');
        return report('Now try it without looking.', 'instruction');
      }
      start(guided() ? 'copy' : lesson().mail ? 'cover' : 'listen');
      return report(guided() ? 'You built ' + card.word + '!' : 'Now try it without looking.', 'instruction');
    }
    report('', 'undo-letter');
  }

  function record(skill) {
    const key = phase === 'number' ? 'number-' + card.word : card.word;
    if (!saved[skill].includes(key)) saved[skill].push(key);
    if (saved.read.length + saved.spell.length === lesson().check.length) saved.next = 0;
    save();
    finishRound('Yes! ' + card.n + ' is ' + card.word + '.');
  }

  function check(onPaper = false) {
    const attempt = typed.trim().toLowerCase() || picked.map(i => bank[i]).join('');
    if (!attempt && !onPaper) return report('Write your word first.', 'write-word');
    if (phase === 'figure') {
      if (attempt !== String(card.n)) return error(guided() ? 'Count the beads. Each full frame has ten.' : 'Read the whole word again. Check the order of your digits.', 'write-word');
      if (!guided()) return record('read');
      start('build');
      return report(card.n + ' and ' + card.word + ' go together!', 'instruction');
    }
    if (!onPaper && attempt !== card.word) {
      if (phase === 'copy') return report('Look at each letter above. Copy them in the same order.', 'write-word');
      start('rebuild');
      return error('Let’s practise that word together.', 'instruction');
    }
    if (phase === 'copy') {
      start('cover');
      return report('', 'instruction');
    }
    if (!guided()) return record('spell');
    saved.next = state.round + 1;
    save();
    if (lesson().breaks) return finishRound(lesson().breaks.includes(card.n)
      ? 'Your place is saved. Take a break or keep going!' : 'You wrote ' + card.word + '!');
    finishRound(saved.next % 2 === 0 ? 'Two more words done! Your place is saved. Take a break or continue.' : 'You wrote ' + card.word + '!');
  }

  function handle({ dataset: d }) {
    if (state.roundDone) return;
    if (d.action === 'read-address') return narration.speak(card.word);
    if (d.word && phase === 'match') {
      if (d.word !== card.word && lesson().seedTray) {
        const clue = card.n === 6 ? 'Six ends with x.' : card.n === 7 ? 'Seven ends with n.' : 'Look for the word that starts with ' + card.word[0] + '.';
        return error('Say the number. ' + clue, 'instruction');
      }
      if (d.word !== card.word) return error('Say the number. Look for the word that starts with ' + card.word[0] + '.', 'instruction');
      return record('read');
    }
    if (d.tile !== undefined) return drop(d, 'letters');
    if (d.action === 'undo-letter') {
      if (typed) typed = typed.slice(0, -1);
      else picked.pop();
      return report('', 'undo-letter');
    }
    if (d.action === 'listen-word') {
      if (!listened) {
        listened = true;
        report('', 'listen-word');
      }
      return narration.speak(speech('say-' + card.word));
    }
    if (d.action === 'copy-paper' && phase === 'copy') return check(true);
    if (d.action === 'check-word') return check();
  }

  function hint() {
    if (lesson().mail && ['figure','number'].includes(phase)) {
      return report(guided() ? 'Count each bead once. A full frame has ten beads.' :
        'Say the whole word. Listen for teen at the end.', 'hint');
    }
    report(phase === 'listen' && !listened ? 'Tap Listen to hear the word.' :
      'Say the word. It starts with ' + card.word[0] + '.', 'hint');
  }
  function resumeGuided() {
    const next = progress?.readPractice(lesson().id)?.next;
    return Number.isInteger(next) && lesson().guided[next] ? next : 0;
  }
  return { teachingArt, resumeGuided, reset, prompt, board, afterRender, answer, handle, drop, hint };
}
