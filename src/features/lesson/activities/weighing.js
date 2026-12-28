import { exampleParcels } from '../../../curriculum/grade-1-maths/weighing.js';
import { twoWeights, weightRow } from './measure-scenes.js';

const panel = content => '<div class="fm-panel m9-panel weight-game">'+content+'</div>';
const actions = content => '<div class="fm-actions">'+content+'</div>';
const pick = (i,label,attrs='') => `<button class="quiet" id="answer-${i}" data-answer="${i}" ${attrs}>${label}</button>`;
const parcelName = ([icon,name]) => `<span aria-hidden="true">${icon}</span> ${name}`;
const label = item => '<b>'+item[2]+' blocks</b>';
export const orderByWeight = items => items.map((_,i)=>i).sort((a,b)=>items[a][2]-items[b][2]);

function ticket(item,show=true){
  return '<div class="weight-ticket">'+parcelName(item)+(show?label(item):'')+'</div>';
}
const records = (items,show=true) => '<div class="weight-row">'+items.map(item=>ticket(item,show)).join('')+'</div>';

function readings(items,saved){
  return '<div class="weight-scales">'+items.map((item,i)=>{
    const count=item[2];
    const blocks=Array.from({length:count},(_,j)=>{
      const row=Math.floor(j/4);
      const width=Math.min(4,count-row*4);
      return `<rect x="${154-width*10+(j%4)*20}" y="${36-row*20}" width="18" height="18" rx="3" fill="#54c3e9" stroke="#1b5690" stroke-width="1.5"/>`;
    }).join('');
    return `<div class="weight-reading ${i===saved?'weigh-now':''}" data-basket="label-${i}">
      <svg viewBox="0 0 210 81" role="img" aria-label="${item[1]} balances with ${count} blue blocks">
        <path d="M105 51L93 78H117Z" fill="#e7a12d"/>
        <path d="M11 59H199" stroke="#40346e" stroke-width="6" stroke-linecap="round"/>
        <circle cx="105" cy="59" r="6" fill="#fff" stroke="#40346e" stroke-width="3"/>
        <text x="54" y="51" text-anchor="middle" font-size="${item[1]==='Big box'?44:32}">${item[0]}</text>${blocks}
      </svg><div>${item[1]}${i<saved?label(item):'<b>?</b>'}</div></div>`;
  }).join('')+'</div>';
}

function bag(items,packed){
  return '<div class="weight-bag" data-basket="bag"><strong>🎒 Ada’s bag</strong><div class="weight-row">'+
    items.map((_,i)=>packed[i]===undefined?'<div class="weight-place">'+(i+1)+'</div>':ticket(items[packed[i]])).join('')+'</div></div>';
}
function teachingArt(scene){
  const items=exampleParcels;
  const sorted=orderByWeight(items);
  if(scene==='guess')return panel(records(items,false));
  if(scene==='read')return panel(readings(items,3));
  if(scene==='why')return panel(records(items)+'<strong>📕 The book needs the most blocks.</strong>');
  return panel((scene==='first'?records(items):'')+bag(items,scene==='first'?sorted.slice(0,1):sorted));
}

