const panel = content => '<div class="fm-panel m9-panel">' + content + '</div>';
const picture = (height, label, content) => `<svg viewBox="0 0 300 ${height}" role="img" aria-label="${label}">${content}</svg>`;
const text = (x, y, label, size = 16) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="#212846">${label}</text>`;
const line = (d, colour, width) => `<path d="${d}" stroke="${colour}" stroke-width="${width}" fill="none" stroke-linejoin="round"/>`;
const block = (x, y, size = 30, yellow = false) => `<rect x="${x+1}" y="${y+1}" width="${size-2}" height="${size-2}" rx="4" fill="${yellow ? '#ffda57' : '#54c3e9'}" stroke="${yellow ? '#9b6000' : '#1b5690'}" stroke-width="2"/>`;
const row = (n, gap = -1) => Array.from({length:n}, (_,i) => i === gap ? '' : block(30+i*30, 30)).join('');

export function bookUnits(n, reveal) {
  const tiles = (count,y,w) => Array.from({length:count},(_,i)=>
    `<rect x="${30+i*w}" y="${y}" width="${w}" height="22" rx="3" fill="#66c9ef" stroke="#234871" stroke-width="2"/>`).join('');
  return picture(150,'A book with '+n+' long blocks'+(reveal?' and '+2*n+' short blocks':''),
    tiles(n,8,240/n)+'<rect x="30" y="39" width="240" height="66" rx="8" fill="#7951c4"/><path d="M47 40V104" stroke="#d1bcff" stroke-width="4"/>'+
    text(150,82,'🌙  ⭐  🌙',26)+(reveal?tiles(2*n,115,120/n):text(150,135,'?')));
}

export function stringRow(n, placed, gap, overlap=false) {
  const blocks = overlap ? Array.from({length:n},(_,i)=>block(30+i*30-(i===2?14:0),i===2?24:30)).join('') : row(placed,gap);
  return picture(68,overlap?'Two blocks overlap':gap>=0?'A gap between blocks':'Blocks touching end to end',
    line('M30 15h'+n*30,'#a54528',5)+blocks);
}

function ribbons(sizes, double = false) {
  return picture(120, double ? 'Two short red ribbons fit along one gold ribbon' : 'Three ribbons start together',
    line('M30 0V119','#563782',3) + sizes.map((n,i) =>
      line('M31 '+(18+35*i)+'h'+(n*30-1),['#e45259','#278abb','#efaa1f'][i],19) +
      (double ? '' : Array.from({length:n-1},(_,j) => line('M'+(60+j*30)+' '+(9+35*i)+'v18','#fff',2)).join('')) +
      (double && i===0 ? line('M93 18h57','#e45259',19) + text(185,24,'2 + 2') : text(60+n*30,24+35*i,n))
    ).join(''));
}

export function handSpans(n, placed, feet=false) {
  return picture(84, placed+(feet?' foot lengths':' hand spans')+' along the edge',
    line('M15 20h'+n*52,'#b97542',15) +
    Array.from({length:placed},(_,i) => (feet ? `<g transform="translate(${15+i*52} 55)" fill="#367da8"><path d="M0 0Q0 -11 16 -7Q22 -5 30 -11Q43 -17 44 -1Q44 13 27 9L10 8Q0 9 0 0"/><circle cx="48" cy="-8" r="4"/><circle cx="49" cy="0" r="3"/><circle cx="47" cy="7" r="2.5"/></g>` : text(41+i*52,70,'🖐️',41)) +
      line('M'+(15+i*52)+' 34v-6h52v6','#6747d3',2)).join(''));
}

export function bearHeight(n, placed) {
  return picture(n*30+26, 'Bear with '+placed+' blocks stacked from the floor',
    line('M45 '+(n*30+11)+'h210','#774f3c',3) +
    line('M48 10H230','#77558e',1) +
    `<g transform="translate(109 10) scale(${n*0.3})" fill="#b46535">
      <ellipse cy="71" rx="33" ry="28"/><ellipse cy="72" rx="21" ry="23" fill="#f8cb91"/>
      <circle cx="-24" cy="12" r="12"/><circle cx="24" cy="12" r="12"/>
      <ellipse cy="30" rx="32" ry="28" fill="#d88443"/>
      <circle cx="-12" cy="26" r="4" fill="#37233b"/><circle cx="12" cy="26" r="4" fill="#37233b"/>
      <ellipse cy="40" rx="13" ry="10" fill="#ffdb9e"/><ellipse cy="36" rx="6" ry="4" fill="#37233b"/>
      <circle cx="-27" cy="87" r="13"/><circle cx="27" cy="87" r="13"/>
      <circle cx="-27" cy="87" r="7" fill="#ffcc96"/><circle cx="27" cy="87" r="7" fill="#ffcc96"/>
    </g>` +
    Array.from({length:placed},(_,i)=>block(194,10+(n-i-1)*30)).join(''));
}

export function lengthScene(scene, ruler) {
  const scenes = {
    book: () => bookUnits(3,false),
    units: () => bookUnits(3,true),
    feet: () => handSpans(4,4,true),
    gap: () => stringRow(6,6,2),
    overlap: () => stringRow(6,6,-1,true),
    fixed: () => stringRow(6,6),
    line: () => ribbons([2,3,4]),
    double: () => ribbons([2,3,4],true),
    spans: () => handSpans(3,3),
    tall: () => bearHeight(3,3),
    signs: () => ribbons([2,3,4]) + '<strong>2 &lt; 3 &lt; 4</strong><strong>2 &lt; 4　 ·　 4 &gt; 2</strong>',
    ruler: () => ruler() + '<strong>4 cm</strong>',
  };
  return panel(scenes[scene]());
}

export function parcelScale([icon, name, amount], placed, yellow = false) {
  const tilt = Math.sign(amount - placed);
  const left = 120 + tilt*19, right = 120 - tilt*19;
  const result = tilt === 0 ? 'The pans are level' :
    tilt > 0 ? 'The parcel is lower' : 'The blocks are lower';
  const tray = (x,y) => line('M'+(x-60)+' '+y+'h120','#343667',7);
  const blocks = Array.from({length:placed},(_,i) => {
    const count = Math.min(5, placed - Math.floor(i/5)*5);
    return block(224-count*11+i%5*22,right-26-Math.floor(i/5)*22,22,yellow);
  }).join('');
  return `<div class="lab-scale" data-basket="scale">` +
    picture(173, name + ', '+placed+' blocks. '+result,
      text(76,23,name) + text(224,23,yellow?'Yellow blocks':'Blue blocks') +
      '<path d="M150 91L129 163H171Z" fill="#efae31"/>' +
      line('M76 '+left+'L224 '+right,'#724bc6',8) +
      '<circle cx="150" cy="120" r="7" fill="#fff" stroke="#483580" stroke-width="3"/>' +
      tray(76,left) + tray(224,right) + text(76,left-12,icon,42) + blocks) +
    '<strong>'+result+'</strong></div>';
}

export function weightRow(count,set) {
  const size=28;
  const yellow=i=>set==='yellow'||(set==='mixed'&&i===1);
  const title=set==='mixed'?'Blue and yellow blocks':set==='blue'?'Blue blocks':'Yellow blocks';
  return picture(42,title,Array.from({length:count},(_,i)=>block(150-count*size/2+i*size,6,size,yellow(i))).join(''));
}

export function twoWeights(item,count){
  return '<strong>'+item[0]+' '+item[1]+'</strong>'+weightRow(count,'blue')+'<b>'+count+' blue blocks</b>'+
    weightRow(count*2,'yellow')+'<b>'+count*2+' yellow blocks</b>';
}

export function massScene(scene) {
  const book = ['📕','Book',4];
  if (scene === 'empty') return panel(parcelScale(['','Parcel',0],0));
  if (scene === 'pair') return panel(parcelScale(['🧦','Socks',2],2) + '<strong>🧦 2 blocks　 📕 4 blocks</strong>');
  if(scene==='mixed')return panel(weightRow(4,'mixed')+'<b>Different weights</b>'+weightRow(4,'blue')+'<b>Matching weights</b>');
  if(scene==='change')return panel(parcelScale(['📕','Book',8],8,true)+'<b>4 blue blocks = 8 yellow blocks</b>');
  return panel(parcelScale(book, {low:2,extra:5,level:4}[scene]));
}
