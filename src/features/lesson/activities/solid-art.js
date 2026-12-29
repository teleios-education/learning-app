const colours=[
  ['#ffd374','#ffac37','#b96423'],
  ['#a8e8ed','#4fc6ca','#13878f'],
  ['#ffb1a3','#fa7968','#ba3e51'],
  ['#c5b7ff','#9981f6','#6441c2'],
];
const polygon=(p,fill,extra='')=>`<polygon points="${p.join(' ')}" fill="${fill}" stroke="#342851" stroke-width="1.6" stroke-linejoin="round" ${extra}/>`;
const wrap=(body,label)=>`<svg role="img" aria-label="${label}" viewBox="-110 -110 220 220">${body}</svg>`;
const frame=(x,z)=>[[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]];
const path=p=>'M'+p.join('L')+'Z';
const printed=(d,trace)=>`<path d="${d}" fill="none" stroke="#642ac2" stroke-width="5" stroke-linejoin="round" ${trace?'class="lab-trace" pathLength="1"':''}/>`;
const loop=(x,y,r,h)=>`M${x-r} ${y}a${r} ${h} 0 1 1 ${2*r} 0a${r} ${h} 0 1 1 ${-2*r} 0Z`;
const shapes={Circle:loop(0,0,72,72),Square:path([[-68,-68],[68,-68],[68,68],[-68,68]]),
  'Long rectangle':path([[-94,-46],[94,-46],[94,46],[-94,46]]),Triangle:path([[0,-83],[80,62],[-80,62]])};
export const outline=name=>wrap(printed(shapes[name],false),name);

// Project the model and its footprint with the same camera. The last view looks straight down.
export function model(shape,view=0,turned=false,phase=null,object=''){
  const printing=phase!==null;
  const [light,mid,dark]=colours[view%4];
  if(shape==='triangle')return wrap(polygon([[0,-78],[85,70],[-85,70]],mid),'A flat shape with three sides');
  if(shape==='square')return wrap(polygon([[-67,-67],[67,-67],[67,67],[-67,67]],mid),'A flat shape with four equal sides');
  if(shape==='sphere'){
    const r=[73,82,66,54][view];
    return wrap(`<g transform="scale(${turned?-1:1} 1)"><circle r="${r}" fill="${dark}" stroke="#392b57" stroke-width="2"/>
      <circle cx="-6" cy="-7" r="${r-9}" fill="${mid}"/><ellipse cx="-23" cy="-26" rx="14" ry="9" fill="${light}" transform="rotate(-32 -23 -26)"/>
      ${object==='football'?'<path d="M0 -33L33 -10L19 28H-20L-33 -10Z M0 -33V-81M33 -10L77 -24M19 28L48 65M-20 28L-48 65M-33 -10L-77 -24" fill="#403463" stroke="#403463" stroke-width="4"/>':''}</g>`,'A round object with a curved surface');
  }
  const pyramid=['pyramid','base','side'].includes(shape),end=shape==='end';
  const long=shape==='cuboid',tin=shape==='cylinder';
  const unit=[42,39,35,32][view];
  const w=long?[76,68,74,60][view]:pyramid?47:end?35:unit;
  const d=long?[35,39,31,34][view]:w;
  const height=tin?[97,87,55,126][view]:pyramid?[108,86,56,123][view]:end?152:2*d;
  const top=phase===3;
  const angle=top?0:printing ? .36 : [.52,-.65,.78,-.42][view]+(turned?Math.PI+.34:0);
  const tilt=top?Math.PI/2:turned&&!printing?-.41:.46;
  const sin=Math.sin(angle),cos=Math.cos(angle);
  const centre=top?0:printing?44:0;
  const project=([x,y,z])=>[x*cos-z*sin,centre+(x*sin+z*cos)*Math.sin(tilt)-(y-(printing?0:height/2))*Math.cos(tilt)];
  let base=frame(w,d),tip=[0,height,0],foot=base;
  if(shape==='side'){
    // Rest one triangle on the paper, rotating about its base edge.
    const slant=Math.hypot(d,height);
    tip=[0,0,slant/2];
    base=base.map(([x,,z])=>[x,(d-z)*height/slant,(d-z)*d/slant-slant/2]);
    foot=[base[3],base[2],tip];
  }
  const centreY=project([0,0,0])[1];
  const outlinePath=tin?loop(0,centreY,w,w*Math.abs(Math.sin(tilt))):path(foot.map(project));
  const paper=printing?polygon(frame(87,75).map(project),'white'):'';
  const mark=phase>=2?printed(outlinePath,phase===2):'';
  if(top)return wrap(paper+mark,'The print seen from above');
  let art='';
  if(tin){
    const high=project([0,height,0])[1],ry=w*Math.abs(Math.sin(tilt));
    art=`<path d="M${-w} ${high}V${centreY}a${w} ${ry} 0 0 0 ${2*w} 0V${high}Z" fill="${mid}" stroke="#342851" stroke-width="2"/>
      <path d="M${turned?w/2:-w/2} ${high+ry}v${height*.69}" stroke="${light}" stroke-width="9"/>
      <ellipse cy="${turned?centreY:high}" rx="${w}" ry="${ry}" fill="${light}" stroke="#342851" stroke-width="2"/>`;
  }else{
    const lid=base.map(([x,,z])=>[x,height,z]);
    const faces=base.map((v,i)=>{
      const j=(i+1)%4;
      return pyramid?[v,base[j],tip]:[v,base[j],lid[j],lid[i]];
    });
    faces.push(base);
    if(!pyramid)faces.push(lid);
    const depth=points=>points.reduce((s,[x,y,z])=>s+(x*sin+z*cos)*Math.cos(tilt)+y*Math.sin(tilt),0)/points.length;
    art=faces.map((pts,i)=>{
      let face=polygon(pts.map(project),i>=4?light:i%2?dark:mid);
      if(object==='Ludo die'){
        const count=[5,3,2,4,6,1][i];
        const positions=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[-1,1],[1,-1],[1,1]]];
        const dots=count<=4?positions[count]:positions[4].concat(count===5?[[0,0]]:[[-1,0],[1,0]]);
        for(const [a,b] of dots){
          const [x,y]=project(pts[0].map((v,k)=>v+(.5+.24*a)*(pts[1][k]-v)+(.5+.24*b)*(pts[3][k]-v)));
          face+=`<circle cx="${x}" cy="${y}" r="4" fill="#352344"/>`;
        }
      }
      return {face,z:depth(pts)};
    }).sort((a,b)=>a.z-b.z).map(f=>f.face).join('');
  }
  const lift=phase===0?(end?-12:-33):0;
  const label=tin?'Two flat round ends and a curved side':pyramid?'A pointed model with triangular sides':long||end?'A long box with a square end':'A box with equal square faces';
  return wrap(paper+`<g opacity="${phase===2 ? .35 : 1}" transform="translate(0 ${lift})">${art}</g>`+mark,label);
}
