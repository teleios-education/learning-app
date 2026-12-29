import { sortingExamples } from '../../../curriculum/grade-1-maths/flat-shapes.js';

const palette = { blue:'#397ae7', red:'#e54357', gold:'#ffc044', green:'#20ad89' };
const facts = {
  Circle:'A circle is round and has no corners.',
  Triangle:'A triangle has three straight sides and three corners.',
  Square:'A square has four equal sides and four square corners.',
  'Long rectangle':'This rectangle has four square corners, two long sides and two short sides.',
};
const label = p => [p.size,p.colour,p.shape].filter(Boolean).join(' ');
const token = (shape,colour,size='big') => ({shape,colour,size});

function tile({shape,colour='blue',size,angle=0,width,object}, marks=false) {
  const x = shape==='Square' ? 43 : (width || 108)/2;
  const y = shape==='Square' ? 43 : 26;
  const points = shape==='Circle' ? [] : shape==='Triangle' ?
    [[0,-53],[x,40],[-x,40]] : [[-x,-y],[x,-y],[x,y],[-x,y]];
  const edge = points.length ? 'M'+points.join('L')+'Z' : 'M0 -52a52 52 0 1 1 0 104a52 52 0 1 1 0 -104';
  const details = {
    lid:'<circle r="42" fill="none" stroke="white" stroke-width="3"/>',
    plate:'<circle r="36" fill="#ffffff88"/>',
    'clock face':'<path d="M0 -32V0H21" stroke="white" stroke-width="5" fill="none"/>',
    'book cover':'<path d="M-42 -26V26" stroke="#fff9" stroke-width="4"/><rect x="-24" y="-14" width="55" height="14" fill="white" rx="3"/>',
    tile:'<path d="M0 -27L27 0L0 27L-27 0Z" fill="#fff5"/>',
  };
  const corners = points.map(([cx,cy],i)=>`<g class="fs-count" style="--n:${i}"><circle cx="${cx}" cy="${cy}" r="11" fill="#292055"/><text x="${cx}" y="${cy+5}" text-anchor="middle" fill="white" font-size="15" font-weight="900">${i+1}</text></g>`).join('');
  return `<svg class="play-toy fs-piece" viewBox="-76 -76 152 152" role="img" aria-label="${size?label({shape,colour,size}):facts[shape]}">
    <g transform="rotate(${angle}) scale(${size==='small'?.58:1})">
      <path d="${edge}" fill="${palette[colour]}" stroke="#20204036" stroke-width="3"/>
      ${details[object]||''}
      ${marks?`<path class="fs-trace" pathLength="1" d="${edge}" fill="none" stroke="#392279" stroke-width="5"/>${corners}`:''}
    </g></svg>`;
}
const group = html => '<div class="fs-row">'+html+'</div>';
const action = (id,text) => `<button class="quiet" data-action="${id}">${text}</button>`;
const slot = (target,html,done=false) => done ? '<div class="fs-slot">'+html+'</div>' :
  `<button class="quiet fs-slot" data-basket="${target}">${html}</button>`;

export function gridGoal(t) {
  return { size:t.rows[Math.floor(t.missing/2)], shape:t.cols[t.missing%2] };
}
function grid(t,filled,example=false) {
  const goal = gridGoal(t);
  const mark = active => active && example ? ' class="fs-guide"' : '';
  return '<div class="fs-grid"><span></span>'+t.cols.map(s=>`<strong${mark(s===goal.shape)}>${s}</strong>`).join('')+
    t.rows.map((size,r)=>`<strong${mark(size===goal.size)}>${size}</strong>`+
      t.cols.map((shape,c)=>r*2+c===t.missing ?
        slot('gap',filled?tile(filled):'?',example||!!filled):
        '<span>'+tile(token(shape,'green',size))+'</span>').join('')).join('')+'</div>';
}
const cake = pieces => `<div class="fs-cake"><div>${pieces.map(p=>tile(p)).join('')}</div></div>`;
const pattern = (pair,last) => group([...pair,...pair,last].map(p=>p?tile(p):'<b>?</b>').join(''));
const smallCircle = token('Circle','red','small');
const blueSquare = token('Square','blue');
function sorted(rule) {
  const pieces=sortingExamples.pieces;
  const groups=[...new Set(pieces.map(p=>p[rule]))];
  return group(groups.map(g=>slot(g,'<strong>'+g+'</strong>'+group(pieces.filter(p=>p[rule]===g).map(p=>tile(p)).join('')),true)).join(''));
}

