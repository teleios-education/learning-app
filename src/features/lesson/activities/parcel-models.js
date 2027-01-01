export function delivery(count,done) {
  return `<div class="parcel-delivery">
    <svg viewBox="0 0 124 90" aria-hidden="true">
      <path d="M3 77Q35 65 65 74T121 76" fill="none" stroke="#76bf87" stroke-width="9" stroke-linecap="round"/>
      <rect x="22" y="33" width="72" height="44" rx="4" fill="#ffe5aa" stroke="#a8642c" stroke-width="3"/>
      <path d="M75 26V9H86V34" fill="#bc5842" stroke="#873d36" stroke-width="3"/>
      <path d="M13 38L58 5L103 38Z" fill="#fa805d" stroke="#9e412d" stroke-width="4" stroke-linejoin="round"/>
      <path d="M50 77V56a9 9 0 0 1 18 0v21" fill="#6848bb"/>
      <circle cx="63" cy="65" r="2" fill="#ffdd70"/>
      <path d="M29 48h14v16H29zM75 48h13v16H75z" stroke="#48879f" fill="#b9f1fb" stroke-width="2"/>
      <path d="M106 78V55" stroke="#80481c" stroke-width="5"/>
      <rect x="96" y="45" width="21" height="14" rx="4" fill="#3972cc"/>
      <path d="M106 51V36h10v6h-10" fill="#e24f42" stroke="#a93634" stroke-width="2"/>
      ${done?'<text x="65" y="80" font-size="21">📦</text>':''}
    </svg>
    <strong>${done?'Delivered!':'Please send'}<br>${count} parcels</strong>
  </div>`;
}

export function animateParcel(root,from,to) {
  const cells = root.querySelectorAll('.parcel-row > *');
  const source = cells[from].getBoundingClientRect();
  const end = cells[to].getBoundingClientRect();
  const parcel = cells[to].querySelector('.parcel-icon');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const demo = root.hasAttribute('data-parcel-demo');
  const timing = {duration:demo?1300:450, delay:demo?1300:0, easing:'ease-in-out', fill:'backwards'};
  parcel.animate([{transform:`translate(${source.x-end.x}px,${source.y-end.y}px)`},{transform:'none'}],timing);
  if (demo) {
    root.querySelector('.parcel-result').animate([{opacity:0},{opacity:1}],{delay:2600,duration:300,fill:'backwards'});
  }
}

export function playCount(root) {
  const n = Number(root.dataset.parcelDemo);
  if (!n) return animateParcel(root,4,7);
  const items = [...root.querySelectorAll('.loaded')].slice(n===5?0:5);
  const steps = root.querySelectorAll('.parcel-count b');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  items.forEach((item,i)=>{
    const timing = {duration:360, delay:650+i*850, fill:'backwards'};
    if (reduced) return;
    for (const el of [item,steps[i]]) el.animate([
      {opacity:0,transform:'translateY(-9px)'},{opacity:1,transform:'none'}
    ],timing);
  });
  if (!reduced) root.querySelector('.parcel-result').animate([{opacity:0},{opacity:1}],
    {duration:300,delay:650+items.length*850,fill:'backwards'});
}
