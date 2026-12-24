import { numberWord } from './number-notation.js';
import { lineCards } from './number-line.js';

const ten = '<span class="stick-pack">' + '<i></i>'.repeat(10) + '</span>';
export function sticks(total, untied=false) {
  const groups = Math.floor(total/10) - Number(untied);
  const loose = total - groups*10;
  return `<div class="street-sticks" role="img" aria-label="${groups} bundle${groups===1?'':'s'} and ${loose} loose stick${loose===1?'':'s'}">
    ${ten.repeat(groups)}${loose ? '<span class="stick-singles">'+'<i></i>'.repeat(loose)+'</span>' : ''}
    ${total===0?'Add sticks here':''}</div>`;
}

export function strip(from,to,active) {
  return `<div class="street-strip">${Array.from({length:Math.abs(to-from)+1},(_,i)=>{
    const n=from+i*Math.sign(to-from);
    return `<b class="${active===n?'here':''}">${n}</b>`;
  }).join('')}</div>`;
}

const house = n => `<span class="street-house">🏠<b>${n}</b></span>`;
const groups = n => `<div class="street-example">${sticks(n)}<strong>${n}</strong></div>`;
const button = (action,text,off=false,icon='') =>
  `<button id="${action}" data-action="${action}" class="${action==='check-house'?'primary':'quiet'}"
    ${off?'disabled':''} ${icon?'data-drag-icon="'+icon+'"':''}>${text}</button>`;

