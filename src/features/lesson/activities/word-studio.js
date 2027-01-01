import { digitModel, mountDigitTracing } from './digit-tracing.js';
import { playPencil } from './pencil-demo.js';
import { useWritingPad } from './writing-pad.js';

export const letters = {
  s: [[[68,44],[59,38],[42,37],[32,42],[30,50],[37,56],[60,63],[68,70],[66,78],[57,83],[40,83],[29,77]]],
  x: [[[30,38],[70,83]],[[70,38],[30,83]]],
  g: [[[69,43],[57,34],[42,34],[31,42],[28,55],[32,66],[43,72],[56,71],[69,61],[69,34],[69,80],[63,90],[52,94],[39,93],[31,88]]],
  o: [[[64,42],[52,37],[39,39],[29,48],[26,61],[29,74],[38,82],[53,84],[66,78],[72,66],[71,51],[64,42]]],
  n: [[[29,38],[29,83],[29,56],[39,42],[51,37],[62,39],[70,48],[70,83]]],
  e: [[[28,59],[71,59],[68,47],[59,39],[46,37],[35,42],[28,53],[28,67],[34,77],[46,83],[59,82],[69,76]]],
  t: [[[46,17],[46,72],[50,81],[60,83],[68,79]],[[28,40],[67,40]]],
  w: [[[12,38],[31,83],[50,42],[69,83],[88,38]]],
  h: [[[29,12],[29,83],[29,56],[39,42],[51,37],[62,39],[70,48],[70,83]]],
  r: [[[35,38],[35,83],[35,57],[43,45],[55,38],[66,38]]],
  f: [[[70,18],[62,13],[52,14],[45,22],[44,34],[44,83]],[[27,41],[65,41]]],
  u: [[[28,38],[28,69],[33,80],[44,83],[55,81],[66,72],[70,62],[70,38],[70,83]]],
  i: [[[50,39],[50,83]],[[50,18],[50,20]]],
  v: [[[23,38],[50,83],[77,38]]],
};

export const clues = {
  six: 'Six starts with s and ends with x.',
  seven: 'Seven starts with s too. Can you find both e’s?',
  eight: 'Say each letter slowly. e, i, g, h, t. Remember the h after g.',
  nine: 'Nine has two n’s. The i goes between them.',
  ten: 'Ten has three letters. Start with t, then add e and n.',
  one: 'Look for o at the start.',
  two: 'Look for t, then w.',
  three: 'Look for t, then h. There are two e’s at the end.',
  four: 'Look for f, then o.',
  five: 'Look for f, then i.',
};

export function wordLesson({n,icon,word}, model, tray) {
  const pair = tray ? (n === 7 ? ['six','seven'] : []) : n < 2 ? [] : n < 4 ? ['two','three'] : ['four','five'];
  return `<div class="word-look">
    ${tray || `<div class="word-pictures">${Array.from({length:n},(_,i)=>`<span style="--i:${i}">${icon}</span>`).join('')}</div>`}
    <div class="word-read"><b>${n}</b> <span>is</span> <b>${word}</b></div>
    ${model(word)}
    <div>${clues[word]}</div>
    ${pair.length ? `<div class="word-pair">${pair.map(w=>`<span><b>${w.slice(0,2)}</b>${w.slice(2)}</span>`).join('')}</div>` : ''}
  </div>`;
}

