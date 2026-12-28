const names = ['Red','Blue','Gold'];
const colours = ['#d84a56','#2676cf','#eaaa29'];
const panel = body => '<div class="fm-panel m9-panel ls-board">'+body+'</div>';
const svg = (h,label,body) => `<svg role="img" aria-label="${label}" viewBox="0 0 300 ${h}">${body}</svg>`;
const label = (x,y,value) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#282149" font-weight="800" font-size="16">${value}</text>`;
function pencils(sizes, shifts = []) {
  return svg(48*sizes.length,'Pencil lengths in squares. '+sizes.map((n,i)=>names[i]+' '+n).join(', '),
    '<path d="M56 0V150" stroke="#237963" stroke-width="3" stroke-dasharray="5 3"/>'+
    sizes.map((n,i)=>{
      const x=58+(shifts[i]||0)*33, y=i*48+13, width=n*33-19;
      return label(24,y+16,names[i])+`<g transform="translate(${x} ${y})">
        <rect width="${width}" height="22" rx="3" fill="${colours[i]}"/>
        <path d="M0 5H${width}" stroke="#fff" opacity=".4" stroke-width="4"/>
        <path d="M${width} 0l19 11-19 11Z" fill="#e1ae79"/><path d="M${width+11} 6l8 5-8 5Z" fill="#27243c"/>
        <rect width="8" height="22" fill="#f3a5b1"/><rect x="8" width="6" height="22" fill="#877c9f"/></g>`;
    }).join(''));
}
function towers(sizes, book=false) {
  return svg(191,sizes.map((n,i)=>names[i]+' '+n+' blocks').join(', '),
    '<path d="M8 156H292" stroke="#795136" stroke-width="4"/>'+
    (book?'<rect x="109" y="106" width="82" height="48" rx="6" fill="#6848bb"/><rect x="116" y="112" width="75" height="36" fill="#fff"/>'+label(152,136,'Book'):'')+
    sizes.map((n,i)=>{
      const x=150+(i-(sizes.length-1)/2)*96;
      return label(x,179,names[i])+Array.from({length:n},(_,j)=>
        `<rect x="${x-28}" y="${132-j*24-(book&&i===1?48:0)}" width="56" height="22" rx="4" fill="${colours[i]}"/>`).join('');
    }).join(''));
}
function lines(size, end, live=false) {
  const ticks=Array.from({length:7},(_,i)=>`<i>${live?'<button class="ls-stop" id="stop-'+(i+1)+'" data-stop="'+(i+1)+'" data-basket="'+(i+1)+'" aria-label="End at '+(i+1)+' squares"></button>':''}</i>`).join('');
  return `<div class="ls-grid"><div>${ticks.replace(/<button.*?<\/button>/g,'')}<b style="width:${size*100/7}%"></b></div>
    <div>${ticks}<b style="width:${end*100/7}%"></b>${live?'<button class="ls-dot" data-drag-icon="🟢" aria-label="Drag to draw or tap a dot to the right"></button>':'<em></em>'}</div></div>`;
}
const scenes={
  offset:()=>pencils([5,3],[0,3]),aligned:()=>pencils([5,3]),order:()=>pencils([5,2,4]),
  lift:()=>towers([4,3,3],true),floor:()=>towers([4,3,3]),line:()=>lines(4,3),longer:()=>lines(4,5),
  build:()=>towers([3,4]),
};
const button=(id,text,attrs='')=>`<button class="quiet" id="${id}" data-ls="${id}" ${attrs}>${text}</button>`;
export function createLongShort({ state, task, report, error, finishRound }) {
  let aligned, selected, count;
  function reset(){ aligned=false; selected=[]; count=0; }
  function prompt(){
    const {kind,goal,find}=task();
    if(kind==='pencils') return aligned ? 'Arrange the pencils from shortest to longest. Tap the next colour.' : 'Line up the pencils. Tap “Line up” or drag the pencils to the green line.';
    if(kind==='towers') return find==='same' ? 'Which two towers are the same height? Tap both colours.' : 'Which tower is shortest? Tap its colour.';
    if(kind==='draw') return 'Draw a line '+goal+' than the red line. Drag from the green dot or tap a dot to finish your line.';
    return 'Build a blue tower taller than the red one. Tap “Add a block” or drag a block above Blue.';
  }
  function board(){
    const {kind,size,sizes}=task();
    const live=!state.roundDone;
    if(kind==='draw') return panel(lines(size,count,live)+(live?button('check-line','Check my line',count?'':'disabled'):''));
    if(kind==='build') return panel('<div data-basket="tower">'+towers([size,count])+'</div>'+(live?'<div class="fm-actions">'+
      button('minus','Take off a block',count?'':'disabled')+button('plus','🟦 Add a block','data-drag-icon="🟦" '+(count===6?'disabled':''))+button('check-tower','Check my tower')+'</div>':''));
    if(kind==='pencils'&&!aligned) return panel('<div class="ls-align" data-basket="line"><div data-ls="align" data-drag-icon="✏️">'+pencils(sizes,task().shifts)+'</div></div>'+button('align','Line up'));
    return panel((kind==='pencils'?pencils(sizes):towers(sizes))+
      (selected.length?'<strong>'+selected.map(i=>names[i]).join(' → ')+'</strong>':'')+
      (live?'<div class="fm-actions">'+names.map((name,i)=>button('pick-'+i,name,selected.includes(i)?'disabled':'')).join('')+'</div>':''));
  }
  function move(key){
    if(state.roundDone||!key)return;
    const {kind,size,sizes,find,goal}=task();
    if(key==='align'){ aligned=true;return report('Now they all start together.','instruction'); }
    if(key==='plus'||key==='minus'){ count=Math.min(6,Math.max(0,count+(key==='plus'?1:-1)));return report('',key); }
    if(key==='check-tower')return count>size?finishRound('Blue is taller! It has '+count+' blocks.'):error('Look at the tops. Add a blue block. Is blue taller yet?',key);
    if(key==='check-line'){
      const ok=goal==='shorter'?count>0&&count<size:count>size;
      return ok?finishRound('Your line is '+goal+'! It crosses '+count+(count===1?' square.':' squares.')):error('Start at the green dot. Stop '+(goal==='shorter'?'before':'past')+' the end of the red line.',key);
    }
    if(!key.startsWith('pick-'))return;
    const i=Number(key.slice(-1));
    if(selected.includes(i))return;
    if(find==='same'){
      if(!sizes.some((n,j)=>j!==i&&n===sizes[i]))return error('Look across the tops. Find two that stop at the same height.',key);
      selected.push(i);
      return selected.length===2?finishRound('Both towers are '+sizes[i]+' blocks tall.'):report('Find the other tower that reaches this height.','instruction');
    }
    if(sizes[i]!==Math.min(...sizes.filter((_,j)=>!selected.includes(j))))return error(kind==='pencils'?'Look at the pencils you still need to choose. Which tip is closest to the green line?':'Find the top closest to the floor.',key);
    selected.push(i);
    if(kind==='towers')return finishRound(names[i]+' is the shortest tower.');
    return selected.length===sizes.length?finishRound(names[selected[0]]+' is shortest. '+names[i]+' is longest.'):report('Choose the next shortest pencil.','instruction');
  }
  function draw(n){count=Number(n);report('You can move the end of your line.','stop-'+n);}
  return {reset,prompt,board,teachingArt:scene=>panel(scenes[scene]()),
    handle:({dataset:d})=>d.stop?draw(d.stop):move(d.ls),
    drop:(source,target)=>{
      if(source.ls==='align'&&target==='line')move('align');
      if(source.ls==='plus'&&target==='tower')move('plus');
      if(task().kind==='draw'&&/^[1-7]$/.test(target))draw(target);
    },
    hint:()=>report(task().kind==='draw'?'Compare where the two lines end.':task().kind==='pencils'?'Start at the green line. Compare the tips.':'Start on the same floor. Look at the tops.','hint')};
}