export function createWeighing({task,state,report,error,finishRound}){
  let phase,guess,saved,packed;
  function reset(){
    phase=task().kind==='read'?'predict':task().kind;
    saved=0;
    packed=[];
    guess=null;
  }
  function prompt(){
    switch(phase){
      case 'match':return 'Which row has blocks that all weigh the same? Tap that row.';
      case 'units':return 'Why do we need more yellow blocks to balance the same object?';
      case 'predict':return 'Which parcel do you think is heaviest? Tap one to guess.';
      case 'read':return 'Count the blocks for the '+task().objects[saved][1].toLowerCase()+'. Tap the number or drag it to the label.';
      case 'pack':return 'Pack the parcels from lightest to heaviest. Tap a parcel or drag it into the bag.';
      case 'lightest':return 'Which parcel is lightest? Tap its name.';
      case 'heaviest':return 'Which parcel is heaviest? Tap its name.';
      case 'why':return 'Why is the '+task().objects[orderByWeight(task().objects).at(-1)][1].toLowerCase()+' heaviest?';
    }
  }
  function board(){
    const {objects,sets,count,item,reason}=task();
    const done=state.roundDone;
    if(phase==='match')return panel(done?weightRow(count,sets.find(s=>s!=='mixed')):
      sets.map((set,i)=>pick(i,weightRow(count,set))).join(''));
    if(phase==='units'){
      const reasons=['Each yellow block is lighter','The '+item[1].toLowerCase()+' got heavier'];
      if(reason)reasons.reverse();
      return panel(twoWeights(item,count)+(done?'':actions(reasons.map((v,i)=>pick(i,v)).join(''))));
    }
    const names=actions(objects.map((obj,i)=>pick(i,parcelName(obj))).join(''));
    if(phase==='predict')return panel(names);
    if(phase==='read'){
      const n=objects[saved]?.[2];
      const choices=[n-1,n,n+1];
      const offset=(saved+(state.stage==='guided'?0:1)+(state.alternate?1:0))%3;
      return panel(readings(objects,saved)+(done?'':actions(choices.map((_,i)=>{
        const value=choices[(i+offset)%3];
        return pick(value,value,'data-drag-icon="'+value+'"');
      }).join(''))));
    }
    if(phase==='pack')return panel(bag(objects,packed)+(done?'':actions(objects.map((obj,i)=>packed.includes(i)?'':
      pick(i,parcelName(obj)+label(obj),'data-drag-icon="'+obj[0]+'"')).join(''))));
    if(phase==='why'){
      const reasons=['It needs the most blocks','It needs the fewest blocks'];
      if(reason)reasons.reverse();
      return panel(records(objects)+(done?'':actions(reasons.map((v,i)=>pick(i,v)).join(''))));
    }
    return panel(records(objects)+(done?'':names));
  }
  function answer(i){
    if(state.roundDone)return;
    const {objects,sets,reason}=task();
    const miss=text=>error(text,'answer-'+i);
    if(phase==='match')return sets[i]==='mixed'?miss('Yellow blocks weigh less. Choose a row with just one kind of block.'):finishRound('All the blocks in this row weigh the same.');
    if(phase==='units')return i===reason?finishRound('Each yellow block weighs less, so you need more of them.'):miss('The object stayed the same. Think about the weight of one yellow block.');
    const order=orderByWeight(objects);
    const heaviest=order.at(-1);
    if(phase==='predict'){
      guess=i;
      phase='read';
      return report('Let’s check your guess.','instruction');
    }
    if(phase==='read'){
      if(i!==objects[saved][2])return miss('Count only the blue blocks beside the '+objects[saved][1].toLowerCase()+'. Count both rows if you see two.');
      saved++;
      if(saved<objects.length)return report('Label saved!','instruction');
      return finishRound((guess===heaviest?'Your guess matched! ':'You checked your guess. ')+objects[heaviest][1]+' needed the most blocks.');
    }
    if(phase==='pack'){
      if(i!==order[packed.length])return miss('Look at the parcels outside the bag. Which needs the fewest blocks?');
      packed.push(i);
      if(packed.length<objects.length)return report('','instruction');
      return finishRound('Lightest first! '+order.map(j=>objects[j][2]).join(' &lt; '));
    }
    if(phase==='why')return i===reason?finishRound('The heaviest parcel needs the most matching blocks.'):miss('More blocks weigh more. Compare the three numbers.');
    const light=phase==='lightest';
    if(i!==(light?order[0]:heaviest))return miss(light?'Look for the fewest blocks.':'Look for the most blocks.');
    return finishRound(objects[i][1]+' needed '+objects[i][2]+' blocks. That is the '+(light?'fewest':'most')+'!');
  }
  function drop(source,target){
    if(source.answer===undefined)return;
    if((phase==='read'&&target==='label-'+saved)||(phase==='pack'&&target==='bag'))answer(Number(source.answer));
  }
  function hint(){
    const clues={match:'Choose all blue or all yellow blocks.',units:'Two yellow blocks weigh as much as one blue block.',
      predict:'A big box can be light. Make a guess, then weigh it.',read:'Start with the bottom row. Count each blue block once.',
      pack:'Start with the smallest number of blocks.',lightest:'Which label has the smallest number?',
      heaviest:'Which label has the biggest number?',why:'Imagine adding blocks until they balance the heaviest parcel.'};
    report(clues[phase],'hint');
  }
  return {reset,prompt,board,answer,drop,hint,teachingArt};
}
