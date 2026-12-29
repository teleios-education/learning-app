// Side views keep the point of contact with the table or ramp visible.
const star='<path d="M0 -12L3 -4L12 -3L5 3L7 12L0 7L-7 12L-5 3L-12 -3L-3 -4Z" fill="#fff3aa" stroke="none"/>';
const rollable=['ball','side','paintSide','tubeSide'];
export const rolls=shape=>rollable.includes(shape);
const box=(width,height,colour)=>`<rect x="${-width/2}" y="${-height/2}" width="${width}" height="${height}" rx="2" fill="${colour}"/>${star}`;
function piece(shape,spin=''){
  if(shape==='box')return box(74,44,'#e96556');
  if(shape==='cube')return box(52,52,'#8471ef');
  if(shape==='pyramid')return '<path d="M-34 28L0 -28L34 28Z" fill="#ffc149"/><path d="M0 -28L10 28H34Z" fill="#ee8a39"/>';
  if(shape==='ball')return '<circle r="26" fill="#ea5278"/><path d="M-20 1Q-19 -14 -6 -19" fill="none" stroke="#ffa8b8" stroke-width="5"/>'+star;
  if(['round','square'].includes(shape))return (shape==='round'?'<circle r="18"/>':'<rect x="-18" y="-18" width="36" height="36"/>')+'<circle r="10" fill="#ffda67"/><path d="M0 0V-10" stroke-width="4"/>';
  const tube=shape.startsWith('tube');
  const fill=tube?'#d99955':shape.startsWith('paint')?'#5c8af6':'#29baa1';
  if(rolls(shape))return `<path fill="${fill}" d="M-10 -26H10A26 26 0 0 1 10 26H-10A26 26 0 0 1 -10 -26Z"/>
    <circle cx="10" r="26" fill="${tube?'#ffcd90':'#deeffb'}"/><circle cx="10" r="20" fill="${tube?'#704225':fill}"/>${group(10,0,tube?'<path d="M0 -20V-26" stroke-width="4"/>':star,spin)}`;
  return `<rect x="-26" y="-31" width="52" height="62" fill="${fill}"/>
    <ellipse cy="-31" rx="26" ry="6" fill="${tube?'#704225':'#deeffb'}"/>${tube?'':'<path d="M-26 26H26M-26 -21H26"/>'+star}`;
}
const group=(x,y,content,attr='')=>`<g transform="translate(${x} ${y})"><g ${attr}>${content}</g></g>`;
const height=shape=>({box:44,cube:52,pyramid:56,tin:62,paint:62,tube:62}[shape]||52);
const svg=(content,view,label,cls='')=>`<svg class="${cls}" role="img" aria-label="${label}" viewBox="${view}" stroke="#342652" stroke-width="2" stroke-linejoin="round" fill="#3b3658">${content}</svg>`;
export const icon=(shape,label)=>svg(piece(shape),'-44 -40 88 80',label,'play-toy');
const table='<rect x="12" y="139" width="296" height="13" rx="5" fill="#e6a465"/><path d="M37 152V171M283 152V171" stroke-width="11"/>';
const target='<rect x="-38" y="-30" width="76" height="60" rx="9" stroke-dasharray="5 5" fill="white"/>';
const ground='<path d="M0 152Q75 122 149 148T320 146V180H0" fill="#afe4bc" stroke="none"/>';
function ramp(shape,move){
  const turn=rolls(shape);
  const object=shape?piece(shape):target;
  const travel=move?'class="rs-run"':'';
  const spin='class="rs-spin"';
  const body=move&&turn?(shape==='ball'?group(0,0,object,spin):piece(shape,spin)):object;
  return ground+'<g transform="translate(13 87) rotate(13)"><path d="M0 0H302L0 70Z" fill="#ffc96b"/><path d="M0 0H302" stroke-width="4"/>'+
    group(46,shape?-height(shape)/2:-30,body,travel)+'</g>';
}
function car(wheel){
  const tyre=wheel?piece(wheel):'<circle r="18" stroke-dasharray="4 4" fill="white"/>';
  const body='<path d="M-61 0V-35H-42L-24 -64H18L41 -35H61V0Z" fill="#ff785c"/><path d="M-31 -35L-18 -55H13L28 -35Z" fill="#defaff"/>';
  return ground+'<path d="M0 137H320" stroke-width="5"/>'+group(78,117,body+
    [-36,36].map(x=>group(x,0,tyre,wheel==='round'?'class="rs-wheel"':'')).join(''),wheel==='round'?'class="rs-drive"':'');
}
function tower(shape,stack){
  const h=shape?height(shape):60;
  const unsteady=shape==='pyramid'||rolls(shape);
  const top=group(0,-h-18,box(36,36,'#ffb934'));
  return table+group(160,139,group(0,-h/2,shape?piece(shape):target)+
    (stack?group(0,0,top,unsteady?`class="rs-fall" style="--rs-height:${h}px"`:'class="rs-stack"'):group(0,-109,box(36,36,'#ffb934'))));
}
export function scene(kind,shape,active,label){
  let body;
  if(['ramp','slide','why'].includes(kind))body=ramp(shape,active);
  else if(kind==='wheel')body=car(shape);
  else if(kind==='tower')body=tower(shape,active);
  else if(kind==='tip')body=table+group(160,139,group(0,-28,piece('pyramid'),active?'transform="rotate(180)"':''),active?'class="rs-tip"':'');
  else body=table+group(rolls(shape)?107:160,shape?-height(shape)/2+139:109,shape?piece(shape,'class="rs-roll-short"'):target,rolls(shape)?'class="rs-nudge"':'');
  return svg(body,'0 0 320 172',label,'rs-scene');
}
