import { clues, wordLesson, repairWord, traceBoard, mountTrace, mountCopy, seedShop, fruitShop } from './word-studio.js';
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
  let traceIndex, repair, paused, fruit, seeds;
  const studio = () => lesson().wordStudio;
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
      if (scene.key === 'copyEight') return `<div class="label-shop word-demo">
        <div>Copy</div>${model(eight.word)}<div class="copy-strip seed-copy">✏️ ${[...eight.word].map((l,i) =>
          `<span style="animation-delay:${1.6+i*.4}s">${l}</span>`).join('')}</div>
        <div class="remember-word">Spell it again${model(eight.word)}</div></div>`;
      return `<div class="label-shop">${pictures(eight)}<div class="word-read"><b>8</b> is <b>eight</b></div>${model(eight.word)}</div>`;
    }
    if (studio() && scene === 'word-how') return `<div class="label-shop word-demo">
      <div>Copy</div>${model('two')}<div class="copy-strip">✏️ <span>t</span><span>w</span><span>o</span></div>
      <div class="remember-word">Spell it again${model('two')}</div></div>`;
    return `<div class="label-shop">${pictures(lesson().cards[1])}<b class="label-digit">2</b>
      ${model('two')}${scene === 'word-how' ? '<div class="copy-strip">✏️ <span>t</span><span>w</span><span>o</span></div>' : ''}</div>`;
  }

  function start(next) {
    phase = next;
    repair = null;
    paused = false;
    fruit = [];
    seeds = [];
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

  function spokenPrompt() {
    return studio() ? speech(phase === 'learn' ? card.word : phase) ?? prompt() : prompt();
  }

  function prompt() {
    if (studio()) return ({
      learn:lesson().seedTray ? 'Count the seeds. Say the word aloud.' : 'Count the pictures. Say the word with me.',
      number:'Read the word. Choose the number that matches.',
      seeds:'Ada needs 8 seeds. Tap or drag seeds into her packet. Then tap Check.',
      packet:'Which word means 8? Tap the word or drag it to Ada’s packet.',
      choose:'Which number goes with this word?',
      build:'Spell the word. Tap or drag each letter into a box.',
      copy:'Copy the word. Type it or write it by hand.',
      trace:'Watch the pencil. Trace the letter.',
      hand:'Copy the whole word. Check each letter against the word above.',
      cover:'Can you spell it now? Use the letters or type the word.',
      match:'Which word goes with this number?',
      listen:listened ? 'Spell the word you heard. Use the letters or type it.' : 'Tap Listen to hear the word.',
      rebuild:repair?.clue ?? 'Practise the word. Fill the boxes in order.',
      label:'Count the apples. Tap the right word or drag it to the basket.',
      pack:'Read the label. Tap or drag that many oranges into the basket.',
    })[phase];

    if (lesson().mail && phase === 'cover' && !guided()) return 'Write ' + card.n + ' in words.';
    return speech(phase === 'learn' ? card.word : phase);
  }

  function tiles() {
    return `<div class="letter-slots" data-basket="letters" aria-label="Your word">${[...card.word].map((_, i) =>
      `<b${repair?.slots[i] ? ' class="kept-letter"' : ''}>${bank[picked[i]] ?? ''}</b>`).join('')}</div>
      <div class="mini-actions letter-bank${repair ? ' repairing' : ''}">${bank.map((l, i) =>
        `<button id="tile-${i}" data-tile="${i}" data-drag-icon="${l}" ${picked.includes(i) ? 'disabled' : ''}>${l}</button>`).join('')}</div>`;
  }

  function input() {
    return '<input id="write-word" aria-label="Write the word" placeholder="Write here" autocomplete="off" autocapitalize="off" spellcheck="false" autocorrect="off" maxlength="12">';
  }

  function content() {
    if (paused) return '<strong>Your place is saved. Come back when you’re ready.</strong>';
    if (state.roundDone && phase === 'packet') return pictures(lesson().cards.find(c=>c.n===8)) + '<strong>Ada’s packet · eight</strong>';
    if (state.roundDone) return `<b class="label-digit">${card.n}</b>${model(card.word)}`;
    if (studio()) {
      if (phase === 'learn') return wordLesson(card,model,lesson().seedTray && pictures(card)) + '<div class="mini-actions">' +
        button('hear-word','▶ Listen to the word') + button('try-word','My turn','primary') + '</div>';
      if (phase === 'choose') return pictures(card) + model(card.word) + choices(options.map(c=>c.n));
      if (phase === 'trace') return traceBoard(card.word,traceIndex,button);
      if (phase === 'hand') return model(card.word) + '<canvas class="word-pad" width="360" height="140" aria-label="Copy the word"></canvas>' +
        '<div class="mini-actions">' + button('clear-copy','Try again') + button('back-copy','Type or use paper') +
        '<button class="primary" id="copied-word" data-action="copied-word" disabled>I checked my word</button></div>';
      if (phase === 'seeds' || phase === 'packet') return seedShop(seeds,button,phase === 'packet');
      if (phase === 'label' || phase === 'pack') return fruitShop(phase === 'label',fruit,button);
    }
    if (phase === 'figure') return writeAddress(card,guided(),narration?.browserAvailable);
    if (lesson().mail && phase === 'number') return envelope(card.word) + choices(options.map(c=>c.n));
    if (phase === 'learn') return pictures(card) + (lesson().sticks ? contrast(card.n) : '') + model(card.word) + choices(options.map(c => c.n));
    if (phase === 'number') return (state.alternate ? pictures(card) : '') + model(card.word) + choices(options.map(c => c.n));
    if (phase === 'match') {
      return (state.alternate ? pictures(card) : '') + `<b class="label-digit">${card.n}</b>
        <div class="mini-actions">${options.map(c => `<button class="quiet word-choice" data-word="${c.word}">${c.word}</button>`).join('')}</div>`;
    }
    if (phase === 'copy') return model(card.word) + input() +
      '<div class="mini-actions">' + (studio() ? button('trace-word','Write by hand') : '') + button('copy-paper', 'I copied it on paper') + button('check-word', 'Check', 'primary') + '</div>';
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
    const root = activity.querySelector('.word-trace');
    if (root) return mountTrace(root,card.word[traceIndex],()=>{
      if (++traceIndex === card.word.length) start('hand');
      report('', 'instruction');
    });
    if (activity.querySelector('.word-pad')) return mountCopy(activity);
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
    if (phase !== (studio() ? 'choose' : 'learn')) return;
    if (n !== card.n) return report('Count the pictures. Choose the number you say last.', 'answer-' + n);
    start('build');
    report('Yes! ' + n + ' and ' + card.word + ' mean the same thing.', 'instruction');
  }

  function drop({ tile, label, seed, fruit:orange }, target) {
    if (state.roundDone) return;
    if (target === 'packet' && phase === 'seeds' && seed !== undefined && !seeds.includes(seed)) {
      seeds.push(seed);
      return report('', 'check-seeds');
    }
    if (target === 'packet' && phase === 'packet' && label) {
      if (label !== 'eight') return report('Look for the word that starts with e.', 'instruction');
      return finishGuided();
    }
    if (target === 'fruit' && phase === 'label' && label) {
      if (label !== 'three') return report('Count the apples again. Which word starts with th?', 'instruction');
      start('pack');
      return report('Three apples! Now fill the next basket.', 'instruction');
    }
    if (target === 'fruit' && phase === 'pack' && orange !== undefined && !fruit.includes(orange)) {
      fruit.push(orange);
      return report('', 'check-fruit');
    }
    const i = Number(tile);
    if (!Number.isInteger(i) || state.roundDone || target !== 'letters' || !bank[i] || picked.includes(i) || (!repair && picked.length === card.word.length)) return;
    if (repair) {
      const gap = picked.indexOf(-1);
      if (bank[i] !== card.word[gap]) return report('Look for ' + card.word[gap] + '.', 'tile-' + i);
      picked[gap] = i;
      if (picked.includes(-1)) return report('', 'instruction');
      start(repair.next);
      return report('You fixed it! Try the word again.', 'instruction');
    }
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
      if (studio()) {
        const next = phase;
        start('rebuild');
        repair = { ...repairWord(card.word,attempt), next };
        picked = repair.slots.map((keep,j)=>keep ? bank.indexOf(card.word[j]) : -1);
        // Repeated letters need distinct tiles.
        for (let j=0;j<picked.length;j++) {
          if (picked[j] >= 0 && picked.indexOf(picked[j]) !== j) picked[j] = bank.lastIndexOf(card.word[j]);
        }
        return error(repair.slots.some(Boolean) ? 'Keep the green letters. Fill the gaps.' : 'Look at the word. Start with the first letter.', 'instruction');
      }
      if (phase === 'copy') return report('Look at each letter above. Copy them in the same order.', 'write-word');
      start('rebuild');
      return error('Let’s practise that word together.', 'instruction');
    }
    if (phase === 'copy') {
      start('cover');
      return report('', 'instruction');
    }
    if (!guided()) return record('spell');
    if (lesson().seedTray && card.n === 10 && phase === 'cover') {
      start('seeds');
      return report('You spelled ten! Let’s help Ada.', 'instruction');
    }
    if (studio() && card.n === 5 && phase === 'cover') {
      start('label');
      return report('You spelled five! Let’s help in the shop.', 'instruction');
    }
    finishGuided();
  }

  function finishGuided() {
    saved.next = state.round + 1;
    save();
    if (phase === 'packet') return finishRound('Eight seeds! Ada’s packet has the right label.');
    if (studio()) return finishRound(atBreak() ? 'Your place is saved.' : phase === 'pack' ? 'Four oranges! You filled the order.' : 'You wrote ' + card.word + '!');
    if (lesson().breaks) return finishRound(lesson().breaks.includes(card.n)
      ? 'Your place is saved. Take a break or keep going!' : 'You wrote ' + card.word + '!');
    finishRound(saved.next % 2 === 0 ? 'Two more words done! Your place is saved. Take a break or continue.' : 'You wrote ' + card.word + '!');
  }

  function atBreak() {
    return studio() && guided() && [2,4].includes(state.round + 1);
  }
  function breakControls() {
    if (!atBreak()) return '';
    return '<button class="primary" id="continue" data-action="continue">' + (paused ? 'Resume' : 'Keep learning') + '</button>' +
      (paused ? '' : button('pause-words','Take a break'));
  }
  function donePrompt() {
    if (atBreak()) return paused ? 'Time for a break!' : 'You know two more words!';
  }

  function handle({ dataset: d }) {
    if (state.roundDone && atBreak() && d.action === 'pause-words') {
      paused = true;
      return report('', 'continue');
    }
    if (state.roundDone) return;
    if (studio()) {
      if (d.action === 'hear-word') return narration.speak(speech(card.word));
      if (d.action === 'try-word') { start('choose'); return report('', 'instruction'); }
      if (d.action === 'trace-word') { traceIndex=0; start('trace'); return report('', 'instruction'); }
      if (d.action === 'back-copy') { start('copy'); return report('', 'instruction'); }
      if (['again-letter','clear-copy'].includes(d.action)) return report('', 'instruction');
      if (d.action === 'copied-word') { start('cover'); return report('', 'instruction'); }
      if (phase === 'seeds' || phase === 'packet') {
        if (d.action === 'undo-seed') {
          seeds.pop();
          phase = 'seeds';
          return report('', 'undo-seed');
        }
        if (d.action === 'check-seeds') {
          if (seeds.length !== 8) return report(seeds.length < 8 ? 'Add more seeds to make 8.' : 'Too many seeds. Tap Undo to take one out.', 'instruction');
          phase = 'packet';
          return report('You packed 8 seeds!', 'instruction');
        }
        return drop(d,'packet');
      }
      if (d.label || d.fruit !== undefined) return drop(d,'fruit');
      if (d.action === 'undo-fruit') { fruit.pop(); return report('', 'undo-fruit'); }
      if (d.action === 'check-fruit') {
        if (fruit.length !== 4) return report(fruit.length < 4 ? 'Four means 4. Add more oranges.' : 'That’s 5. Tap Undo to take one out.', 'instruction');
        return finishGuided();
      }
      if (d.word && phase === 'match' && d.word !== card.word) return error(clues[card.word], 'instruction');
    }
    if (d.action === 'read-address') return narration.speak(card.word);
    if (d.word && phase === 'match') {
      if (d.word !== card.word) return error('Say the number. Look for the word that starts with ' + card.word[0] + '.', 'instruction');
      return record('read');
    }
    if (d.tile !== undefined) return drop(d, 'letters');
    if (d.action === 'undo-letter') {
      if (typed) typed = typed.slice(0, -1);
      else if (repair) {
        const last = picked.findLastIndex((v,j)=>v >= 0 && !repair.slots[j]);
        if (last >= 0) picked[last] = -1;
      } else picked.pop();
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
    if (phase === 'seeds') return report('Fill the top row with 5 seeds. Put 3 more below.', 'hint');
    if (phase === 'packet') return report(clues.eight, 'hint');
    if (studio() && (phase !== 'listen' || listened)) return report(
      phase === 'label' ? clues.three : phase === 'pack' ? 'Four means 4. Count each orange once.' :
      repair?.clue ?? clues[card.word], 'hint');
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
  return { teachingArt, resumeGuided, breakControls, donePrompt,
    canHint:()=>!studio() || !['trace','hand','learn'].includes(phase),
    spokenPrompt, reset, prompt, board, afterRender, answer, handle, drop, hint };
}
