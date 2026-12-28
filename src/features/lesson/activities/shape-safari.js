import { shapeNames, shapePicture } from './geometry-boards.js';

const objects = {
  Dice:'🎲', Football:'⚽', Ball:'🏀', Orange:'🍊', Tin:'🥫', 'Food tin':'🥫', Battery:'🔋',
  'Drinks can':'🥫', 'Tin lid':'🥫', 'Clock outline':'🕘',
};
const descriptions = {
  square:'Look for 4 equal straight sides and 4 square corners.',
  rectangle:'Look for 2 long sides, 2 short sides and 4 square corners.',
  circle:'Follow the round edge. There are no corners.',
  triangle:'Count 3 straight sides and 3 corners.',
  sphere:'It is round all over. There are no flat faces.',
  cube:'Look for a solid with 6 square faces.',
  cuboid:'Look for a long box with flat faces.',
  cylinder:'Look for 2 flat circles and a curved side.',
};
const panel = content => '<div class="sf-panel">' + content + '</div>';
const row = content => '<div class="sf-row">' + content + '</div>';
const picture = (shape, angle = 0) => shapePicture({ shape, angle });
const figure = (image, name) => '<span class="sf-figure">' + image + '<b>' + name + '</b></span>';
const icon = name => '<span class="sf-icon" aria-hidden="true">' + objects[name] + '</span>';
// The object and the matching shape card use different colours and orientations.
const objectsAtHome = {
  'Cereal box': '<path fill="#d67632" d="M66 14l16 10v63L66 94z"/><path fill="#ffe2a0" d="M18 21l48-7 16 10-48 7z"/><path fill="#ffbf50" d="M18 21l48-7v80l-48 4z"/><path fill="#d95442" d="M18 31l48-7v17l-48 7z"/><text x="42" y="40" transform="rotate(-8 42 40)" text-anchor="middle" fill="white" font-size="12" font-weight="bold">OATS</text><ellipse cx="42" cy="68" rx="18" ry="15" fill="#faf6dc"/><path fill="#248ba1" d="M24 64q18 5 36 0q-18 37-36 0"/>',
  'Door outline': '<rect x="25" y="9" width="50" height="82" fill="#a46941"/><rect x="31" y="15" width="38" height="70" fill="#df9e65"/><circle cx="64" cy="55" r="4" fill="#653722"/>',
  'Floor tile': '<rect x="16" y="16" width="68" height="68" fill="#61a8ce"/><rect x="21" y="21" width="58" height="58" fill="none" stroke="#22648c" stroke-width="2"/><path fill="#effaff" d="M50 25L75 50 50 75 25 50z"/>',
  'Bunting flag': '<path d="M4 20h92" stroke="#764930" stroke-width="3"/><path d="M15 20h70L50 90Z" fill="#ff685a"/><path d="M25 29h50L50 78Z" fill="none" stroke="white" stroke-width="2" stroke-dasharray="4 3"/>',
  'Sandwich half': '<path d="M15 15h70L15 85z" stroke="#ae6736" fill="#ffdf91" stroke-width="6" stroke-linejoin="round"/>',
};
function homePicture(name, shape) {
  if (objects[name]) return icon(name);
  if (objectsAtHome[name]) return '<svg viewBox="0 0 100 100" class="shape-diagram" role="img" aria-label="' + name + '">' + objectsAtHome[name] + '</svg>';
  return picture(['Toy block','Building block'].includes(name) ? 'cube' : shape);
}
const object = (name, shape) => figure(homePicture(name, shape), name);

function printFace(face, shape, show) {
  return row(figure(picture(face), shapeNames[face]) + '<b>→</b>' +
    '<span class="sf-paper" data-basket="paper">' + (show ? picture(shape) : '✏️') + '</span>');
}

function teachingArt(scene) {
  switch (scene) {
    case 'box': return panel(row(object('Long box','cuboid') + ' → ' + figure('📄','Paper')));
    case 'print': return panel(printFace('cuboid','rectangle',true) + '<strong>Rectangle</strong>');
    case 'cube': return panel(printFace('cube','square',true) + '<strong>Square</strong>');
    case 'triangle': return panel(row(object('Bunting flag') + figure(picture('triangle',30),'Triangle')));
    case 'tin': return panel(row(object('Tin') + figure(picture('cylinder'),'Cylinder') + figure(picture('circle'),'Circle')));
    case 'ball': return panel(row(object('Ball') + figure(picture('sphere'),'Sphere') + figure(picture('circle'),'Circle')));
    case 'hunt': return panel(row(figure(picture('square'),'Square') + figure(picture('square',45),'Square')));
  }
}

export function createShapeSafari({ task, state, report, error, finishRound }) {
  let traced;
  function reset() { traced = false; }
  const tracing = () => task().face && !traced;
  function prompt() {
    const t = task();
    if (tracing()) return 'What shape will the ' + t.object.toLowerCase() + ' make? Tap “Trace” or drag the pencil to the paper.';
    if (t.kind === 'find') return 'Which object is shaped like a ' + t.shape + '? Tap it or drag it to the star.';
    return (t.face ? 'What flat shape did you draw?' : 'Which shape matches this object?') +
      ' Tap a card or drag it to the star.';
  }
  function board() {
    const t = task();
    const find = t.kind === 'find';
    const target = t.face ? printFace(t.face,t.shape,traced) : find ? figure(picture(t.shape),shapeNames[t.shape]) : object(t.object,t.shape);
    if (tracing()) return panel(target + '<button id="sf-trace" class="quiet" data-pencil data-drag-icon="✏️">✏️ Trace</button>');
    const card = value => find ? object(value) : figure(picture(value),shapeNames[value]);
    if (state.roundDone) return panel(target + card(find ? t.options[t.right] : t.shape));
    const cards = t.options.map((value,i) =>
      '<button class="quiet" id="answer-' + i + '" data-answer="' + i + '" data-drag-icon="' +
      (find ? objects[value] || '🧊' : shapeNames[value]) + '">' + card(value) + '</button>').join('');
    return panel(target + '<div class="sf-star" data-basket="star">⭐</div>' + row(cards));
  }
  function trace() {
    if (!tracing() || state.roundDone) return;
    traced = true;
    report('Look at the outline on the paper.', 'instruction');
  }
  function clue() {
    return tracing() ? 'Tap Trace to draw around the flat face.' : descriptions[task().shape];
  }
  function answer(i) {
    if (tracing() || state.roundDone) return;
    const t = task();
    if (i !== (t.right ?? t.options.indexOf(t.shape))) return error(clue(), 'instruction');
    finishRound(shapeNames[t.shape] + '! ' + descriptions[t.shape]);
  }
  return { reset, teachingArt, prompt, board, answer, hint: () => report(clue(), 'hint'),
    spokenPrompt() {
      if (tracing()) return prompt();
      const name = task().kind === 'match' ? task().object + '. ' : '';
      return name + prompt() + ' ' + task().options.join(', ') + '.';
    },
    handle({dataset}) { if (dataset.pencil !== undefined) trace(); },
    drop(source, target) {
      if (target === 'paper' && source.pencil !== undefined) trace();
      if (target === 'star' && source.answer !== undefined) answer(Number(source.answer));
    },
  };
}
