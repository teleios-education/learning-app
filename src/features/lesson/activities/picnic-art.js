import {analogueClock} from './boards.js';
import {parcelScale} from './measure-scenes.js';
import {measuringVessel} from './measure-lab.js';
import {teachingPanel} from './survey-art.js';
import {strip,marks} from './model-art.js';

export const toys=['🐻','🐰','🐼','🦊'];
export const clock=(hour,half)=>analogueClock(hour+(half?0.5:0),half?6:12);
export function lengths(a,b,laid=a,gap=false,box=false){
  const blocks=(n,colour)=>'<div class="picnic-blocks '+colour+'">'+('<i></i>'.repeat(n))+'</div>';
  return '<div class="picnic-length">'+(box?'Tray':'Space')+blocks(b,'space')+(box?'Box':'Mat')+
    '<div class="picnic-base" style="width:'+a*12+'%"></div>'+blocks(laid,gap?'gap':'')+'</div>';
}
export function measure(kind,i,total,count){
  if(kind==='water')return '<strong>Jug '+(i+1)+'</strong>'+measuringVessel(total,count).replace('scoop spaces','cups');
  return parcelScale([i?'🎒':'👜','Bag '+(i+1),total],count)
    .replaceAll('blocks','cubes').replaceAll('parcel','bag');
}
export function cake(parts,square=false,bad=false,selected=-1,active=false){
  return '<div class="picnic-cake '+(square?'square ':'')+(bad?'unequal':'')+'">'+Array.from({length:parts},(_,i)=>{
    const label='Piece '+(i+1);
    const attrs=' class="slice '+(i===selected?'chosen':'')+'" aria-label="'+label+'"';
    return active?'<button'+attrs+' id="slice-'+i+'" data-slice="'+i+'">🍓</button>':'<span'+attrs+'>🍓</span>';
  }).join('')+'</div>';
}
export function picnicDemo(scene,shown=false){
  const shares=n=>toys.map(t=>strip(t+' '+marks('🥪',n))).join('');
  const views={
    fit:[lengths(4,5,shown?4:0,false,true),shown?'4 is less than 5. There is room for 1 more block.':'Will the box fit on the tray?','Measure the box'],
    gap:[lengths(4,5,4,!shown,true),shown?'4 blocks touch. We started at the edge.':'Can you spot the gap?','Close the gap'],
    mass:[measure('mass',shown?1:0,shown?4:2,shown?4:2),shown?'Bag 1 needs 2 cubes. Bag 2 needs 4. Bag 1 is lighter.':'Bag 1 balances with 2 cubes.','Weigh bag 2'],
    water:[measure('water',shown?1:0,shown?3:2,shown?3:2),shown?'Jug 2 holds 3 cups. That is 1 cup more than jug 1.':'Jug 1 holds 2 cups.','Fill jug 2'],
    clock:[clock(2,shown),shown?'Half past 2 comes later.':'2 o’clock comes first.','Move half an hour'],
    deal:[shares(shown?2:1),shown?'8 shared between 4 gives 2 each.':'4 left to share. Each toy has 1.','Give each toy 1 more'],
    half:[cake(2,false,!shown,0),shown?'Two equal pieces. The green piece is one half.':'One piece is too big.','Make equal halves'],
    quarter:[cake(shown?4:2,false,false,0),shown?'One green piece out of 4 equal pieces is a quarter.':'Here are 2 halves.','Cut both halves']
  };
  return teachingPanel(views[scene],shown);
}
