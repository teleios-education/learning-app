// Measure relative to the board so scrolling between turns doesn't move the blocks.
export function captureParts(root) {
  const board = root?.querySelector('.big-parts');
  if (!board || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const origin = board.getBoundingClientRect();
  return [...board.querySelectorAll('.bond-plate')].map(plate =>
    [...plate.children].map(piece=>{
      const box = piece.getBoundingClientRect();
      return {x:box.x-origin.x+box.width/2,y:box.y-origin.y+box.height/2};
    }));
}

export function animateParts(root,before,swap=false,duration=550) {
  if (!before) return;
  const after = captureParts(root);
  if (!after) return;
  const colours = ['#287dcc','#ed862e'];
  const timing = {duration,easing:'ease-in-out'};
  const delta = after[0].length-before[0].length;
  const plates = root.querySelectorAll('.big-parts .bond-plate');
  plates.forEach((plate,side)=>{
    [...plate.children].forEach((piece,i)=>{
      const crossing = swap || i>=before[side].length;
      const start = crossing ? (swap ? before[1-side][i] : before[1-side].at(-1)) : before[side][i];
      if (!start) return;
      const end = after[side][i];
      piece.animate([{transform:`translate(${start.x-end.x}px,${start.y-end.y}px)`},{transform:'none'}],timing);
      if (crossing) piece.querySelector('.bond-cube')?.animate([
        {backgroundColor:colours[1-side]},{backgroundColor:colours[side]}
      ],timing);
    });
  });
  const start = Math.min(before[0].length,after[0].length);
  const bar = root.querySelectorAll('.big-parts .bond-bar i');
  for(let i=start;i<start+Math.abs(delta);i++) {
    bar[i]?.animate([{backgroundColor:colours[delta>0?1:0],transform:'scale(1.2)'},{transform:'none'}],timing);
  }
}
