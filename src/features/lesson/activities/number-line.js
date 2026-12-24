const sequence = (start,end) => Array.from({length:Math.abs(end-start)+1},(_,i)=>start+i*Math.sign(end-start));

function line(values, stops) {
  return `<ol style="--cells:${values.length>10?10:values.length}" class="hop-line" aria-label="Number line">${values.map(n=>
    `<li class="${stops.includes(n)?'hop-stop':''}">${n}</li>`).join('')}</ol>`;
}

function hops(values) {
  return `<div class="hop-route">${values.map((n,i)=>
    `<b style="--step:${i}">${n}</b>`).join('')}</div>`;
}

export function lineExample(scene) {
  const route = {after:[12,13],before:[12,11],return:sequence(20,9),between:[16,15,14],sort:[6,9,15]}[scene];
  const backwards = route[1]<route[0];
  return `<section class="rabbit-field">
    <strong>${scene==='sort'?'🃏 9 &nbsp; 15 &nbsp; 6':backwards?'← Hop back 🐇':'🐇 Hop forwards →'}</strong>
    ${line(scene==='sort'?sequence(1,20):scene==='return'?sequence(1,20):scene==='between'?sequence(13,17):sequence(10,14),route)}
    <div class="hop-example">${hops(route)}</div></section>`;
}

export function walkBoard(t,steps,done) {
  const current=t.start-steps;
  return `<section class="rabbit-field">
    <strong>🐇 Start at ${t.start} · Stop at ${t.end}</strong>
    ${hops(sequence(t.start,current))}
    ${done?'':`<p data-basket="next-stone">Tap or drag the next number here.</p>${lineCards([current,current-2,current-1].sort((a,b)=>a%3-b%3))}`}
    </section>`;
}

export function lineCards(cards) {
  return `<div class="choices journey-cards">${cards.map(n=>
    `<button class="number" id="answer-${n}" data-answer="${n}" data-drag-icon="${n}">${n}</button>`).join('')}</div>`;
}

export function lineGuide(open) {
  return `<details class="line-guide" ${open?'open':''}><summary>See the number line</summary>
    ${line(sequence(1,20),[])}</details>`;
}
