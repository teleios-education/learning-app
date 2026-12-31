const panel = content => '<div class="fm-panel m9-panel pan-game">'+content+'</div>';
const button = (key,text,attrs='') => `<button class="quiet" id="pan-${key}" data-pan="${key}" ${attrs}>${text}</button>`;
const labels = ['Left','Right','Same weight'];
const choices = () => '<div class="fm-actions">'+labels.map((v,i)=>`<button class="quiet" id="answer-${i}" data-answer="${i}">${v}</button>`).join('')+'</div>';
const box=['📦','Empty box'], tin=['🥫','Tin'];
const tiles = (items,placed=[])=>'<div class="fm-actions">'+items.map(([icon,name],i)=>
  button(i,icon+' '+name,placed.includes(i)?'disabled':'data-drag-icon="'+icon+'"')).join('')+'</div>';

export function balance(items,heavy,covered=false){
  const shift = heavy===null?0:heavy===0?22:-22;
  const alt = shift===0?'Both pans are level':shift>0?'The left pan is lower':'The right pan is lower';
  return `<svg viewBox="0 0 300 196" role="img" aria-label="${alt}">
    <path d="M150 123L125 184H175Z" fill="#ecac37"/>
    <path d="M75 ${123+shift}L225 ${123-shift}" stroke="#7150bb" stroke-width="9"/>
    <circle cx="150" cy="123" r="8" fill="#fff" stroke="#432960" stroke-width="3"/>
    ${items.map((item,i)=>{
      const x=75+150*i, y=123+(i?-shift:shift);
      return `<g data-basket="pan-${i}">
        <rect x="${x-70}" y="0" width="140" height="180" rx="14" fill="transparent"/>
        <text x="${x}" y="24">${item ? (covered&&i===1?'?':item[1]):'Empty'}</text>
        <text x="${x}" y="${y-14}" style="font-size:${item?.[1]==='Empty box'?55:40}px">${item?.[0]??''}</text>
        <path d="M${x-57} ${y-7}q4 12 16 12h82q12 0 16 -12Z" fill="#313663"/>
        <text x="${x}" y="181">${labels[i]}</text>
      </g>`;
    }).join('')}</svg>`;
}

function teachingArt(scene){
  switch(scene){
    case 'lift':return panel('<div class="pan-lift"><span>📦</span><span>🥫</span></div><b>Empty box or tin?</b>');
    case 'empty':return panel(balance([null,null],null)+'<b>Both pans are level</b>');
    case 'down':return panel(balance([box,tin],1)+'<b>The tin is heavier</b>');
    case 'swap':return panel(balance([tin,box],0)+'<b>The box is lighter</b>');
    case 'level':return panel(balance([['⚽','Ball'],['🚗','Car']],null)+'<b>Same weight</b>');
  }
}

export function createPans({state,task,report,error,finishRound}){
  let phase, placed, guess;
  function reset(){
    phase=task().explore?'guess':'read';
    placed=task().explore?[null,null]:[0,1];
    guess=null;
  }
  function prompt(){
    if(phase==='guess')return 'Which side do you think will go down? Choose Left, Right or Same weight.';
    if(phase==='load')return 'Tap “Weigh” or drag one object to each pan.';
    if(phase==='swap')return 'What happens if the objects change places? Tap “Swap sides”.';
    if(task().kind==='lighter')return 'Which side has the lighter object?';
    return 'Which side is heavier? If the pans are level, choose “Same weight”.';
  }
  const lower=()=>task().heavy===null?null:placed.indexOf(task().heavy);
  function board(){
    const items=task().items;
    if(phase==='guess')return panel('<div class="pan-guess">'+items.map(([icon,name],i)=>'<span>'+labels[i]+'<b>'+icon+'</b>'+name+'</span>').join('')+'</div>'+choices());
    const loaded=placed.every(i=>i!==null);
    const scale=balance(placed.map(i=>items[i]),loaded?lower():null,phase==='read'&&task().explore&&task().kind==='equal'&&!state.roundDone);
    if(state.roundDone)return panel(scale);
    if(!loaded)return panel(tiles(items,placed)+scale+button('weigh','Weigh'));
    return panel(scale+(phase==='swap'?button('swap','Swap sides'):choices()));
  }
  function weigh(){
    if(placed[0]===null)placed[0]=placed[1]===0?1:0;
    if(placed[1]===null)placed[1]=1-placed[0];
    phase='read';
    report('Look at the two pans.','instruction');
  }
  function move(key,target){
    if(state.roundDone)return;
    if(phase==='swap'&&key==='swap'){
      placed.reverse();phase='read';
      return report('Look again. Where is the heavier object now?','instruction');
    }
    if(phase!=='load')return;
    if(key==='weigh')return weigh();
    if(key!=='0'&&key!=='1')return;
    const i=Number(key);
    if(placed.includes(i))return;
    const slot=target===undefined?placed.indexOf(null):target;
    if(placed[slot]!==null)return report('Use the empty pan.','instruction');
    placed[slot]=i;
    if(!placed.includes(null))return weigh();
    report('Put the other object on the empty pan.','instruction');
  }
  function answer(i){
    if(phase==='guess'){
      guess=i;phase='load';
      return report('Let’s check your guess.','instruction');
    }
    if(phase!=='read')return;
    const side=lower();
    const correct=side===null?2:task().kind==='lighter'?1-side:side;
    if(i!==correct)return error(side===null?'The pans are at the same height. Look for “Same weight”.':
      task().kind==='lighter'?'The lighter object goes up. Which pan is higher?':'The heavier object goes down. Which pan is lower?','answer-'+i);
    if(task().explore&&side!==null&&guess!==null){
      const matched=guess===task().heavy;
      guess=null;phase='swap';
      return report((matched?'Your guess matched! ':'')+'The '+task().items[task().heavy][1].toLowerCase()+' went down.','instruction');
    }
    if(side===null)return finishRound('Both pans are level. The two objects weigh the same.');
    return finishRound('The '+task().items[placed[correct]][1].toLowerCase()+' is '+task().kind+'.');
  }
  return {reset,prompt,board,answer,teachingArt,
    handle:({dataset})=>move(dataset.pan),
    drop:(source,target)=>{if(/^pan-[01]$/.test(target))move(source.pan,Number(target.at(-1)));},
    hint:()=>report(phase==='read'?'The heavier side goes down. The lighter side goes up. Level pans mean the same weight.':prompt(),'hint')};
}