function demo(scene,change) {
  const reveal=action('fs-reveal','Show me');
  const big=(p,marks=false)=>'<div class="fs-big">'+tile(p,marks)+'</div>';
  switch(scene) {
    case 'circle':return big({shape:'Circle',object:'lid'},true)+'<b>Circle · 0 corners</b>';
    case 'triangle':return big({shape:'Triangle',colour:'red',width:53},true)+'<b>3 straight sides · 3 corners</b>';
    case 'turn':return group(big({shape:'Triangle',width:37,angle:change?95:0})+big({shape:'Triangle',width:62,colour:'green'}))+
      action('fs-reveal',change?'Turn back':'Turn')+(change?'<p>Both still have three straight sides.</p>':'');
    case 'corner':return big({shape:'Long rectangle',object:'book cover',width:110,colour:'green'},true)+
      '<svg viewBox="0 0 180 64" width="180" aria-label="The paper corner fits the book corner"><rect x="36" y="6" width="108" height="52" fill="#20ad89"/><path d="M36 6H68L36 38Z" fill="#fff5c3" stroke="#5533bb" stroke-width="2"/><path d="M36 16h10V6" fill="none" stroke="#5533bb"/></svg><b>4 square corners</b>';
    case 'stretch':return big({shape:change?'Long rectangle':'Square',width:120,colour:'gold'})+
      action('fs-reveal',change?'Make a square':'Stretch')+'<p>'+(change?'Still a rectangle! Two sides are longer now.':'All four sides are equal.')+'</p>';
    case 'home':return big({shape:'Square',object:'tile',angle:change?45:0})+action('fs-reveal',change?'Turn back':'Turn');
    case 'groups':return sorted(change||'shape')+group(['shape','colour','size'].map(r=>`<button class="quiet" data-rule="${r}" aria-pressed="${r===(change||'shape')}">${r}</button>`).join(''));
    case 'pattern':return group([smallCircle,token('Square','blue','small'),blueSquare,smallCircle].map(p=>tile(p)).join(''))+
      '<b>The big square is different in size.</b>'+pattern([smallCircle,blueSquare],change?smallCircle:null)+(change?'<b>Circle, square, circle, square, circle!</b>':reveal);
    case 'cake':return group(sortingExamples.cake.map(p=>tile(p)).join(''))+cake(change?[smallCircle]:[])+(change?'<b>Small and red!</b>':reveal);
    case 'grid':return grid(sortingExamples.grid,change?sortingExamples.grid.pieces[0]:null,true)+(change?'<b>A small triangle fits both clues.</b>':reveal);
  }
}

