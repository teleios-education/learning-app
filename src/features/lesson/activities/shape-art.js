export const button = (action,text) => `<button type="button" class="quiet" data-action="${action}">${text}</button>`;
export const panel = content => '<div class="shape-lab">'+content+'</div>';
export const svg = content => '<svg viewBox="0 0 300 200" aria-hidden="true">'+content+'</svg>';
export const tools = content => '<div class="lab-tools">'+content+'</div>';
export const choices = labels => tools(labels.map((label,i)=>`<button class="quiet" id="answer-${i}" data-answer="${i}">${label}</button>`).join(''));
export const landscape = '<rect width="300" height="200" fill="#d2f3ff"/><path d="M0 151Q95 120 150 151T300 140V200H0" fill="#91d9a0"/><path d="M5 63Q18 48 32 51Q45 33 60 51Q73 51 84 63Z" fill="#fff"/>';
const hues = {sun:'#ffc437',roof:'#f76b61',door:'#7145bf',window:'#47cee1'};
export function house(scene,changed){
  const grow=scene==='grow', w=grow&&changed?46:32;
  const paths={
    sun:'M252 17a21 21 0 1 1 0 42a21 21 0 1 1 0 -42',
    roof:'M54 90L148 16L242 90'+(scene==='roof'&&!changed?'':'Z'),
    window:`M${111-w/2} ${130-w/2}h${w}v${w}h-${w}Z`,
    door:'M161 175V108H203V175Z',
  };
  return svg(landscape+'<rect x="70" y="90" width="155" height="85" rx="3" fill="#ffda86"/>'+
    Object.entries(paths).map(([k,d])=>{
      const highlight=k===scene||k==='window'&&scene==='door';
      return `<path d="${d}" fill="${k==='roof'&&scene==='roof'&&!changed?'#fff':hues[k]}" stroke="#46306e" stroke-width="2"/>
      ${highlight?`<path class="lab-trace" pathLength="1" d="${d}" style="animation-delay:${k==='door'?'1.4s':'0s'}" stroke="#5735cf" stroke-width="5" fill="none"/>`:''}`;
    }).join('')+'<circle cx="193" cy="142" r="3" fill="#fff"/>'+
    (scene==='roof'?'<path d="M54 90H242" stroke="#5031bd" stroke-width="3" stroke-dasharray="5 6"/><g fill="#402971"><circle cx="54" cy="90" r="5"/><circle cx="148" cy="16" r="5"/><circle cx="242" cy="90" r="5"/></g>':'')+
    (scene==='sun'?'<circle cx="252" cy="17" r="5" fill="#402971"/>':''));
}
export function vehicle(name,body,wheels) {
  const dashed='fill="#fff" stroke-dasharray="5 5" stroke="#6244ce" stroke-width="3"';
  const car=name==='train'?'<path d="M48 95V38H124V95M175 95V55H199V95" fill="#7152d8"/><rect x="59" y="47" width="52" height="36" fill="#fff"/>':
    name==='lorry'?'<path d="M207 145V86H251L274 118V145Z" fill="#f97366"/><path d="M218 97H246L258 116H218Z" fill="#fff"/>':'';
  return svg(landscape+'<path d="M0 168H300" stroke="#877a91" stroke-width="7"/>'+car+
    `<rect x="37" y="${name==='train'?95:62}" width="${name==='lorry'?170:222}" height="${name==='train'?50:83}" ${body?'fill="#ffba36" stroke="#be7022" stroke-width="2"':dashed}/>`+
    (name==='bus'?[49,100,151,202].map(x=>`<rect x="${x}" y="73" width="42" height="36" rx="5" fill="#eaffff"/>`).join(''):'')+
    [83,216].map(x=>`<circle cx="${x}" cy="145" r="21" ${wheels?'fill="#322c5c"':dashed}/>${wheels?`<circle cx="${x}" cy="145" r="10" fill="#d4d8ea"/>`:''}`).join(''));
}
export const huntParts = {
  house:[['triangle','roof',55,15,190,75],['square','window',88,102,46,46],['rectangle','door',161,108,42,67],['circle','sun',231,17,42,42]],
  boat:[['triangle','sail',88,13,98,94],['square','flag',191,14,46,46],['circle','sun',23,20,48,48],['rectangle','deck',59,111,182,32]],
  rocket:[['triangle','nose',100,8,100,57],['square','window',125,78,50,50],['circle','planet',224,56,51,51],['rectangle','wing',51,111,54,30]],
};
export function hunt(picture,found){
  const background={
    house:landscape+'<rect x="70" y="90" width="155" height="85" fill="#ffdb8d"/>',
    boat:landscape+'<path d="M0 144H300V200H0" fill="#61b5ef"/><path d="M39 142H261L224 172H76Z" fill="#704ed8"/><path d="M189 10V115" stroke="#624234" stroke-width="4"/>',
    rocket:'<rect width="300" height="200" fill="#252258"/><path d="M129 149Q128 179 150 194Q172 173 171 149" fill="#ffc437"/><rect x="104" y="65" width="92" height="88" fill="#fff"/><path d="M25 29h10m-5 -5v10M237 149h16m-8 -8v16" stroke="#fff" stroke-width="3"/>',
  }[picture];
  const parts=huntParts[picture];
  return '<div class="lab-scene">'+svg(background+parts.map(([shape,name,x,y,w,h],i)=>{
    const fill=['#ed5856','#219eae','#ffc437','#9770e3'][i];
    const attrs=`fill="${fill}" stroke="${found===i?'#136c38':'#462957'}" stroke-width="${found===i?6:2}"`;
    if(shape==='triangle')return `<path d="M${x} ${y+h}l${w/2} -${h}l${w/2} ${h}Z" ${attrs}/>`;
    if(shape==='circle')return `<circle cx="${x+w/2}" cy="${y+h/2}" r="${w/2}" ${attrs}/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
  }).join(''))+(found===null?parts.map(([,name,x,y,w,h],i)=>`<button aria-label="${name}" id="answer-${i}" data-answer="${i}" style="left:${x/3}%;top:${y/2}%;width:${w/3}%;height:${h/2}%"></button>`).join(''):'')+'</div>';
}