// Keep the matching letters in place, even when a missing letter shifts the rest.
export function repairWord(word, attempt) {
  let i = 0;
  while (word[i] === attempt[i] && i < word.length) i++;
  const slots = [...word].map((l,j)=>l === attempt[j]);
  const remove = (s,j) => s.slice(0,j) + s.slice(j+1);
  let clue = 'Find ' + word[i] + ' for the empty box.';
  if (attempt === remove(word,i)) {
    slots.fill(true);
    slots[i] = false;
    clue = word === 'eight' && i === 3 ? 'Almost there! Put h after g.'
      : word === 'three' && i === 4 ? 'Three ends with two e’s. Add one more e.'
      : 'Add ' + word[i] + (word[i+1] ? ' before ' + word[i+1] : ' at the end') + '.';
  } else if (word === remove(attempt,i) || slots.every(Boolean)) {
    slots[Math.min(i,word.length-1)] = false;
    clue = 'There was an extra letter. Fill the empty box.';
  } else if (attempt[i+1] === word[i] && attempt[i] === word[i+1] && i+1 < word.length) {
    clue = 'Put ' + word[i] + ' before ' + word[i+1] + '.';
  } else if (i >= word.length) {
    slots[word.length-1] = false;
    clue = 'Stop after the last letter. Put it in the box.';
  }
  return {slots,clue};
}

export function traceBoard(word,index,button) {
  const letter = word[index];
  return `<div class="word-trace"><div class="word-track">${[...word].map((l,i)=>
    i === index ? '<mark>'+l+'</mark>' : l).join('')}</div>
    ${digitModel(letter,letters)}<div class="pencil-cue"></div>
    <canvas width="360" height="180" aria-label="Trace ${letter}"></canvas>
    <div role="status">Start at the green dot.</div>
    <div class="mini-actions">${button('again-letter','Show me again')}${button('back-copy','Type or use paper')}</div></div>`;
}

export function mountTrace(root,letter,onDone) {
  playPencil(root,letters[letter].map((points,i)=>[i,points.length-1,
    i ? letter === 'x' ? 'Cross the first line.' : letter === 'i' ? 'Add the dot.' : 'Draw a line across.' : 'Watch the pencil.']));
  mountDigitTracing(root.querySelector('canvas'),{numeral:letter,digitStrokes:letters,
    beginner:true,status:root.querySelector('[role=status]'),onDone});
}

export function mountCopy(root) {
  const done = root.querySelector('#copied-word');
  useWritingPad(root.querySelector('canvas'),()=>{ done.disabled=false; });
}

export function fruitShop(label,fruit,button) {
  const count = label ? 3 : fruit.length;
  return `<strong>My Little Label Shop</strong>
    <div class="word-fruit-basket" data-basket="fruit">
      <div>${(label ? '🍎' : '🍊').repeat(count)}</div>
      <b>${label ? '?' : 'four'}</b>
    </div>
    <div class="mini-actions">${label
      ? ['two','four','three'].map(word=>`<button class="quiet word-choice" data-label="${word}" data-drag-icon="${word}">${word}</button>`).join('')
      : Array.from({length:5},(_,i)=>`<button aria-label="Orange ${i+1}" data-fruit="${i}" data-drag-icon="🍊" ${fruit.includes(i)?'disabled':''}>🍊</button>`).join('')}</div>
    ${label ? '' : '<div class="mini-actions">'+button('undo-fruit','Undo')+button('check-fruit','Check','primary')+'</div>'}`;
}

export function seedShop(packed, button, full) {
  return `<strong>My Little Seed Shop</strong>
    <div class="seed-packet" data-basket="packet">
      <b>Ada’s packet · ${packed.length} ${packed.length === 1 ? 'seed' : 'seeds'}</b>
      <div class="seed-tray">${Array.from({length:10},(_,i)=>
        `<span>${i < packed.length ? '<i class="single-seed"></i>' : ''}</span>`).join('')}</div>
      ${full ? '<b>Label goes here</b>' : ''}
    </div>
    ${full ? '<div class="mini-actions">'+['nine','eight','seven'].map(word=>
      `<button class="quiet word-choice" data-label="${word}" data-drag-icon="${word}">${word}</button>`).join('')+'</div>'
      : `<div class="loose-seeds">${Array.from({length:10},(_,i)=>
        `<button aria-label="Seed ${i+1}" data-seed="${i}" data-drag-icon="🫘" ${packed.includes(String(i))?'disabled':''}><i class="single-seed"></i></button>`).join('')}</div>`}
    <div class="mini-actions">${button('undo-seed','Undo')}${full ? '' : button('check-seeds','Check','primary')}</div>`;
}
