const apples = {top:3, bottom:4, large:'top', fruit:['🍎','🍏'], names:['Red apples','Green apples']};

function fruitRows(t, aligned) {
  const total = Math.max(t.top,t.bottom);
  return `<div class="fruit-rows ${aligned?'aligned':''}" style="--total:${total}">
    ${['top','bottom'].map((side,row)=>`<div class="fruit-line ${t.large===side?'large-fruit':'small-fruit'}" role="img" aria-label="${t[side]} ${t.names[row].toLowerCase()}">
      ${Array.from({length:t[side]},(_,i)=>{
        const start = t.large===side ? 10+i*80/(t[side]-1) : 50+13*(i-(t[side]-1)/2);
        return `<span class="${i>=Math.min(t.top,t.bottom)?'fruit-extra':''}" style="--start:${start}%;--finish:${100*(i+.5)/total}%">${t.fruit[row]}</span>`;
      }).join('')}
    </div>`).join('')}
  </div>`;
}

export function createCompareRows({task, state, report, error, finishRound}) {
  let aligned;
  function board() {
    const t = task();
    return `<section class="tea-party fruit-game">${fruitRows(t,aligned)}
      ${state.roundDone?'':`<div class="mini-actions">${[...t.names,'Same number'].map((name,i)=>
        `<button class="quiet" id="compare-${i}" data-compare="${i}">${t.fruit[i]??''} ${name}</button>`).join('')}</div>`}</section>`;
  }
  function handle({dataset:{compare}}) {
    if (compare===undefined || state.roundDone) return;
    const t = task();
    aligned = true;
    const most = t.top>t.bottom?0:1;
    if (Number(compare)!==most) return error('Look at the pairs. Which row has one fruit left over?', 'instruction');
    finishRound(`There are ${t.top} ${t.names[0].toLowerCase()} and ${t.bottom} ${t.names[1].toLowerCase()}. There are more ${t.names[most].toLowerCase()}!`);
  }
  return {board, handle, reset(){aligned=false;},
    prompt:()=> 'Which row has more fruit?',
    hint(){ aligned=true; report('Match one fruit in the top row with one below it.', 'instruction'); }};
}

const captions = {
  'pair-more': ['Here are 3 dolls.', 'We have 2 cups.', 'One cup for this doll.', 'One cup for this doll too.', 'One doll has no cup.', '3 dolls and 2 cups. There are more dolls and fewer cups.'],
  'pair-same': ['2 cups for 3 dolls.', 'Add one cup.', '3 dolls and 3 cups. Both groups have 3. They are equal!'],
  'pair-extra': ['The extra cup has no doll.', 'There are more cups and fewer dolls.', 'Take one cup away.', '3 dolls and 3 cups. Equal again!'],
  'pair-apples': ['Count the apples in each row.', 'Make pairs.', '3 red apples and 4 green apples. There are more green apples!'],
};

export function pairModel(scene, picture) {
  const fruit = scene === 'pair-apples';
  return `<section class="tea-party pair-model" data-model="${scene}">
    ${fruit ? fruitRows(apples,true) : picture}
    <strong>${captions[scene].at(-1)}</strong>
  </section>`;
}

export function playPairModel(activity) {
  const model = activity.querySelector('.pair-model');
  if (!model || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scene = model.dataset.model;
  const lines = captions[scene];
  const label = model.querySelector('strong');
  const interval = 1850;
  let index = 0;
  function say() {
    if (!model.isConnected) return;
    label.textContent = lines[index++];
    if (index<lines.length) setTimeout(say,interval);
  }
  say();
  if (scene==='pair-apples') return;
  const cells = [...model.querySelectorAll('.tea-place')];
  const fade = (el,delay)=>el.animate([{opacity:0},{opacity:1}],{delay,duration:350,fill:'backwards'});
  cells.forEach((cell,i)=>{
    const cup = cell.lastElementChild;
    const options = {duration:900,easing:'ease-in-out',fill:'backwards'};
    const empty = {background:'#fffaf0',borderColor:'#efcc86'};
    if (scene==='pair-extra') {
      if (i===3) cell.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(45px)',opacity:0}],
        {...options,delay:2*interval,fill:'forwards'});
      return;
    }
    const start = scene==='pair-more' ? (2+i)*interval : interval;
    if (scene==='pair-same' && i<2) return;
    cell.animate([empty,{}],{delay:start,duration:700,fill:'backwards'});
    if (!cup.textContent) {
      cell.firstElementChild.animate([{background:'transparent',outlineColor:'transparent'},{}],
        {delay:start,duration:350,fill:'backwards'});
      return;
    }
    if (scene==='pair-more') fade(cup,interval);
    cup.animate([{transform:'translateY(72px)'},{transform:'translateY(0)'}],{...options,delay:start});
  });
}