export function createStickStreet({state,task,activity,report,error,finishRound}) {
  let total, phase, placed, entry;
  const guided = () => state.stage==='guided';
  function reset() {
    total=task().start??0;
    phase=task().mode;
    placed=[];
    entry='';
  }
  function address(n) {
    return groups(n)+'<strong>'+numberWord(n)+'</strong>';
  }
  function teachingArt(scene) {
    const examples = {
      start:()=>groups(20)+'<strong>+ 1</strong>'+groups(21),
      nine:()=>groups(29)+strip(21,29,29),
      ten:()=>sticks(30,true)+'<strong>29 + 1 = 30</strong>',
      trade:()=>sticks(30,true)+'<strong>↓ Tie 10 sticks ↓</strong>'+groups(30),
      forty:()=>strip(31,40,40)+groups(40)+'<strong>10 + 10 + 10 + 10 = 40</strong>',
      read:()=>`<div id="show-house" aria-live="polite">${address(34)}</div>
        <div class="explore-houses">${Array.from({length:20},(_,i)=>
          `<button data-house="${21+i}" aria-pressed="${21+i===34}">${21+i}</button>`).join('')}</div>`,
      compare:()=>groups(32)+groups(23)+'<strong>32 is bigger than 23.</strong>',
      street:()=>[22,31,35].map(groups).join(''),
      back:()=>strip(27,31,29)+groups(29),
    };
    return '<section class="stick-street">'+examples[scene]()+'</section>';
  }
  function prompt() {
    switch (phase) {
      case 'trade':return 'We have 28 sticks. Add 1 stick to make 29.';
      case 'add':return 'Now make 30. Add one more stick.';
      case 'tie':return 'Tie the 10 loose sticks into a bundle.';
      case 'untie':return 'Untie one bundle. Watch what happens to the number of sticks.';
      case 'same':return 'How many sticks are there now? Choose a number.';
      case 'build':return 'Make '+task().count+' sticks for this house. Use bundles of 10 and loose sticks. Then tap Check.';
      case 'read':return 'Read the word. Choose the number that matches.';
      case 'compare':return 'Which number is bigger? Choose a number.';
      case 'order':return 'Arrange the house numbers from smallest to biggest. Tap a number or drag it to the yellow house.';
      case 'before':return 'Write the number just before '+task().n+'. Then tap Check.';
    }
  }
  function board() {
    const t=task(), done=state.roundDone;
    let html='';
    if (phase==='order') {
      html='<div class="street-houses">'+t.options.map((_,i)=>i===placed.length
        ? '<span class="street-house waiting" data-basket="house">🏠<b>?</b></span>'
        :house(placed[i]??'·')).join('')+'</div>';
      if (!done) html+=lineCards(t.options.filter(n=>!placed.includes(n)));
    } else if (phase==='read') {
      html='<strong class="house-word">'+numberWord(t.count)+'</strong>'+
        (guided()||done?sticks(t.count):'')+(done?house(t.count):lineCards(t.options));
    } else if (phase==='compare') {
      html=t.options.map(n=>`<button class="street-pick" id="answer-${n}" data-answer="${n}" ${done?'disabled':''}>
        ${house(n)}${guided()||done?sticks(n):''}</button>`).join('');
    } else if (phase==='before') {
      html='<div class="street-houses">'+house(done?t.n-1:'?')+house(t.n)+'</div>';
      if (!done) html+=(guided()?strip(t.n-3,t.n+1,t.n):'')+
        '<input id="street-entry" aria-label="House number" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="?">'+button('check-house','Check');
    } else {
      const building=phase==='build';
      const open=['tie','same'].includes(phase);
      if (building) html+=house(t.count);
      html+='<div class="stick-yard" data-basket="yard">'+sticks(total,open)+'</div>';
      if (done || (guided() && phase!=='same')) html+='<strong>'+total+' sticks</strong>';
      if (!done) {
        if (phase==='same') html+=lineCards([20,30,40]);
        else if (phase==='tie') html+=button('tie','Tie 10 sticks');
        else if (phase==='untie') html+=button('untie','Untie one bundle');
        else {
          html+='<div class="mini-actions">'+(building?button('bundle','+ 1 bundle',total>=40,'10'):'')+
            button('stick','+ 1 stick',total>=49,'┃')+'</div>';
          if (building) html+='<div class="mini-actions">'+button('less-ten','− 1 bundle',total<10)+
            button('less-one','− 1 stick',total%10===0)+'</div>'+button('check-house','Check');
        }
      }
    }
    return '<section class="stick-street">'+html+'</section>';
  }
  function answer(n) {
    if (state.roundDone) return;
    if (phase==='same') return n===30 ? finishRound('Yes! Tying or untying sticks keeps the total the same.') :
      error('Count the two bundles. Now count the ten loose sticks too.','answer-'+n);
    if (phase==='read') return n===task().count ? finishRound(numberWord(n)+' is '+n+'!') :
      error('Read the first part. Twenty starts with 2. Thirty starts with 3. Check the last digit too.','answer-'+n);
    if (!task().options?.includes(n)) return;
    const sorted=[...task().options].sort((a,b)=>a-b);
    if (phase==='compare') return n===sorted[1] ? finishRound(n+' is bigger. It has more bundles!') :
      error('Look at the first digit. Which house has more bundles of ten?','answer-'+n);
    if (phase!=='order') return;
    if (n!==sorted[placed.length]) return error('Look at the numbers below. Choose the smallest one.','answer-'+n);
    placed.push(n);
    if (placed.length===sorted.length) return finishRound('The houses are in order!');
    report('','instruction');
  }
  function check() {
    if (phase==='before') {
      if (entry.trim()===String(task().n-1)) return finishRound(entry+' comes just before '+task().n+'!');
      return error('Start at '+task().n+'. Count back one step.','street-entry');
    }
    if (total===task().count) return finishRound('You built '+total+' with '+Math.floor(total/10)+' bundles and '+total%10+' loose sticks!');
    const tens=Math.floor(total/10)-Math.floor(task().count/10);
    const change=tens || total-task().count;
    error((change>0?'Take away ':'Add ')+(tens?'a bundle.':'a loose stick.')+' Count again.','check-house');
  }
  function handle({dataset:{action,house}}) {
    if (house && state.stage==='intro') {
      activity.querySelector('#show-house').innerHTML=address(Number(house));
      for (const b of activity.querySelectorAll('[data-house]')) b.setAttribute('aria-pressed',String(b.dataset.house===house));
      return;
    }
    if (state.roundDone) return;
    if (phase==='build') {
      if (action==='check-house') return check();
      const delta={bundle:10,stick:1,'less-ten':-10,'less-one':-1}[action];
      if (!delta || total+delta<0 || total+delta>49 || (delta===-1 && total%10===0)) return;
      total+=delta;
      return report(delta===1 && total%10===0?'Ten loose sticks made a new bundle!':'',action);
    }
    if (phase==='before' && action==='check-house') return check();
    if (action==='stick' && ['trade','add'].includes(phase)) {
      total++;
      phase=total===29?'add':'tie';
    } else if (phase==='tie' && action==='tie') phase='untie';
    else if (phase==='untie' && action==='untie') phase='same';
    else return;
    report('','instruction');
  }
  function drop(source,target) {
    if (target==='house' && phase==='order') return answer(Number(source.answer));
    if (target==='yard' && ['bundle','stick'].includes(source.action)) handle({dataset:source});
  }
  function afterRender() {
    const field=activity.querySelector('#street-entry');
    if (!field) return;
    field.value=entry;
    field.addEventListener('input',()=>{entry=field.value;});
    field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check();}});
  }
  function hint() {
    const tips={read:'Twenty means two bundles. Thirty means three bundles.',before:'Count back one step.',order:'Compare the bundles first. If they match, count the loose sticks.',
      compare:'The first digit tells you how many bundles there are.',build:'The first digit tells you how many bundles to use. The next tells you how many loose sticks.',
      same:'Untying a bundle does not take any sticks away.'};
    report(tips[phase]??prompt(),'hint');
  }
  return {reset,teachingArt,prompt,board,answer,handle,drop,afterRender,hint};
}
