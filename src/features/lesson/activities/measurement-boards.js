const svg = (label, frame, drawing) => `<svg class="measurement-diagram" role="img" aria-label="${label}" viewBox="${frame}">${drawing}</svg>`;

export function rulerDiagram({ length, direction = 'horizontal', unit = 'cm' }, offset = 0) {
  const scale = 12;
  const extent = Math.ceil(length + 2);
  const x = 25;
  const rotation = { horizontal: 0, vertical: -90, slanted: -28 }[direction];
  const frame = { horizontal: '-34 0 378 105', vertical: '65 -44 180 345', slanted: '0 -10 310 252' }[direction];
  const pivot = direction === 'horizontal' ? '' : `transform="translate(155 112) rotate(${rotation}) translate(-145 -54)"`;
  const ticks = Array.from({ length: extent + 1 }, (_, i) =>
    `<line x1="${i * scale}" x2="${i * scale}" y1="0" y2="${i % 5 === 0 ? 13 : 8}"/>
     <text x="${i * scale}" y="29" ${direction === 'vertical' ? `transform="rotate(90 ${i * scale} 29)"` : ''}>${i}</text>`).join('');
  const alignment = offset ? `Zero is ${Math.abs(offset)} ${unit} ${offset > 0 ? 'after' : 'before'} the start.` : 'Zero lines up with the start.';
  return svg(`${direction} strip. ${alignment} Its end falls nearest mark ${Math.round(length - offset)}.`, frame,
    `<g ${pivot}>
      <rect x="${x}" y="34" width="${length * scale}" height="12" rx="3" class="measure-material"/>
      <path d="M${x} 31v21 M${x + length * scale} 31v21" class="measure-endpoints"/>
      <g transform="translate(${x + offset * scale} 54)" class="measure-ticks">
        <rect x="-7" y="0" width="${extent * scale + 14}" height="36" rx="5" class="measure-ruler"/>
        ${ticks}
        <text x="${extent * scale - 3}" y="11">${unit}</text>
      </g>
    </g>`);
}

export function scaleDiagram({ kind, start, step, divisions, reading, unit }) {
  const end = start + step * divisions;
  const position = (reading - start) / (end - start);
  const nearest = start + Math.round((reading - start) / step) * step;
  const label = `${kind} marked from ${start} to ${end} ${unit} in steps of ${step}. ${reading === nearest
    ? `The indicator lines up with ${reading}.` : `The indicator is between ${start + Math.floor((reading-start)/step)*step} and ${start + Math.ceil((reading-start)/step)*step}, closer to ${nearest}.`}`;
  if (kind === 'scale') {
    const ticks = Array.from({ length: divisions + 1 }, (_, i) => {
      const x = 32 + i * 248 / divisions;
      return `<line x1="${x}" x2="${x}" y1="51" y2="65"/><text x="${x}" y="84">${start + i*step}</text>`;
    }).join('');
    const marker = 32 + position * 248;
    return svg(label,'0 0 312 103',`<rect class="measure-ruler" x="4" y="26" width="304" height="72" rx="12"/>
      <g class="measure-ticks">${ticks}<path d="M32 52h248"/><text x="298" y="44">${unit}</text></g>
      <path class="measure-marker" d="M${marker - 6} 35h12l-6 15z"/>`);
  }
  const pixels = 142;
  const floor = 172;
  const top = floor - position * pixels;
  const jug = kind === 'jug';
  const ticks = Array.from({ length: divisions + 1 }, (_, i) => {
    const y = floor - i * pixels / divisions;
    return `<line x1="169" x2="185" y1="${y}" y2="${y}"/><text x="211" y="${y + 4}">${start + i*step}</text>`;
  }).join('');
  return svg(label, '0 0 300 202', `<rect class="measure-ruler" x="${jug ? 78 : 130}" y="18" width="${jug ? 90 : 38}" height="156" rx="10"/>
    ${jug ? '<path class="measure-endpoints" d="M78 26H64l14 18 M169 45h18v54h-18"/>' : '<circle class="measure-marker" cx="149" cy="174" r="13"/>'}
    <rect class="${jug ? 'measure-liquid' : 'measure-marker'}" x="${jug ? 81 : 142}" y="${top}" width="${jug ? 85 : 14}" height="${floor - top}" rx="2"/>
    <line class="measure-endpoints" x1="${jug ? 80 : 138}" x2="171" y1="${top}" y2="${top}"/>
    <g class="measure-ticks">${ticks}<text x="244" y="18">${unit}</text></g>`);
}

function areaShape({ type, width, height, rows }, x, colour) {
  const y = 124;
  const size = 15;
  if (type === 'circle') return `<circle class="${colour}" cx="${x + width * size / 2}" cy="${y - width * size / 2}" r="${width * size / 2}"/>`;
  if (type === 'triangle') return `<polygon class="${colour}" points="${x},${y} ${x + width*size},${y} ${x + width*size/2},${y - height*size}"/>`;
  if (type === 'patch') return rows.map((row, i) => [...row].map((cell, j) => cell === '1' ?
    `<rect class="${colour}" x="${x+j*size}" y="${y-(rows.length-i)*size}" width="${size}" height="${size}"/>` : '').join('')).join('');
  return `<rect class="${colour}" x="${x}" y="${y-height*size}" width="${width*size}" height="${height*size}"/>`;
}

export function gardenDiagram(shapes, stacked = false) {
  const slot = stacked ? 100 : 280 / shapes.length;
  const placements = shapes.map((shape, i) => {
    const x = stacked ? 106 : 16 + i * slot;
    const label = stacked ? '' : `<text x="${x + slot / 3}" y="149">${shape.name}</text>`;
    return areaShape(shape, x, i % 2 ? 'area-green' : 'area-blue') + label;
  }).join('');
  const grid = Array.from({ length: 19 }, (_, i) => `M${16+i*15} 34v90`).join(' ')
    + Array.from({ length: 7 }, (_, i) => ` M16 ${34+i*15}h270`).join('');
  return svg(shapes.map(s => `${s.name}, ${s.description}`).join('. '), '0 0 310 158',
    `<path class="area-grid" d="${grid}"/>${placements}`);
}

export function balanceDiagram(items, weighed) {
  const [a,b] = items;
  const tilt = weighed ? Math.sign(a.value - b.value) : 0;
  return svg(weighed ? (tilt === 0 ? 'Both sides of the balance are level' : `The ${tilt > 0 ? a.name : b.name} side is lower`) : 'Empty balance',
    '0 0 310 142', `<path class="measure-ruler" d="M155 60l-33 68h66z"/>
    <g transform="rotate(${-10 * tilt} 155 72)">
     <path class="measure-endpoints" d="M55 72h200M55 72v22M255 72v22"/>
     <path class="measure-ruler" d="M15 94h80l-14 14H29z M215 94h80l-14 14h-52z"/>
     ${weighed ? `<text x="55" y="90">${a.icon}</text><text x="255" y="90">${b.icon}</text>` : ''}
    </g><text x="55" y="139">${a.name}</text><text x="255" y="139">${b.name}</text>`);
}

export function measurementPicture({ kind, picture }) {
  if (kind === 'ruler') return rulerDiagram(picture);
  if (kind === 'garden') return gardenDiagram(picture);
  return scaleDiagram(picture);
}