export function fits(t,p,target) {
  switch(t.kind){
    case 'sort': return p[t.rule]===target;
    case 'odd': return t.pieces.filter(other=>other[t.rule]===p[t.rule]).length===1;
    case 'pattern': return p.shape===t.pair[0].shape;
    case 'cake': return p.size===t.size && p.colour===t.colour;
    case 'grid': return p.shape===gridGoal(t).shape && p.size===gridGoal(t).size;
  }
}
function hintFor(t) {
  switch(t.kind) {
    case 'sort': return 'Look only at '+t.rule+'. Find the box that matches.';
    case 'odd': return 'Which piece has no partner with the same '+t.rule+'?';
    case 'pattern': return 'Say the first two shapes. Repeat them in that order.';
    case 'grid': return 'Read the size on the left. Then look at the shape above the empty space.';
    case 'explain': return 'Check the size. Then check the colour. Which clue does the piece miss?';
    case 'cake': return 'Check the size first. Is it '+t.size+'? Now check the colour.';
    case 'reason': case 'square': return 'All rectangles have four square corners. Compare the lengths of the sides.';
    default: return 'Count the corners. If there are four, look at the lengths of the sides.';
  }
}
export function createFlatStudio({state,lesson,task,activity,report,error,finishRound}) {
  let selected, placed, turned;
  function reset() { selected=null; placed=new Map(); turned=false; }
  function teachingArt(scene) {
    return '<div class="fs-lesson" aria-live="polite">'+demo(scene,false)+'</div>';
  }
  function nameBoard(t) {
    const done=state.roundDone;
    if(t.kind==='explain')return group(tile({...t.piece,size:t.piece.size==='small'?'big':'small'})+'<span class="fs-focus">'+tile(t.piece)+'</span>')+(done?'':group(t.choices.map((choice,i)=>`<button class="quiet" id="answer-${i}" data-answer="${i}">${choice}</button>`).join('')));
    if(t.kind==='square')return group([0,1,2].map(n=>{
      const shape=n===t.answer?'Square':'Long rectangle';
      const svg=tile({shape,angle:t.angle+30*n,width:n===1?98:116,colour:'blue'});
      return done?(n===t.answer?svg:''):`<button class="quiet fs-pick" id="answer-${n}" data-answer="${n}">${svg}</button>`;
    }).join(''));
    return '<div class="fs-big">'+tile({...t,angle:t.angle+(turned?45:0)})+'</div>'+
      (done?'':action('fs-rotate',turned?'Turn back':'Turn the card')+
        group(t.choices.map((_,n)=>{
          const i=(n+state.round+Number(state.alternate))%t.choices.length;
          return `<button class="quiet" id="answer-${i}" data-answer="${i}">${t.choices[i]}</button>`;
        }).join('')));
  }
  function selectionBoard(t) {
    const done=state.roundDone;
    const picked=[...placed.keys()].map(i=>t.pieces[i]);
    let target='';
    if(t.kind==='grid')target=grid(t,picked[0]);
    if(t.kind==='pattern')target=pattern(t.pair,picked[0]);
    if(t.kind==='sort')target=group(t.groups.map(g=>slot(g,'<strong>'+g+'</strong>'+
      group(picked.filter(p=>p[t.rule]===g).map(p=>tile(p)).join('')),done)).join(''));
    if(t.kind==='cake')target=slot('cake',cake(picked)+'Ada’s cake',done);
    const draggable=['sort','grid','cake'].includes(t.kind);
    const options=group(t.pieces.map((p,i)=>{
      if(placed.has(i))return '<span class="fs-empty">✓</span>';
      const drag=draggable?'data-drag-icon="◆"':'';
      return `<button class="quiet fs-pick" id="answer-${i}" data-answer="${i}" ${drag} aria-pressed="${selected===i}" aria-label="${label(p)}">${tile(p)}</button>`;
    }).join(''));
    return target+(done?(t.kind==='odd'?group(tile(picked[0])):''):options);
  }
  function board() {
    const t=task();
    return '<div class="fs-lesson">'+(t.pieces?selectionBoard(t):nameBoard(t))+'</div>';
  }
  function place(i,target) {
    const t=task(), p=t.pieces[i];
    if(!p||placed.has(i)||state.roundDone)return;
    if(!fits(t,p,target)){
      let why=hintFor(t);
      if(t.kind==='sort')why='This piece is '+(t.rule==='shape'?'a ':'')+p[t.rule].toLowerCase()+'. Try the other box.';
      if(t.kind==='grid')why=p.size!==gridGoal(t).size?'Check the size on the left.':'Check the shape at the top.';
      if(t.kind==='cake')why=p.size!==t.size?'That one is '+p.size+'. Find a '+t.size+' one.':'That one is '+p.colour+'. Find a '+t.colour+' one.';
      return error(why,'answer-'+i);
    }
    placed.set(i,target);
    selected=null;
    const count=t.kind==='sort'?t.pieces.length:t.kind==='cake'?t.pieces.filter(p=>fits(t,p)).length:1;
    if(placed.size<count)return report('That fits! Find the next piece.','answer-'+t.pieces.findIndex((_,n)=>!placed.has(n)));
    return finishRound({
      sort:'You sorted every piece by '+t.rule+'!', cake:'Every decoration matches both clues!',
      grid:'The '+p.size+' '+p.shape.toLowerCase()+' fits the row and the column.',
      pattern:'You found the repeating pair!', odd:'Only this one is '+p[t.rule]?.toLowerCase()+'.',
    }[t.kind]);
  }
  function answer(i) {
    const t=task();
    if(t.kind==='sort'){
      selected=i;
      return report('Now tap the matching box.','answer-'+i);
    }
    if(t.pieces)return place(i);
    if(i!==t.answer)return error(hintFor(t),'answer-'+i);
    if(t.kind==='explain')return finishRound(i?'The size matches, but the colour is different.':'The colour matches, but the size is different.');
    return finishRound(facts[t.shape||'Square']);
  }
  function handle(button) {
    const {action,rule,basket}=button.dataset;
    if(state.stage==='intro'){
      const scene=lesson().teaching[state.round].scene;
      const area=activity.querySelector('.fs-lesson');
      const change=rule||area.dataset.changed!=='true';
      area.dataset.changed=String(change);
      area.innerHTML=demo(scene,change);
      area.querySelector(rule?'[data-rule="'+rule+'"]':'[data-action="fs-reveal"]')?.focus({preventScroll:true});
    } else if(action==='fs-rotate'){
      turned=!turned;
      report('The shape has turned. Its name stays the same.','instruction');
    } else if(basket && task().kind==='sort'){
      if(selected===null)return report('Choose a piece first.','instruction');
      place(selected,basket);
    } else if(basket)return report('Tap a piece below or drag it here.','instruction');
  }
  return {reset,teachingArt,board,answer,handle,prompt:()=>task().prompt,
    hint:()=>report(hintFor(task()),'hint'),drop:(source,target)=>place(Number(source.answer),target)};
}
