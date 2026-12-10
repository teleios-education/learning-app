import { boxGeometry, flatOutline, flatPicture, mirrorGrid, polygonPicture, shapeNames, shapePicture, solidPicture } from './geometry-boards.js';

const button = (id, label, props = '') => `<button id="${id}" type="button" class="quiet" ${props}>${label}</button>`;
const action = (id, label) => button(id,label,`data-action="${id}"`);
const faceNames = {
  cube: ['square'], cuboid: ['rectangle'], cylinder: ['circle'], sphere: [],
  pyramid: ['triangle','square'], prism: ['triangle','rectangle'],
};
const isRight = (points,i) => {
  const origin = points[i];
  const a = points[(i+points.length-1)%points.length];
  const b = points[(i+1)%points.length];
  return Math.abs((a[0]-origin[0])*(b[0]-origin[0]) + (a[1]-origin[1])*(b[1]-origin[1])) < 0.00001;
};

export function createGeometryLab({ task, state, report, error, finishRound }) {
  let selected;
  let turned;
  let printed;
  let sorted;
  let mirrorAxis;

  function reset() {
    selected = new Set();
    turned = false;
    printed = false;
    sorted = [];
    mirrorAxis = task().kind === 'mirror-line' ? 1 : null;
  }

  function prompt() {
    const { kind, target, feature } = task();
    if (kind === 'sort') return task().instruction;
    if (kind === 'triangle') return `Draw a ${target}. Tap three dots to join them with straight lines, then tap “Check my triangle”.`;
    if (kind === 'corners') return 'Find every square corner. Tap the corners where the two sides fit a square-corner tool, then check.';
    if (kind === 'mirror-line') return 'Find the vertical mirror line. Move the line left or right until the two sides match.';
    if (kind === 'mirror') return 'Finish the mirror picture. Tap squares on the right so each shaded square matches one on the left across the line.';
    if (kind === 'box') return `Count the ${feature} on the box. Mark each one once, then tap “Check my count”.`;
    if (kind === 'print') return printed ? 'Look at the stamp on the paper. What flat shape did it make?'
      : 'Stamp a flat face onto the paper. Tap the stamp button to make a print.';
    return 'Turn the card to see the shape from another angle. Tap the name that fits it.';
  }

  function marker([x,y], i, label) {
    return `<button type="button" id="geo-mark-${i}" class="geometry-marker" data-geometry-mark="${i}"
      style="left:${x}%;top:${y}%" aria-label="${label}" aria-pressed="${selected.has(i)}" ${state.roundDone ? 'disabled' : ''}>${i+1}</button>`;
  }

  function dotBoard() {
    const { kind, points, shape, angle, solid } = task();
    const triangle = kind === 'triangle';
    const positions = points ?? flatOutline(shape,angle);
    const line = [...selected].map(i => positions[i]);
    const art = triangle ? (line.length >= 2 ? polygonPicture(line, 'Your joined dots') : '') : polygonPicture(positions, 'Outline with marked corners');
    const marks = positions.map((point,i) => marker(point,i,`${triangle ? 'Dot' : 'Corner'} ${i+1}`)).join('');
    return (solid ? solidPicture(solid) + '<p>Look at one flat face.</p>' : '') + `<div class="geometry-plot">${art}${marks}</div>`
      + (state.roundDone ? '' : action('check-geometry', triangle ? 'Check my triangle' : 'Check my corners'));
  }

  function boxBoard() {
    const { shape, feature } = task();
    const { points, edges } = boxGeometry(shape,turned);
    const midpoints = edges.map(([a,b]) => [(a[0]+b[0])/2,(a[1]+b[1])/2]);
    const net = feature === 'faces' ? `<div class="shape-net" aria-label="Box faces opened flat">${[0,1,2,3,4,5].map(i =>
      button(`geo-mark-${i}`, `Face ${i+1}`, `data-geometry-mark="${i}" aria-pressed="${selected.has(i)}" ${state.roundDone ? 'disabled' : ''}`)).join('')}</div>` : '';
    const plotted = feature === 'faces' ? [] : feature === 'edges' ? midpoints : points;
    const plot = `<div class="geometry-plot">${solidPicture(shape,turned,true)}${plotted.map((point,i) =>
      marker(point,i,`${feature === 'edges' ? 'Edge' : 'Corner'} ${i+1}`)).join('')}</div>`;
    return plot + net + (state.roundDone ? '' : `<div class="choices">${action('turn-lab-shape','View the other side')}${action('check-geometry','Check my count')}</div>`);
  }

  function mirrorBoard() {
    const { rows } = task();
    const right = rows.map((row,i) => [...row].map((_,j) => selected.has(`${i}-${j}`) ? '1' : '0').join(''));
    return mirrorGrid(rows,right,!state.roundDone) + (state.roundDone ? '' : action('check-geometry','Check my picture'));
  }

  function mirrorLineBoard() {
    const { rows } = task();
    const columns = rows[0].length;
    const squares = rows.map(row => [...row].map(cell => `<span class="${cell === '1' ? 'mirror-coloured' : ''}"></span>`).join('')).join('');
    return `<div class="mirror-axis-board" style="--axis-columns:${columns};--axis-percent:${mirrorAxis / columns * 100}%"
      aria-label="Mirror line after column ${mirrorAxis}">${squares}<span class="mirror-axis-marker"></span></div>`
      + (state.roundDone ? '' : `<div class="choices">
        ${button('mirror-axis-left','← Move line left',`data-action="mirror-axis-left" ${mirrorAxis === 1 ? 'disabled' : ''}`)}
        ${button('mirror-axis-right','Move line right →',`data-action="mirror-axis-right" ${mirrorAxis === columns-1 ? 'disabled' : ''}`)}
      </div>${action('check-geometry','Check the mirror line')}`);
  }

  function printBoard() {
    const { shape, face } = task();
    const paper = printed ? `<div class="face-paper" aria-label="Face print">${flatPicture(face)}</div>` : '<div class="face-paper">Blank paper</div>';
    return solidPicture(shape,turned) + paper + (state.roundDone ? '' : printed ?
      `<div class="choices">${['circle','square','rectangle','triangle'].map(key =>
        button(`face-answer-${key}`, shapeNames[key], `data-face-answer="${key}"`)).join('')}</div>`
      : `<div class="choices">${action('turn-lab-shape','Turn the solid')}${action('stamp-shape',`Stamp the ${faceNames[shape].length > 1 ? face === 'triangle' ? shape === 'prism' ? 'end face' : 'sloping face' : 'base or long side shown' : 'flat face'}`)}</div>`);
  }

  function sortBoard() {
    const { cards, groups } = task();
    const bins = groups.map((group,i) => {
      const contents = sorted.filter(card => card.group === i).map(card => shapeNames[card.shape]).join(', ');
      return `<div class="geometry-bin"><strong>${group}</strong><small>${contents || 'Empty'}</small>
        ${state.roundDone ? '' : button(`shape-bin-${i}`, 'Put it here', `data-sort-bin="${i}" aria-label="Put it in ${group}"`)}</div>`;
    }).join('');
    const next = cards[sorted.length];
    return (next ? shapePicture(next) : '') + `<div class="geometry-bins">${bins}</div>`;
  }

  function board() {
    const { kind, shape, angle, options } = task();
    const body = kind === 'sort' ? sortBoard() : kind === 'triangle' || kind === 'corners' ? dotBoard() : kind === 'mirror' ? mirrorBoard()
      : kind === 'mirror-line' ? mirrorLineBoard() : kind === 'box' ? boxBoard() : kind === 'print' ? printBoard()
        : shapePicture({ shape, angle: (angle ?? 0)+(turned ? 65 : 0), reversed:turned }) + (state.roundDone ? ''
          : action('turn-lab-shape','Turn the card') + `<div class="choices">${options.map(key =>
          button(`shape-answer-${key}`,shapeNames[key],`data-shape-answer="${key}"`)).join('')}</div>`);
    return `<div class="geometry-lab">${body}</div>`;
  }

  function hintText() {
    const { kind, target, feature } = task();
    if (kind === 'sort') return task().hint;
    if (kind === 'triangle') return target === 'right triangle' ? 'Choose three dots that form a triangle with one square corner.'
      : 'Choose three dots away from one straight line. Check that the shape matches the triangle requested.';
    if (kind === 'corners') return 'A square corner fits the corner of a piece of paper. Look at the angle where the two sides meet.';
    if (kind === 'mirror-line') return 'A vertical line goes up and down. The left and right sides should fold onto each other.';
    if (kind === 'mirror') return 'Count how far a shaded square is from the line. Shade the square the same distance from the line on the other side.';
    if (kind === 'box') return `Look for the ${feature} on the back as well as the front. Tap each marker once.`;
    if (kind === 'print') return 'Trace the edge of just one flat face. Look at the shape on the paper.';
    return 'Count the straight sides or look for flat faces and curved surfaces.';
  }

  function checkTriangle() {
    const points = [...selected].map(i => task().points[i]);
    if (points.length !== 3) return false;
    const [[a,b],[c,d],[e,f]] = points;
    if ((c-a)*(f-b) === (d-b)*(e-a)) return false;
    if (task().target === 'right triangle') return points.some((_,i) => isRight(points,i));
    const width = Math.max(a,c,e)-Math.min(a,c,e);
    const height = Math.max(b,d,f)-Math.min(b,d,f);
    if (task().target === 'wide triangle') return width > height;
    if (task().target === 'tall triangle') return height > width;
    const lengths = points.map(([x,y],i) => (points[(i+1)%3][0]-x)**2+(points[(i+1)%3][1]-y)**2);
    return new Set(lengths).size < 3;
  }

  function check() {
    const { kind, shape, angle, rows, feature } = task();
    let correct;
    if (kind === 'triangle') correct = checkTriangle();
    if (kind === 'corners') correct = flatOutline(shape,angle).every((_,i,points) => selected.has(i) === isRight(points,i));
    if (kind === 'mirror-line') correct = mirrorAxis === rows[0].length / 2;
    if (kind === 'mirror') correct = rows.every((row,i) => [...row].reverse()
      .every((cell,j) => selected.has(`${i}-${j}`) === (cell === '1')));
    if (kind === 'box') correct = selected.size === { faces:6,edges:12,vertices:8 }[feature];
    if (!correct) return error(hintText(),'check-geometry');
    const facts = { triangle:'Your three straight sides make the triangle.', corners:`You found ${selected.size} square corners.`,
      'mirror-line':'The line runs through the middle and both sides match.', mirror:'Both halves match across the vertical line.', box:`You marked all ${selected.size} ${feature}.` };
    return finishRound(facts[kind]);
  }

  function handle(control) {
    if (state.roundDone) return;
    const { action: command, geometryMark, mirrorCell, shapeAnswer, faceAnswer, sortBin } = control.dataset;
    if (sortBin !== undefined) {
      const next = task().cards[sorted.length];
      if (next.group !== Number(sortBin)) return error(hintText(),control.id);
      sorted.push(next);
      return sorted.length === task().cards.length ? finishRound('Every shape is in the right group.')
        : report(`${shapeNames[next.shape]} is in its group.`,'instruction');
    }
    const mark = geometryMark === undefined ? mirrorCell : Number(geometryMark);
    if (mark !== undefined) {
      if (selected.has(mark)) selected.delete(mark);
      else {
        if (task().kind === 'triangle' && selected.size === 3) return report('Tap one of your marked dots to remove it first.',control.id);
        selected.add(mark);
      }
      return report(task().kind === 'box' ? `${selected.size} marked.` : '',control.id);
    }
    if (command === 'mirror-axis-left' || command === 'mirror-axis-right') {
      mirrorAxis += command.endsWith('left') ? -1 : 1;
      return report(`Line after column ${mirrorAxis}.`, control.id);
    }
    if (command === 'check-geometry') return check();
    if (command === 'turn-lab-shape') {
      turned = !turned;
      return report('',control.id);
    }
    if (command === 'stamp-shape') {
      printed = true;
      return report('Your print is on the paper.','instruction');
    }
    const answer = shapeAnswer ?? faceAnswer;
    if (answer !== undefined) {
      if (answer !== (task().face ?? task().shape)) return error(hintText(),control.id);
      return finishRound(`You found the ${shapeNames[answer].toLowerCase()}.`);
    }
  }

  return { reset, prompt, board, handle, hint: () => report(hintText(),'hint') };
}
