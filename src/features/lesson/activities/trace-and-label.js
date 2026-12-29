import {picture} from './coin-pictures.js';
import {panel,actions,button} from './coin-board.js';

// The 5 starts with the downstroke. Lift the pencil before the top bar.
const strokes=[
  'M28 39 L27 49 C43 43 43 65 26 60',
  'M28 39 H38',
  'M50 39 C40 39 40 61 50 61 C60 61 60 39 50 39',
  'M64 39 V61',
  'M75 46 L64 54 L75 61',
];
const captions=['Put the coin on the paper.','Draw around the edge of the coin.','Lift the coin. See the circle?','Write 50k inside the circle.'];
const times=[0,1800,5300,7300,11600];
const duration=times[4];
const clamp=n=>Math.max(0,Math.min(1,n));

export function traceFrame(time){
  const sheet=time>=duration?1:0;
  const local=time-sheet*duration;
  const step=times.findIndex(t=>t>local)-1;
  if(step<0)return {sheet,step:4,progress:1,caption:'Both circles say 50k. The coin is still worth 50 kobo!'};
  return {sheet,step,progress:clamp((local-times[step])/(times[step+1]-times[step])),caption:captions[step]};
}

function paper(colour){
  return `<div class="coin-paper coin-paper-${colour.toLowerCase()}"><b>${colour} paper</b>
    <div class="coin-trace-sheet">
      ${picture('50k')}
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" stroke="#146345" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M50 15 A35 35 0 1 1 49.999 15 Z"/>
          ${strokes.map(d=>'<path d="'+d+'"/>').join('')}
        </g>
        <g class="trace-pencil" visibility="hidden">
          <g transform="rotate(32) scale(.8)" stroke="#513627" stroke-width="1" stroke-linejoin="round">
            <path fill="#f3d09d" d="M0 0 L-4 -9 H4 Z"/>
            <path fill="#372f43" d="M0 0 L-1.3 -3 H1.3 Z"/>
            <rect x="-4" y="-35" width="8" height="26" fill="#ffbf32"/>
            <path d="M-1 -33 V-11" stroke="#fff1aa" stroke-width="2"/>
            <rect x="-4" y="-41" width="8" height="6" rx="2" fill="#ff8f86"/>
            <rect x="-4" y="-36" width="8" height="4" fill="#d0dce8"/>
          </g>
        </g>
      </svg>
    </div></div>`;
}
export function traceArt(){
  return panel(`<div class="trace-lesson">
    <div class="trace-caption" role="status"></div>
    <div class="ng-pair">${paper('Brown')}${paper('White')}</div>
    ${actions(button('trace-play','Pause')+button('watch-trace','Watch again'))}
  </div>`);
}

function prepare(sheet){
  const paths=[...sheet.querySelectorAll('svg > g:first-child path')].map(path=>{
    const length=path.getTotalLength();
    path.style.strokeDasharray=String(length);
    return {path,length};
  });
  const coin=sheet.querySelector('.ng-photo'),pencil=sheet.querySelector('.trace-pencil');
  let last;
  return (step,progress)=>{
    if(last===step&&progress===1)return;
    last=progress===1?step:null;
    const height=step===0?1-clamp(progress*2):step===2?clamp(progress*2):step===1?0:1;
    coin.style.opacity=String(1-height);
    coin.style.transform='translateY('+(-height*32)+'%) scale('+(1+height*.18)+')';
    let point;
    paths.forEach(({path,length},i)=>{
      const part=i===0?1:3;
      const fraction=step<part?0:step>part?1:i===0?clamp(progress*1.1):clamp(progress*6-i+1);
      path.style.strokeDashoffset=String(length*(1-fraction));
      if(step===part&&fraction>0&&fraction<1)point=path.getPointAtLength(length*fraction);
    });
    pencil.setAttribute('visibility',point?'visible':'hidden');
    if(point)pencil.setAttribute('transform','translate('+point.x+' '+point.y+')');
  };
}

export function startTrace(root){
  const papers=[...root.querySelectorAll('.coin-trace-sheet')].map(prepare);
  const caption=root.querySelector('.trace-caption');
  const play=root.querySelector('[data-action=trace-play]');
  const replay=root.querySelector('[data-action=watch-trace]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time=0,previous,frame,manual=0;
  function paint(){
    const {sheet,step,progress,caption:text}=traceFrame(time);
    const label=step===4?text:(sheet?'White':'Brown')+' paper · '+(step+1)+' of 4';
    if(caption.dataset.label!==label){
      caption.dataset.label=label;
      caption.innerHTML=step===4?text:'<b>'+label+'</b><span>'+text+'</span>';
    }
    papers.forEach((draw,i)=>draw(i===sheet?step:i<sheet?4:-1,i===sheet&&!reduced?progress:1));
    play.hidden=step===4;
  }
  function tick(now){
    if(!root.isConnected)return;
    time+=previous===undefined?0:Math.min(now-previous,100);
    previous=now;
    paint();
    frame=time<2*duration?requestAnimationFrame(tick):null;
  }
  function run(){
    previous=undefined;
    play.textContent='Pause';
    frame=requestAnimationFrame(tick);
  }
  function restart(){
    cancelAnimationFrame(frame);
    manual=time=0;
    paint();
    if(reduced)play.textContent='Show next step';
    else run();
  }
  play.onclick=()=>{
    if(reduced){
      manual++;
      time=Math.floor(manual/4)*duration+times[manual%4];
      paint();
    }else if(frame){
      cancelAnimationFrame(frame);
      frame=null;
      play.textContent='Play';
    }else run();
  };
  replay.onclick=restart;
  restart();
}
