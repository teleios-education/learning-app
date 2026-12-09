const flats = ['circle', 'square', 'rectangle', 'triangle'];
const solids = ['cube', 'cuboid', 'cylinder', 'sphere', 'pyramid'];
const labels = {
  circle: 'Circle', square: 'Square', rectangle: 'Rectangle', triangle: 'Triangle',
  cube: 'Cube', cuboid: 'Other cuboid', cylinder: 'Cylinder', sphere: 'Sphere', pyramid: 'Pyramid',
};
const outlines = {
  circle: 'Round outline with no corners',
  square: 'Four equal straight sides and four square corners',
  rectangle: 'Four square corners with two long and two short sides',
  triangle: 'Three straight sides and three corners',
  cube: 'Solid with six square faces',
  cuboid: 'Box-shaped solid with faces of different lengths',
  cylinder: 'Solid with two flat round ends and a curved side',
  sphere: 'Round solid without flat faces',
  pyramid: 'Solid with flat faces sloping to one point',
};
const solidFaces = {
  cube: ['front', 'top', 'side'],
  cuboid: ['front', 'top', 'side'],
  cylinder: ['body', 'end'],
  sphere: ['body'],
  pyramid: ['front', 'side'],
};

function picture({ shape, angle = 0, scale = 1, variant = 0 }, mirrored = false) {
  const turn = solids.includes(shape) ? mirrored ? 'scaleX(-1)' : 'none' : `rotate(${angle}deg) scale(${scale})`;
  return `<span class="geometry-model geometry-${shape} geometry-variant-${variant}" style="--geometry-transform:${turn}"
    role="img" aria-label="${outlines[shape]}"><span class="geometry-drawing" aria-hidden="true">
    ${(solidFaces[shape] ?? ['body']).map(face => `<span class="geometry-face geometry-${face}"></span>`).join('')}
    </span></span>`;
}

export function createShapeStudio({ state, task, report, error, finishRound }) {
  let turned;
  let triedPart;

  function prompt() {
    const { shape, kind, part } = task();
    if (kind === 'bus-part') return `The toy bus is missing a ${part}. Tap a piece below to see if it fits.`;
    if (kind === 'square-reason') return 'Look at the first shape. What makes it a square?';
    if (kind === 'cube-reason') return 'Look at the first solid. What makes it a cube?';
    if (kind === 'match') return 'Which outline matches this shape?';
    if (solids.includes(shape)) return 'Which solid shape group does this model go in?';
    return 'What is the name of this flat shape?';
  }

  function options() {
    const { kind, shape } = task();
    if (kind === 'square-reason') return ['All four sides are equal', 'Two sides are longer', 'It has three corners'];
    if (kind === 'cube-reason') return ['All six faces are squares', 'It has two round ends', 'Its faces meet at a point'];
    return solids.includes(shape) ? solids : flats;
  }

  function busBoard({ shape, part }) {
    const installed = state.roundDone;
    const slot = `The toy bus has ${installed ? 'a fitted' : 'an empty'} ${part} spot. ${outlines[shape]}.`;
    return `<div class="geometry-bus bus-needs-${part}" role="img" aria-label="${slot}">
      <div class="geometry-bus-body" aria-hidden="true">
        <span class="bus-window bus-driver"></span><span class="bus-wheel bus-front-wheel"></span>
        ${part === 'wheel' ? '<span class="bus-window bus-passenger"></span>' : '<span class="bus-wheel bus-rear-wheel"></span>'}
        <span class="bus-part-slot bus-part-${part} bus-slot-${shape}">
          ${triedPart ? picture({ shape: triedPart }) : ''}
        </span>
      </div>
    </div>`;
  }

  function board() {
    const model = task();
    const isSolid = solids.includes(model.shape);
    const answers = options();
    const offset = (state.round + Number(state.stage === 'check') + Number(state.alternate)) % answers.length;
    const story = model.kind === 'bus-part';
    const visual = story ? busBoard(model) : `<div class="geometry-stage">
      ${model.object ? `<strong>${model.object}</strong>` : ''}
      <div class="geometry-compare">${picture({ ...model, angle: (model.angle ?? 0) + (turned ? 60 : 0) }, turned)}
      ${model.kind === 'square-reason' ? picture({ shape: 'rectangle', angle: -12, scale: .85 }) : ''}
      ${model.kind === 'cube-reason' ? picture({ shape: 'cuboid' }, turned) : ''}</div>
      ${state.roundDone ? '' : `<button class="quiet" id="turn-shape" data-action="turn-shape"
        aria-pressed="${turned}">${isSolid ? 'View from the other side' : 'Turn the card'}</button>`}
    </div>`;
    return visual + (state.roundDone ? '' : `<div class="choices geometry-choices">${answers.map((_, position) => {
      const i = (position + offset) % answers.length;
      const option = answers[i];
      const label = labels[option] ?? option;
      return `<button class="quiet" id="answer-${i}" data-answer="${i}">${(model.kind === 'match' || story)
        ? `<span class="geometry-mini" aria-hidden="true">${picture({ shape: option })}</span>` : ''}${label}</button>`;
    }).join('')}</div>`);
  }

  function clue() {
    const { shape, kind } = task();
    if (kind === 'bus-part') return 'Look at the dashed opening. Try a piece with the same outline.';
    if (kind === 'cube-reason') return 'Compare the faces you can see. Each of the six faces is the same square.';
    if (kind === 'square-reason') return 'Count the sides and compare their lengths, even with the card turned.';
    return solids.includes(shape)
      ? 'Try another view. Look for square faces, curved surfaces or a pointed top.'
      : 'Trace the edge with your finger. Count the corners and compare the side lengths.';
  }

  function answer(index) {
    const { kind, shape, part } = task();
    const explain = kind === 'square-reason' || kind === 'cube-reason';
    const answers = options();
    if (kind === 'bus-part') {
      triedPart = answers[index];
      if (triedPart !== shape) return error('That piece does not fit. Look at the dashed opening and try another.', `answer-${index}`);
      return finishRound(`The ${labels[shape].toLowerCase()} fits. The bus has its ${part}!`);
    }
    if (explain ? index !== 0 : answers[index] !== shape) return error(clue(), `answer-${index}`);
    const name = shape === 'cuboid' ? 'Other cuboid' : labels[shape];
    const fact = shape === 'cuboid' ? 'Some faces are longer than others.' : outlines[shape] + '.';
    return finishRound(explain ? `${answers[0]}. You spotted the difference!` : `${name}! ${fact}`);
  }

  return {
    reset: () => { turned = false; triedPart = null; }, prompt, board, answer,
    hint: () => report(clue(), 'hint'),
    handle(button) {
      if (button.dataset.action !== 'turn-shape' || state.roundDone) return;
      turned = !turned;
      report('', button.id);
    },
  };
}
