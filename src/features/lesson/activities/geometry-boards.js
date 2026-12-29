export const shapeNames = { square:'Square', rectangle:'Rectangle', circle:'Circle', triangle:'Triangle', pentagon:'Pentagon',
  hexagon:'Hexagon', cube:'Cube', cuboid:'Cuboid', cylinder:'Cylinder', sphere:'Sphere', cone:'Cone', pyramid:'Square pyramid', prism:'Triangular prism' };

export const flatPoints = {
  square: [[26,26],[74,26],[74,74],[26,74]],
  rectangle: [[17,30],[83,30],[83,70],[17,70]],
  triangle: [[20,77],[48,22],[82,77]],
  rightTriangle: [[22,24],[22,76],[78,76]],
  pentagon: [[50,14],[85,39],[72,82],[28,82],[15,39]],
  hexagon: [[27,18],[73,18],[90,50],[73,82],[27,82],[10,50]],
};
export function flatOutline(shape, angle = 0) {
  const rad = angle * Math.PI / 180;
  const sine = Math.sin(rad);
  const cosine = Math.cos(rad);
  return flatPoints[shape]?.map(([x,y]) =>
    [50 + (x-50)*cosine-(y-50)*sine, 50+(x-50)*sine+(y-50)*cosine]);
}

export const pointList = points => points.map(point => point.join(',')).join(' ');
const drawing = (label, markup) => `<svg class="shape-diagram" role="img" aria-label="${label}" viewBox="0 0 100 100">${markup}</svg>`;

export function polygonPicture(points, label = 'Points joined by straight sides') {
  return drawing(label, `<polygon class="shape-fill" points="${pointList(points)}"/>`);
}

export function flatPicture(shape, angle = 0) {
  if (shape === 'circle') return drawing('Flat outline with a curved boundary and no corners', '<circle class="shape-fill" cx="50" cy="50" r="32"/>');
  const points = flatOutline(shape, angle);
  return polygonPicture(points, `Flat outline with ${points.length} straight sides and ${points.length} corners`);
}

const boxEdges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
export function boxGeometry(shape, reversed = false) {
  const [left, right, top, bottom, dx, dy] = shape === 'cube' ? [22,65,39,82,17,-17] : [13,73,43,78,15,-18];
  const front = [[left,top],[right,top],[right,bottom],[left,bottom]];
  const points = [...front,...front.map(([x,y]) => [x+dx,y+dy])].map(([x,y]) => [reversed ? 100-x : x,y]);
  const edges = boxEdges.map(([a,b]) => [points[a],points[b]]);
  return { points, edges };
}

export function solidPicture(shape, reversed = false, details = false) {
  if (shape === 'cube' || shape === 'cuboid') {
    const { points, edges } = boxGeometry(shape, reversed);
    const faces = [[0,1,2,3],[0,4,5,1],[1,5,6,2]].map((indices,i) =>
      `<polygon class="shape-face-${i}" points="${pointList(indices.map(j => points[j]))}"/>`).join('');
    const lines = details ? edges.map(([a,b],i) =>
      `<polyline class="box-edge ${[6,7,11].includes(i) ? 'box-ruled-hidden' : ''}" points="${pointList([a,b])}"/>`).join('') : '';
    return drawing(shape === 'cube' ? 'Box model with equal square faces' : 'Long box model with rectangular faces', faces + lines);
  }
  const contents = {
    cylinder: '<path class="shape-face-0" d="M25 25v49c0 20 50 20 50 0V25"/><ellipse class="shape-face-2" cx="50" cy="25" rx="25" ry="12"/><path class="box-edge" d="M25 74c0 17 50 17 50 0"/>',
    sphere: '<circle class="shape-face-1" cx="50" cy="50" r="33"/><path class="shape-shine" d="M26 48c0-14 8-24 21-27"/>',
    cone: '<path class="shape-face-0" d="M50 13L20 74c0 18 60 18 60 0Z"/><path class="box-edge" d="M20 74c0 13 60 13 60 0"/>',
    pyramid: '<path class="shape-face-0" d="M48 13L13 69l36 18Z"/><path class="shape-face-2" d="M48 13l38 52-37 22Z"/>',
    prism: '<path class="shape-face-2" d="M27 29l30-13 31 52-30 13Z"/><path class="shape-face-1" d="M27 29L9 81h49Z"/><path class="shape-face-0" d="M9 81l25-13h54L58 81Z"/>',
  };
  const labels = {
    cylinder:'Solid with two flat round ends and a curved side', sphere:'Solid curved all the way around',
    cone:'Solid with a round base and one pointed tip', pyramid:'Solid with triangular faces sloping to one tip above a square base',
    prism:'Solid with two triangular ends and rectangular side faces',
  };
  const turn = shape === 'cylinder' && reversed ? 'rotate(90 50 50)' : reversed ? 'translate(100 0) scale(-1 1)' : '';
  return drawing(labels[shape], `<g transform="${turn}">${contents[shape]}</g>`);
}

export function shapePicture({ shape, angle, reversed }) {
  return flatPoints[shape] || shape === 'circle' ? flatPicture(shape, angle) : solidPicture(shape,reversed);
}

export function mirrorGrid(left, right, buttons) {
  const columns = left[0].length;
  return `<div class="mirror-grid" style="--mirror-cols:${columns}" role="group" aria-label="Grid with a vertical mirror line">
    ${left.map((row,i) => `<div class="mirror-row" role="group" aria-label="Row ${i+1}">
      ${[...row].map((cell,j) => `<span class="${cell === '1' ? 'mirror-coloured' : ''}" aria-label="Left space ${j+1}, ${cell === '1' ? 'shaded' : 'empty'}"></span>`).join('')}
      <span class="mirror-divider" aria-hidden="true"></span>
      ${[...right[i]].map((cell,j) => {
        const coloured = cell === '1';
        return buttons ? `<button id="mirror-cell-${i}-${j}" type="button" class="${coloured ? 'mirror-coloured' : ''}"
          data-mirror-cell="${i}-${j}" aria-label="Row ${i+1}, right space ${j+1} from the line" aria-pressed="${coloured}"></button>`
          : `<span class="${coloured ? 'mirror-coloured' : ''}" aria-label="Right space ${j+1}, ${coloured ? 'shaded' : 'empty'}"></span>`;
      }).join('')}</div>`).join('')}</div>`;
}

export function shapeLessonPicture(figure) {
  if (figure.views) return '<div class="solid-stage">'+figure.views.map(shapePicture).join('')+'</div>';
  if (figure.mirror) return figure.mirror.map(({ left,right,label }) =>
    `<div class="geometry-review-grid"><strong>${label}</strong>${mirrorGrid(left,right,false)}</div>`).join('');
  return shapePicture(figure);
}
