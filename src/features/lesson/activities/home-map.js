const icons = { hop:'🐇', clap:'👏', wave:'👋', stomp:'🥾', step:'👣', circle:'🟣', square:'🟩', triangle:'🔺' };
const arrows = { up:'↑', right:'→', down:'↓', left:'←' };
const delta = { up:-3, right:1, down:3, left:-1 };
const names = Object.keys(arrows);
const panel = content => '<div class="hm-panel">' + content + '</div>';
const row = content => '<div class="hm-choices">' + content + '</div>';
const tile = value => '<span class="hm-action"><span aria-hidden="true">' + icons[value] + '</span>' + value + '</span>';

function pattern(unit, done) {
  const part = empty => '<div class="hm-unit">' + unit.map((value,i) =>
    empty && i === unit.length-1 ? '<b data-basket="pattern">?</b>' : tile(value)).join('') + '</div>';
  return '<div class="hm-pattern">' + part(false) + part(!done) + '</div>';
}

function map(robot, goal, facing, moving = false) {
  const place = n => 'row ' + (Math.floor(n/3)+1) + ', column ' + (n%3+1);
  const label = 'Robot at ' + place(robot) + (facing ? ', facing ' + facing : '') + '. Teddy at ' + place(goal);
  return '<div class="hm-map" role="img" aria-label="' + label + '">' +
    Array.from({length:9}, (_,i) => {
      const bear = goal === i ? '🧸' : '';
      const arrow = facing ? '<b>' + arrows[facing] + '</b>' : '';
      const bot = robot === i ? '<span ' + (moving ? 'data-robot data-drag-icon="🤖"' : '') + '>🤖' + arrow + '</span>' : '';
      return '<div class="' + (bear ? 'hm-goal' : '') + '" data-basket="' + i + '">' + bot + bear + '</div>';
    }).join('') + '</div>';
}

function teachingArt(scene) {
  if (scene === 'repeat') return panel(pattern(['hop','clap'],false));
  if (scene === 'clap') return panel(pattern(['hop','clap'],true) + pattern(['circle','square'],true));
  if (scene === 'three') return panel(pattern(['hop','hop','clap'],true));
  const [robot, goal, facing, note] = {
    beside:[4,3,null,'← Left'], left:[3,3,null,'← One step left'],
    above:[4,1,null,'↑ Up · ↓ Down'], behind:[4,7,'up','Facing up ↑'],
    before:[4,5,'up','Start ↑'], after:[4,5,'right','↑ Turn right →'], reach:[5,5,null,'One step right →'],
  }[scene];
  return panel(map(robot,goal,facing) + '<strong>' + note + '</strong>');
}

export function createHomeMap({ task, state, report, error, finishRound }) {
  let robot, step, facing;
  function reset() {
    robot = task().origin;
    facing = task().facing;
    step = 0;
  }
  const moving = () => task().kind === 'route' || (task().kind === 'turn' && step === 1);
  function prompt() {
    const t = task();
    if (t.kind === 'pattern') return 'Finish the pattern. Tap the missing picture or drag it to the question mark.';
    if (t.kind === 'position') return (facing ? 'The arrow shows where the robot faces. ' : '') + 'Where is the teddy compared with the robot?';
    if (t.kind === 'turn') return step === 0 ? 'Turn the robot a quarter turn to the right. Which way will the arrow point?'
      : 'Move one square the way the arrow points. Tap an arrow or drag the robot.';
    return 'Step ' + (step+1) + ' of ' + t.moves.length + '. Move one square ' + t.moves[step] + '. Tap an arrow or drag the robot.';
  }
  function board() {
    const t = task();
    if (t.kind === 'pattern' || t.kind === 'position') {
      const picture = t.unit ? pattern(t.unit,state.roundDone) : map(robot,t.toy,facing);
      const buttons = t.options.map((value,i) => '<button class="quiet" id="answer-' + i + '" data-answer="' + i +
        '" ' + (t.unit ? 'data-drag-icon="' + icons[value] + '"' : '') + '>' + (t.unit ? tile(value) : value) + '</button>');
      return panel(picture + (state.roundDone ? '' : row(buttons.join(''))));
    }
    const picture = map(robot,t.goal,robot === t.goal ? null : facing,moving() && !state.roundDone);
    if (state.roundDone) return panel(picture);
    return panel(picture + row(names.map(name => '<button class="quiet" id="robot-' + name + '" data-direction="' +
      name + '"><b>' + arrows[name] + '</b>' + name + '</button>').join('')));
  }
  function clue() {
    const t = task();
    if (t.unit) return 'Say the first part aloud. ' + t.unit.join(', ') + '. Now say it again.';
    if (t.kind === 'position') return facing ? 'In front is where the arrow points. Behind is the other way.'
      : 'Above means higher up. Next to means beside.';
    if (t.kind === 'turn' && facing === 'right' && !step) return 'Point right. Turn one corner like a clock hand. Your finger now points down.';
    if (t.kind === 'turn') return step ? 'Follow the arrow to the teddy.' : 'Start at the arrow. Turn one corner to the right, like a clock hand.';
    return 'Start at the robot. Look one square ' + t.moves[step] + '.';
  }
  function answer(i) {
    if (state.roundDone) return;
    const t = task();
    const right = t.unit ? t.options.indexOf(t.unit.at(-1)) : t.right;
    if (i !== right) return error(clue(), 'instruction');
    finishRound(t.unit ? 'You repeated the pattern!' : 'The teddy is ' + t.options[i].toLowerCase() + ' the robot.');
  }
  function move(name) {
    if (state.roundDone || !Object.hasOwn(delta,name)) return;
    const t = task();
    if (t.kind === 'turn' && step === 0) {
      const right = names[(names.indexOf(facing)+1)%4];
      if (name !== right) return error(clue(), 'instruction');
      facing = right;
      step++;
      return report('You turned on the same square!', 'instruction');
    }
    if (!moving()) return;
    if (name !== (t.moves ? t.moves[step] : facing)) return error(clue(), 'instruction');
    robot += delta[name];
    step++;
    if (robot === t.goal) return finishRound('You found the teddy!');
    report('', 'instruction');
  }
  return { reset, teachingArt, prompt, board, answer, hint: () => report(clue(), 'hint'),
    spokenPrompt() {
      const t = task();
      if (t.unit) return prompt() + ' ' + [...t.unit,...t.unit.slice(0,-1)].join(', ') + '. What comes next?';
      return prompt() + (t.options ? ' ' + t.options.join(', ') + '.' : '');
    },
    handle({dataset}) { move(dataset.direction); },
    drop(source, target) {
      if (source.answer !== undefined && target === 'pattern') return answer(Number(source.answer));
      if (source.robot === undefined || !moving() || state.roundDone) return;
      const to = Number(target);
      if (to === robot) return;
      const distance = Math.abs(to%3-robot%3) + Math.abs(Math.floor(to/3)-Math.floor(robot/3));
      if (distance !== 1) return report('Move just one square at a time.', 'instruction');
      move(names.find(name => robot + delta[name] === to));
    },
  };
}
