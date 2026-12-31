import { shapePicture } from '../lesson/activities/geometry-boards.js';
import { dial } from '../lesson/activities/movement-art.js';
import { grid, journey, stepsIn } from '../lesson/activities/treasure-map.js';

function pieces(kind) {
  const paths = {
    squares:['M5 10h60v60H5Z','M85 10h60v60H85Z'],
    halves:['M35 10h30v60H35Z','M85 10h30v60H85Z'],
    triangles:['M23 10h60L23 70Z','M127 70H67l60-60Z']
  };
  return `<svg viewBox="0 0 150 80" role="img" aria-label="Two matching pieces with a gap">
    <path d="${paths[kind][0]}" fill="#fac454"/><path d="${paths[kind][1]}" fill="#58baac"/></svg>`;
}

export function geometryArt(g) {
  if (g.shape) return shapePicture(g);
  if (g.cards) return g.cards.map((card,i)=>`<div class="geo-card">
    <div style="transform:rotate(${card.tilt||0}deg) scale(${card.small?0.57:1})">${shapePicture(card)}</div>
    <b>${'ABC'[i]}</b></div>`).join('');
  if (g.join) return pieces(g.join);
  if (g.inside) return `<div class="geo-box" aria-label="Inside the box">${'🧸'.repeat(g.inside)}</div>
    <div aria-label="Outside the box">${'🧸'.repeat(g.outside)}</div>`;
  if (g.icons || g.count) {
    const icons = g.icons ?? ['🐰','🚗','🧸','🪀','🦆','🚂'].slice(0,g.count);
    return icons.map((icon,i)=>`<span>${icon}${g.numbered?'<b>'+(i+1)+'</b>':''}</span>`).join('');
  }
  if (g.forward) return `<div class="geo-drive"><div>🚩 ${'→ '.repeat(g.forward)}</div>
    <div>${'← '.repeat(g.back)}</div></div>`;
  if (g.start!==undefined) return dial(g.start,g.turns);
  return dial(g.from,0,false,0,[12,3,6,9]);

}

const points = [[50,16],[15,80],[85,80]];
function triangleLines(middle,selected) {
  const line = (a,b,colour) => `<line x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}" stroke="${colour}" stroke-width="3"/>`;
  return `<svg viewBox="0 0 100 100">${line(middle,(middle+1)%3,'#334471')}${line(middle,(middle+2)%3,'#334471')}
    ${selected.length===2?line(...selected,'#13856a'):''}</svg>`;
}

export function geometryTask({question:q,content,add,button,submit}) {
  const board = add('div','');
  board.className = 'geo-play';
  const status = add('strong','');
  status.setAttribute('role','status');
  const controls = add('div','');
  controls.className = 'choices geo-controls';
  if (q.triangle!==undefined) {
    const selected = [];
    const drawing = add('div','',board);
    drawing.setAttribute('role','img');
    drawing.setAttribute('aria-label', 'Two lines meet at ' + 'ABC'[q.triangle]);
    const dots = points.map(([x,y],i)=>{
      const dot = button('ABC'[i],()=>{
        if (selected.includes(i)) selected.splice(selected.indexOf(i),1);
        else if (selected.length<2) selected.push(i);
        render();
      },board);
      dot.style.left = x+'%';
      dot.style.top = y+'%';
      return dot;
    });
    const check = button('Check my line',()=>submit(selected.map(i=>'ABC'[i]).sort().join(' and ')),controls,'primary');
    function render() {
      drawing.innerHTML = triangleLines(q.triangle,selected);
      dots.forEach((dot,i)=>{
        dot.setAttribute('aria-pressed',String(selected.includes(i)));
        dot.disabled = selected.length===2 && !selected.includes(i);
      });
      check.disabled = selected.length!==2;
      status.textContent = ['Tap the first dot.','Tap the next dot.','Tap a dot again to change it.'][selected.length];
    }
    return render();
  }

  let route = '';
  const map = q.hunt;
  const walk = move => {
    const next = route + move;
    if (journey(map,next).length!==next.length+1) {
      status.textContent = 'You can’t step there. Try turning first.';
      return;
    }
    route = next;
    renderMap();
  };
  button('↶ Left',()=>walk('L'),controls);
  button('Step',()=>walk('F'),controls);
  button('Right ↷',()=>walk('R'),controls);
  const actions = add('div','');
  actions.className='choices geo-controls';
  const undo = button('Undo',()=>{route=route.slice(0,-1);renderMap();},actions);
  const check = button('Check my path',()=>{
    const end = journey(map,route).at(-1);
    submit(end.at===map.goal && stepsIn(route)===map.limit ? q.answer : '');
  },actions,'primary');
  function renderMap() {
    board.innerHTML=grid(map,journey(map,route));
    const steps=stepsIn(route);
    status.textContent = `${steps} of ${map.limit} steps`;
    check.disabled = steps===0;
    undo.disabled = !route;
  }
  renderMap();
}
