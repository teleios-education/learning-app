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

export function createFirstWords({ activity, state, task, lesson, choices, progress, narration, report, error, finishRound }) {
  let phase, card, bank, picked, options, typed, saved, order, listened;
  const speech = key => lesson().speech['word-' + key];
  const guided = () => state.stage === 'guided';
  const save = () => progress?.savePractice(lesson().id, saved);
  const pictures = c => `<div class="word-pictures">${c.icon.repeat(c.n)}</div>`;

  function teachingArt(scene) {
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
      start('learn');
    } else {
      if (!state.alternate && state.round === 0) {
        order = mix(lesson().cards);
        saved.read = [];
        saved.spell = [];
        save();
      }
      card = task().skill === 'read' ? order?.[task().n - 1] ?? task() : task();
      start(task().skill === 'read' ? 'match' : state.alternate ? 'rebuild' : 'listen');
    }
  }

  function prompt() {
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
    if (phase === 'learn') return pictures(card) + model(card.word) + choices(options.map(c => c.n));
    if (phase === 'match') {
      return (state.alternate ? pictures(card) : '') + `<b class="label-digit">${card.n}</b>
        <div class="mini-actions">${options.map(c => `<button class="quiet word-choice" data-word="${c.word}">${c.word}</button>`).join('')}</div>`;
    }
    if (phase === 'copy') return model(card.word) + input() +
      '<div class="mini-actions">' + button('copy-paper', 'I copied it on paper') + button('check-word', 'Check', 'primary') + '</div>';
    if (phase === 'listen' && !listened) return button('listen-word', '▶ Listen', 'primary');
    const building = phase === 'build' || phase === 'rebuild';
    return (building ? model(card.word) : phase === 'listen' ? button('listen-word', '▶ Listen again') : pictures(card))
      + tiles() + (building ? '' : input()) + '<div class="mini-actions">' + button('undo-letter', 'Undo')
      + (building ? '' : button('check-word', 'Check', 'primary')) + '</div>';
  }

  function board() {
    const summary = guided() ? 'Word ' + card.n + ' of 5' :
      'Reading ' + saved.read.length + ' of 5 · Spelling ' + saved.spell.length + ' of 2';
    return `<section class="label-shop"><strong>${summary}</strong>${content()}</section>`;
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
      start(guided() ? 'copy' : 'listen');
      return report(guided() ? 'You built ' + card.word + '!' : 'Now try it without looking.', 'instruction');
    }
    report('', 'undo-letter');
  }

  function record(skill) {
    if (!saved[skill].includes(card.word)) saved[skill].push(card.word);
    if (saved.read.length === 5 && saved.spell.length === 2) saved.next = 0;
    save();
    finishRound('Yes! ' + card.n + ' is ' + card.word + '.');
  }

  function check(onPaper = false) {
    const attempt = typed.trim().toLowerCase() || picked.map(i => bank[i]).join('');
    if (!attempt && !onPaper) return report('Write your word first.', 'write-word');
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
    saved.next = card.n;
    save();
    finishRound(card.n === 2 || card.n === 4 ? 'Two words done! Your place is saved. Take a break or continue.' : 'You wrote ' + card.word + '!');
  }

  function handle({ dataset: d }) {
    if (state.roundDone) return;
    if (d.word && phase === 'match') {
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
    report(phase === 'listen' && !listened ? 'Tap Listen to hear the word.' :
      'Say the word. It starts with ' + card.word[0] + '.', 'hint');
  }
  function resumeGuided() {
    const next = progress?.readPractice(lesson().id)?.next;
    return Number.isInteger(next) && lesson().guided[next] ? next : 0;
  }
  return { teachingArt, resumeGuided, reset, prompt, board, afterRender, answer, handle, drop, hint };
}
