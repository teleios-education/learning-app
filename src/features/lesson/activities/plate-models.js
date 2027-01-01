// Move the same five fruit from a row into their final positions on the plates.
export function animatePlates(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scene = root.dataset.plateDemo;
  const fruit = [...root.querySelectorAll('.bond-plate span')];
  const blocks = root.querySelectorAll('.bond-cube');
  const row = root.querySelector('.bond-bar').getBoundingClientRect();
  const split = scene === 'parts';
  const blue = root.querySelector('.blue .bond-plate').getBoundingClientRect();
  fruit.forEach((item,i)=>{
    const box = item.getBoundingClientRect();
    const x = split ? row.left + (i+.5)*row.width/5 : blue.left+blue.width/2+(i-.5)*box.width;
    const y = split ? row.top+row.height/2 : blue.top+blue.height/2;
    const delay = 700 + (split ? 480*i : 0);
    if (!split && i > 1) return;
    item.animate([{transform:'translate('+(x-box.left-box.width/2)+'px,'+(y-box.top-box.height/2)+'px)'}, {transform:'none'}],
      {duration:split?620:1300,delay,easing:'ease-in-out',fill:'backwards'});
    if (split) blocks[i].animate([{opacity:0},{opacity:1}],{duration:280,delay:delay+380,fill:'backwards'});
    else if (i===1) blocks[i].animate([{backgroundColor:'#287dcc'},{backgroundColor:'#ed862e'}],
      {duration:700,delay:1100,fill:'backwards'});
  });
  for (const el of root.querySelectorAll('.bond-group > span,.bond-sum,.plate-note')) {
    el.animate([{opacity:0},{opacity:1}],{duration:300,delay:split?3200:2000,fill:'backwards'});
  }
}

export function seatBus(total,taken,covered) {
  const seat = (x,child)=>`<g transform="translate(${x} 32)">
    <rect width="44" height="52" rx="8" fill="#dcf6ff"/>
    <rect x="7" y="12" width="30" height="37" rx="9" fill="#6350ae"/>
    <rect x="5" y="40" width="34" height="10" rx="5" fill="#9781eb"/>
    ${child?'<text x="22" y="36" text-anchor="middle" font-size="27">🧒🏾</text>':''}</g>`;
  return `<div class="bond-board"><div class="bond-total">Seats in all <b>${total}</b></div>
    <svg class="plate-bus" viewBox="0 0 328 146" role="img" aria-label="${taken} children on the bus. ${covered?'How many seats are empty?':(total-taken)+' empty seats.'}">
    <rect x="6" y="15" width="316" height="104" rx="24" fill="#ffca4d" stroke="#965310" stroke-width="3"/>
    <path d="M8 96H320" stroke="#d97d13" stroke-width="6"/>
    <path d="M281 32h17q12 0 12 13v39h-29Z" fill="#9adbe7"/>
    <circle cx="310" cy="106" r="6" fill="white"/>
    ${[65,265].map(x=>`<circle cx="${x}" cy="119" r="21" fill="#302c50"/><circle cx="${x}" cy="119" r="10" fill="#ded9fa"/>`).join('')}
    ${Array.from({length:covered?taken:total},(_,i)=>seat(19+i*52,i<taken)).join('')}
    ${covered?'<rect x="174" y="28" width="101" height="60" rx="8" fill="#453483"/><text x="225" y="70" fill="white" text-anchor="middle" font-size="34">?</text>':''}
    </svg><div>${taken} children · ${covered?'?':total-taken} empty seats</div></div>`;
}

export function tryModel(left,guess,total) {
  const sum = left+guess;
  const dots = Array.from({length:Math.max(total,sum)},(_,i)=>
    `<i class="${i<left?'seen':i>=total?'extra':i<sum?'guess':'gap'}"></i>`).join('');
  return `<div class="plate-attempt">You tried ${left} and ${guess}. That makes ${sum}.
    <div aria-hidden="true">${dots}</div>${sum>total?'The crossed dots are extra.':'Fill the empty circles.'}</div>`;
}

export function drawing(marks,done) {
  const count = side=>marks.filter(m=>m.side===side).length;
  return `<div class="bond-board"><div class="bond-total">Whole <b>4</b></div>
    <div class="bond-fork"></div><div class="bond-parts">${['blue','orange'].map((colour,side)=>
      `<div class="bond-group ${colour}">
        <button class="bond-plate dot-plate" data-pad="${side}" aria-label="Draw a dot on the ${colour} plate" ${done?'disabled':''}>
          <svg viewBox="0 0 128 112" aria-hidden="true">${marks.filter(m=>m.side===side).map(m=>
            m.path ? `<polyline points="${m.path.join(' ')}"/>` : `<circle cx="${m.x}" cy="${m.y}" r="9"/>`).join('')}</svg>
        </button><span>Part <b>${count(side)}</b></span></div>`).join('')}</div>
    <strong>${marks.length} of 4 marks</strong></div>
    ${done?'':'<div class="mini-actions"><button class="quiet" data-action="undo-dot">Undo</button><button class="primary" data-action="check-dots">Check</button></div>'}`;
}

// Keep each freehand mark. A tap or keyboard press makes a round dot.
export function bindPads(root,add) {
  for (const pad of root.querySelectorAll('[data-pad]:enabled')) {
    const svg = pad.querySelector('svg');
    const ink = document.createElementNS(svg.namespaceURI,'polyline');
    svg.append(ink);
    // Touch can send a second click to the newly rendered pad after pointerup.
    // Only keyboard and assistive clicks need the delegated click handler.
    pad.onclick=e=>{ if(e.detail>0) e.stopPropagation(); };
    let path;
    const point = e=>{
      const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return [Math.max(10,Math.min(118,x)),Math.max(10,Math.min(102,y))];
    };
    pad.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      pad.setPointerCapture(e.pointerId);
      path=[point(e)];
    };
    pad.onpointermove=e=>{
      if(!path || !e.isPrimary) return;
      path.push(point(e));
      ink.setAttribute('points',path.join(' '));
    };
    pad.onpointercancel=()=>{path=null;ink.removeAttribute('points');};
    pad.onpointerup=e=>{
      if(!path || !e.isPrimary) return;
      const [x,y]=path[0];
      add(Number(pad.dataset.pad),{x,y,path:ink.getTotalLength()>12?path:null});
      path=null;
    };
  }
}
