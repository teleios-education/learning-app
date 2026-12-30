const group=(x,y,body,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const text=(x,y,label,size=17,fill='#382659')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${fill}">${label}</text>`;
const colours={Teddy:'#bb682c',Panda:'#322f4e',Bunny:'#d6abc8'};
const icons={cup:'☕',car:'🚗',drum:'🥁',ball:'⚽',apple:'🍎',banana:'🍌',book:'📕',duck:'🦆',rocket:'🚀',train:'🚂',kite:'🪁',boat:'⛵',plane:'✈️',star:'⭐'};
export const toyNames=[['duck','boat','train','car','ball','drum'],['car','kite','duck','rocket','drum','ball'],['plane','train','ball','boat','car']];
export function toy(name){
  if(icons[name])return text(0,19,icons[name],48);
  const c=colours[name],bunny=name==='Bunny',panda=name==='Panda';
  const face=panda?'#fff':bunny?'#fff0f8':'#eaa056';
  return circle(0,12,17,c)+circle(0,13,12,'#fff2dc')+
    [-1,1].map(s=>group(s*15,21,circle(0,0,8,c)+circle(0,0,5,face))+
      group(s*16,-20,bunny?rect(-9,-17,16,30,8,c)+rect(-5,-13,8,24,4,'#ffecf6'):circle(0,0,11,c)+circle(0,0,6,'#ffccaf'))).join('')+
    circle(0,-7,23,c)+circle(0,-7,21,face)+
    [-1,1].map(s=>(panda?circle(s*10,-10,8,c):'')+circle(s*10,-10,3.8,'#2d2042')+circle(s*10-1,-11,1.4,'white')+circle(s*15,-2,3.6,'#fc9e91')).join('')+
    '<ellipse cy="1" rx="11" ry="9" fill="#fff3df"/><path d="M-5 -3Q0 -7 5 -3Q0 5 -5 -3" fill="#402133"/><path d="M-5 3Q0 8 5 3" fill="none" stroke="#402133" stroke-width="2" stroke-linecap="round"/>'+
    '<path d="M-9 12L0 15L9 12V21L0 18L-9 21Z" fill="#7748e2"/>';
}
export const token=name=>`<svg class="play-toy" viewBox="-38 -40 76 76" aria-hidden="true">${toy(name)}</svg>`;
const floor=rect(0,0,320,220,16,'#ddf5fd')+rect(0,152,320,70,0,'#ffdeaf')+
  '<path d="M0 151H320" stroke="#fff" stroke-width="8"/><ellipse cx="160" cy="184" rx="144" ry="22" fill="#f3a78a"/>'+
  '<path d="M12 46Q14 31 30 33Q46 6 59 32Q79 30 81 46Z" fill="white"/>';
const chest=rect(-52,-32,104,64,6,'#f0942e')+rect(-56,-36,112,14,4,'#ffc450')+rect(-13,-12,26,12,6,'#ac5529')+rect(-7,-8,14,4,2,'#ffd991');
const chair=rect(-31,-49,14,100,6,'#7045ba')+rect(18,3,12,48,5,'#7045ba')+rect(-33,-7,66,15,6,'#9971f2')+rect(-34,-52,18,40,8,'#9871ee');
const gap=rect(-53,0,106,38,5,'#ed9236')+rect(-57,0,114,10,3,'#ffbe40');
const stamp=(x,y,name,scale=1)=>group(x,y,toy(name),scale);
export function room(t,at){
  const {kind,flip,toy:name}=t;
  const x=flip?220:100,other=320-x;
  const item=(id,a,b)=>at===id?stamp(a,b,name):'';
  switch(kind){
    case 'box':return [floor+group(x,138,'<ellipse cy="-23" rx="52" ry="17" fill="#913d24"/>'+item('inside',0,-43)+chest)+item('outside',other,141),
      [['inside',x,102],['outside',other,141]]];
    case 'gap':return [floor+group(160,162,gap)+item('top',160,133)+item('above',160,45),[['above',160,45],['top',160,133]]];
    case 'chair':if(t.demo)return [floor+group(81,137,chair)+item('beside',160,157),[]];
      return [floor+group(x,137,chair)+item('beside',other,157)+item('above',x,44),[['beside',other,157],['above',x,44]]];
    case 'chairs':{
      const outside=flip?36:284;
      const seats=t.demo?[81,239]:[102,218];
      return [floor+seats.map(cx=>group(cx,137,chair)).join('')+item('between',160,157)+item('outside',outside,157),
        [['outside',outside,157],['between',160,157]]];
    }
    case 'facing':return [floor+`<g transform="translate(160 136) scale(${flip?-1:1} 1)">${chair}<path d="M-4 -32H28V-43L49 -25L28 -7V-18H-4Z" fill="#4a2ca1"/></g>`+
      item('behind',flip?258:62,157)+item('front',flip?62:258,157),[['behind',flip?258:62,157],['front',flip?62:258,157]]];
    case 'book':return [floor+rect(100,96,120,26,5,'#df486a')+rect(107,101,113,16,2,'#fffcea')+rect(186,102,12,27,1,'#7635be')+
      stamp(160,at==='above'?52:169,name),[]];
    case 'lid':return [floor+[83,237].map((cx,i)=>group(cx,155,gap)+stamp(cx,!!i===flip?126:62,i?name:(name==='Bunny'?'Teddy':'Bunny'))).join(''),
      [['left',83,flip?62:126],['right',237,flip?126:62]]];
    case 'plate':return [floor+rect(0,60,320,160,0,flip?'#ffd3c5':'#b7e9d8')+circle(160,135,52,'#629cb8')+circle(160,135,48,'white')+circle(160,135,35,'#d7f0ff')+
      item('left',53,134)+item('right',267,134),[['left',53,134],['right',267,134]]];
    case 'shelf':{
      const slots=['top','middle','bottom'].map((id,i)=>[id,160,39+i*68]);
      return [floor+rect(49,4,222,212,7,'#994d28')+rect(59,10,202,192,2,flip?'#ffe5bf':'#ffedcd')+
        slots.map(([id,cx,cy])=>rect(46,cy+25,228,10,4,'#d68441')+item(id,cx,cy)).join(''),slots];
    }
    case 'distance':{
      const basket=flip?35:285,near=t.demo?(flip?99:221):(flip?116:204),far=t.demo?(flip?221:99):(flip?268:52);
      let [a,b]=[['ball','drum'],['car','duck'],['boat','train']][t.variant||0];
      if(t.demo&&flip)[a,b]=[b,a];
      return [floor+text(basket,172,'🧺',55)+stamp(near,151,a)+stamp(far,151,b),[['near',near,151],['far',far,151]]];
    }
  }
}
export function hands(right){
  const hand='<path d="M-23 39Q-43 26 -41 5V-36Q-33 -49 -26 -36V-7V-54Q-18 -66 -11 -54V-10V-62Q-3 -74 5 -62V-10V-51Q13 -62 20 -51V0L33 -14Q53 -23 44 -1L22 34V51H-23Z" fill="#bc714a" stroke="#7e4028" stroke-linejoin="round" stroke-width="3"/>'+rect(-26,38,51,20,5,'#6845db');
  return floor+[false,true].map(r=>group(r?235:85,92,(r===right?circle(0,0,70,'#ffdb68'):'')+`<g transform="scale(${r?-1:1} 1)">${hand}</g>`+text(0,101,r?'Right':'Left',22))).join('');
}
