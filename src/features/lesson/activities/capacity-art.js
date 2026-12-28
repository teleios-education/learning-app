export const panel = html => '<div class="fm-panel m9-panel water-lab">'+html+'</div>';
export const row = html => '<div class="water-row">'+html+'</div>';

// Straight sides keep each step the same volume. A wide glass has twice the width.
export function jar(full,amount,{caption='',shape='',ml=false,groups=false}={}){
  const width=shape==='wide'?116:shape==='tall'?58:86;
  const step=shape==='wide'?16:shape==='tall'?32:ml?31:Math.min(32,160/full);
  const x=ml?8:(140-width)/2, bottom=178, top=bottom-full*step;
  const ticks=Array.from({length:full},(_,i)=>{
    const y=bottom-step*(i+1);
    const major=groups&&(i+1)%2===0;
    return `<path d="M${x} ${y}h${width}" stroke="${major?'#5636af':'#37517e'}" stroke-width="${major?3:1.6}" ${groups&&!major?'stroke-dasharray="4 4"':''}/>
      ${ml?'<text x="101" y="'+(y+6)+'" text-anchor="start" fill="#162858" font-size="17" font-weight="800">'+(i+1)*50+' ml</text>':''}`;
  }).join('');
  const alt=ml?amount*50+' millilitres':amount+' of '+full+' equal spaces filled';
  return `<div class="water-card"><svg viewBox="0 0 ${ml?170:140} 190" role="img" aria-label="${alt}">
    <rect x="${x}" y="${top}" width="${width}" height="${step*full}" fill="white"/>
    <rect x="${x}" y="${bottom-amount*step}" width="${width}" height="${amount*step}" fill="#64d5fa"/>
    ${ticks}
    <path d="M${x-6} ${top-6}h6V178h${width}V${top-6}h6" stroke="#313068" stroke-width="4" fill="none" stroke-linejoin="round"/>
    ${amount?'<path d="M'+x+' '+(bottom-amount*step)+'h'+width+'" stroke="#0579bc" stroke-width="3"/>':''}
  </svg>${caption?'<b>'+caption+'</b>':''}</div>`;
}
export const pair = (a,b) => row(jar(5,a,{shape:'tall',caption:a+(a===1?' scoop':' scoops')})+jar(5,b,{shape:'wide',caption:b+(b===1?' scoop':' scoops')}));
export const extras = (a,b) => [a,b].map(n=>'<div class="scoop-row">'+Array.from({length:b},(_,i)=>i<n?'<span class="'+(i>=a?'extra':'')+'">💧</span>':'<span></span>').join('')+'</div>').join('');
export function teachingArt(scene){
  switch(scene){
    case 'empty':return panel(jar(4,0,{caption:'Empty'}));
    case 'quarter':return panel(jar(4,1,{caption:'1 of 4 cups · ¼'}));
    case 'half':return panel(jar(4,2,{caption:'2 of 4 cups · ½'}));
    case 'full':return panel(jar(4,4,{caption:'4 of 4 cups · Full'}));
    case 'nearly':return panel(jar(4,3,{caption:'Nearly full'}));
    case 'splash':return panel(row(jar(4,0,{caption:'Empty'})+jar(4,0.3,{caption:'Nearly empty'})));
    case 'eight':return panel(row(jar(8,2,{groups:true,caption:'2 cups · ¼'})+jar(8,4,{groups:true,caption:'4 cups · ½'})));
    case 'now':case 'back':return panel(jar(5,2,{caption:'2 inside · 5 when full'}));
    case 'top':return panel(jar(5,5,{caption:'2 + 3 = 5 scoops'}));
    case 'order':return panel(row([3,4,5].map(n=>jar(n,n,{caption:n+' scoops'})).join('')));
    case 'difference':return panel(extras(3,5)+'<b>5 − 3 = 2 more scoops</b>');
    case 'same':return panel(pair(2,2));
    case 'more':return panel(pair(2,3));
    case 'marks':return panel(jar(5,3,{ml:true}));
  }
}
