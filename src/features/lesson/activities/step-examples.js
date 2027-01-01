import { digitModel } from './digit-tracing.js';

export function stepExample(scene, staircase, strokes) {
  if (scene === 'write') {
    return `<div class="star-copy neighbours">${[0,1,2,3,4,5].map(n =>
      `<div><span>${'⭐'.repeat(n)}</span><b>${n === 3 || n === 0 ? digitModel(n, strokes) : n}</b></div>`).join('')}</div>
      <p class="step-caption">Count the stars. Three stars need a 3.</p>`;
  }
  if (scene === 'gap') {
    return `<div class="fix-stair">${staircase([5,4,3],1)}
      <div class="take-one" aria-label="Take one star away from five">${'<span>⭐</span>'.repeat(5)}</div>
      <p class="step-caption">5, 4, 3. Write 4 on the yellow step.</p></div>`;
  }
  const up = scene === 'up';
  return `<div class="count-stairs bunny-steps">
    ${staircase(up ? [0,1,2,3,4,5] : [5,4,3,2,1,0])}
    <span class="step-bunny" aria-hidden="true">🐰</span>
    <p class="step-caption">${up ? '0 is the smallest. 5 is the biggest.' : '2 stars. Take 1 away. Now there is 1 star.'}</p>
  </div>`;
}

export function hopAlong(activity) {
  const scene = activity.querySelector('.bunny-steps');
  if (!scene) return;
  const bunny = scene.querySelector('.step-bunny');
  const steps = [...scene.querySelectorAll('li')];
  const up = steps[0].querySelector('b').textContent === '0';
  const lines = up ? ['0 is the smallest number here.', 'One more makes 1.', 'One more makes 2.',
    '3 comes after 2.', '4 comes after 3.', '5 is the biggest number here.']
    : ['Start with 5 stars.', 'One less than 5 is 4.', 'One less than 4 is 3.',
      'Now we have 2 stars.', 'Take 1 away. Just 1 star left!', 'No stars left. We are back at 0.'];
  const caption = scene.querySelector('p');
  const position = step => [step.offsetLeft + (step.offsetWidth-bunny.offsetWidth)/2,step.offsetTop-bunny.offsetHeight];
  const place = ([x,y]) => `translate(${x}px,${y}px)`;
  bunny.style.transform = place(position(steps.at(-1)));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const frames = [];
  steps.forEach((step,i)=>{
    const [x,y] = position(step);
    const start = i*1500;
    if (i) {
      const [px,py] = position(steps[i-1]);
      frames.push({offset:(start-240)/9000,transform:place([(x+px)/2,Math.min(y,py)-20])});
    }
    frames.push({offset:start/9000,transform:place([x,y])},
      {offset:(start+1020)/9000,transform:place([x,y])});
    step.animate([{opacity:0},{opacity:1}],{delay:Math.max(0,start-400),duration:300,fill:'backwards'});
  });
  const hop = bunny.animate(frames,{duration:9000});
  let last = -1;
  function describe() {
    if (!scene.isConnected) return;
    const i = Math.min(5,Math.floor(hop.currentTime/1500));
    if (last !== i) {
      caption.textContent = lines[i];
      last = i;
    }
    if (i < 5) requestAnimationFrame(describe);
  }
  describe();
}
