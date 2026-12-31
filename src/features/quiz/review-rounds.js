import { geometryArt } from './review-geometry.js';
import { drawMoney } from './review-money.js';
import { balance } from '../lesson/activities/compare-pans.js';
import { scaleDiagram } from '../lesson/activities/measurement-boards.js';
import { dial } from '../lesson/activities/clock-reading.js';

// Best scores share the original ten-point scale across versions of a review.
export const storedScore = (correct, total) => Number((10 * correct / total).toFixed(4));
export const displayedScore = (best, total) => Math.round(best * total / 10);

export function practiceQuestions(quiz, missed, random = Math.random) {
  return missed.slice(0, Math.min(5, 25 - quiz.slots.length)).map(({index, item}) => {
    const alternatives = quiz.slots[index].filter(q => q.numeral !== item.numeral ||
      q.prompt !== item.prompt || q.answer !== item.answer || JSON.stringify(q.scene) !== JSON.stringify(item.scene));
    return alternatives[Math.floor(random() * alternatives.length)];
  });
}

export function drawScene(parent, scene) {
  const box = document.createElement('div');
  box.className = 'review-scene';
  if (scene.picnic === 3) box.classList.add('fruit-basket');
  if (scene.picnic === 4) box.classList.add('fruit-blanket');
  parent.append(box);
  if (scene.geometry) {
    box.classList.add('review-geometry');
    box.innerHTML = geometryArt(scene.geometry);
    return;
  }
  if (scene.money) return drawMoney(box,scene.money);
  if (scene.jug || scene.dial || scene.pans) {
    box.classList.add('review-instrument');
    if (scene.pans) box.classList.add('pan-game');
    box.innerHTML = scene.jug ? scaleDiagram(scene.jug) :
      scene.dial ? dial(scene.dial) : balance(scene.pans,scene.lower);
    return;
  }
  if (scene.strips) {
    box.classList.add('review-lengths');
    if (scene.aligned) box.classList.add('same-start');
    scene.strips.forEach((length,i) => {
      const strip = document.createElement('div');
      strip.setAttribute('role','img');
      strip.setAttribute('aria-label',(i ? 'Blue' : 'Red') + ' strip, ' + length + ' squares');
      strip.innerHTML = '<span></span>'.repeat(length);
      box.append(strip);
    });
    return;
  }
  if (scene.june) {
    box.classList.add('review-month');
    const title = document.createElement('strong');
    title.textContent = 'June 2027';
    box.append(title);
    // June 2027 starts on Tuesday.
    for (const value of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun','',...Array.from({length:30},(_,i)=>i+1)]) {
      const cell = document.createElement(typeof value === 'string' ? 'b' : 'span');
      cell.textContent = value;
      if (value === scene.june) cell.setAttribute('aria-current','date');
      box.append(cell);
    }
    return;
  }
  if (scene.sets) {
    box.classList.add('review-sets');
    scene.sets.forEach((size,i) => {
      const row = document.createElement('div');
      if (scene.labels) {
        const label = document.createElement('strong');
        label.textContent = scene.labels === true ? 'Plate ' + (i+1) : scene.labels[i];
        row.append(label);
      }
      const objects = document.createElement('span');
      objects.textContent = scene.icon.repeat(size);
      row.append(objects);
      box.append(row);
    });
    return;
  }
  if (scene.cuts) {
    box.classList.add('review-cuts');
    scene.cuts.forEach((widths,i) => {
      const strip = document.createElement('div');
      const label = document.createElement('strong');
      label.textContent = 'ABC'[i];
      strip.append(label);
      for (const width of widths) {
        const piece = document.createElement('span');
        piece.style.flex = width;
        strip.append(piece);
      }
      strip.setAttribute('role','img');
      strip.setAttribute('aria-label', label.textContent + '. Part sizes from the left: ' + widths.join(', ') + '. First part coloured.');
      box.append(strip);
    });
    return;
  }
  if (scene.equation) {
    const equation = document.createElement('strong');
    equation.className = 'review-equation';
    equation.textContent = scene.equation;
    box.append(equation);
    return;
  }
  if (scene.path) {
    box.classList.add('review-path');
    for (const value of scene.path) {
      const tile = document.createElement('strong');
      tile.textContent = value;
      if (value === '?') tile.className = 'review-blank';
      box.append(tile);
    }
    return;
  }
  if (scene.bus || scene.pairs) {
    const bus = !!scene.bus;
    box.classList.add(bus ? 'review-bus' : 'review-pairs');
    const count = bus ? 10 + scene.bus : scene.pairs;
    const size = bus ? 5 : 2;
    for (let i=0; i<count; i+=size) {
      const group = document.createElement('span');
      group.textContent = (bus ? '👧' : scene.icon).repeat(Math.min(size, count-i));
      if (bus && i === 10) group.className = 'boarding';
      box.append(group);
    }
    return;
  }
  if (scene.sticks !== undefined) {
    if (scene.bundles) box.classList.add('many-bundles');
    box.innerHTML = ('<div class="review-sticks" role="img" aria-label="One bundle of ten">' +
      '<i></i>'.repeat(10) + '</div>').repeat(scene.bundles ?? 1) + '<i role="img" aria-label="Loose stick"></i>'.repeat(scene.sticks);
    return;
  }
  const rows = scene.rows ?? [Array.from({ length:10 }, (_,i) => i < scene.frame ? (scene.icon ?? '🥚') : '')];
  box.classList.toggle('egg-tray', !!scene.frame);
  for (const row of rows) {
    const strip = document.createElement('div');
    strip.className = 'review-strip';
    const longest = Math.max(...rows.map(group => group.length));
    strip.style.setProperty('--across', scene.aligned ? longest : Math.min(5, longest));
    if (scene.aligned) strip.classList.add('aligned');
    box.append(strip);
    for (const [index,icon] of row.entries()) {
      const tile = document.createElement('span');
      tile.textContent = icon;
      if (index >= row.length - scene.removed) {
        tile.className = 'swam-away';
        tile.setAttribute('aria-label','Duck that swam away');
      }
      if (!icon) tile.setAttribute('aria-label', 'Empty space');
      strip.append(tile);
    }
  }
}
