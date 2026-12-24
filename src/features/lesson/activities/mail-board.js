function beads(n) {
  const frame = filled => '<div>' + Array.from({length:10},(_,i)=>
    i<filled?'<i class="bead"></i>':'<i></i>').join('') + '</div>';
  return `<div class="mail-beads" role="img" aria-label="${n} beads">${frame(n)}${n>10?frame(n-10):''}</div>`;
}

export function envelope(label) {
  return `<div class="mail-address"><span aria-hidden="true">✉️</span><strong>${label}</strong></div>`;
}

export function mailExample(cards,n,model) {
  const word = cards[n-1].word;
  const small = n===13 || n===15 ? n-10 : 0;
  return `<section class="label-shop long-label mail-shop">
    ${small ? beads(small)+envelope(small+' · '+cards[small-1].word) : ''}
    ${beads(n)}${envelope(n+' · '+word.replace('teen','<mark>teen</mark>'))}
    ${n===7 ? model(word)+'<div class="copy-strip seed-copy">✏️ '+[...word].map((l,i)=>`<span style="animation-delay:${2+i*.55}s">${l}</span>`).join('')+'</div>' : ''}
  </section>`;
}

export function writeAddress(card,guided,canSpeak) {
  return `${guided?beads(card.n):''}${envelope(card.word)}
    ${guided && canSpeak?'<button class="quiet" data-action="read-address">🔊 Hear the word</button>':''}
    <input id="write-word" aria-label="Write the digits" placeholder="Write the digits" inputmode="numeric" autocomplete="off" maxlength="2">
    <button class="primary" data-action="check-word" id="check-word">Check</button>`;
}

export function addressGuide(cards) {
  return `<details class="number-writing-guide"><summary>Number word guide</summary>
    <dl>${cards.map(c=>`<div><dt>${c.n}</dt><dd>${c.word}</dd></div>`).join('')}</dl></details>`;
}
