import { commandLabel, directions, followCommand, robotMap } from './route-boards.js';

const action = (id, label, disabled = false) => `<button type="button" class="quiet" id="${id}" data-action="${id}" ${disabled ? 'disabled' : ''}>${label}</button>`;

export function createRobotRoute({ task, state, report, error, finishRound }) {
  let robot;
  let queue;
  let trail;
  let step;
  let running;

  function reset() {
    robot = task().start;
    queue = [...(task().starter ?? [])];
    trail = [robot];
    step = 0;
    running = false;
  }

  function prompt() {
    const { kind, route, goal, limit, scene } = task();
    if (kind === 'follow') return `Follow the route ${scene}. Step ${step + 1} of ${route.length}: ${commandLabel(route[step]).toLowerCase()}.`;
    if (running) return 'Watch each command. Tap “Run next command” to see what the robot does.';
    const turns = task().requiredTurns?.map(turn => commandLabel({ turn }).replace('Make a ', 'a '));
    return `${scene ? scene + ' ' : ''}Plan a route to the parcel. Start facing ${directions[task().start.facing]} and finish facing ${directions[goal.facing]}.${turns?.length ? ' Include ' + turns.join(' and ') + '.' : ''} Add up to ${limit} commands, then test them.`;
  }

  function board() {
    const { markers, goal, kind, options, limit } = task();
    const planned = queue.length ? `<ol class="robot-command-list" aria-label="Commands in order">${queue.map((command,i) =>
      `<li${running && i === step ? ' aria-current="step"' : ''}>${commandLabel(command)}</li>`).join('')}</ol>` : '<p>No commands yet.</p>';
    const map = robotMap({ robot, markers, goal, trail });
    if (state.roundDone) return map + (kind === 'code' ? planned : '');
    if (running) return map + planned + action('robot-next', 'Run next command') + action('robot-edit','Edit these commands');
    const buttons = `<div class="choices">${options.map((command,i) =>
      `<button class="quiet" type="button" id="robot-choice-${i}" data-robot-choice="${i}" ${kind === 'code' && queue.length >= limit ? 'disabled' : ''}>
        ${commandLabel(command)}</button>`).join('')}</div>`;
    return map + (kind === 'follow' ? buttons : planned + buttons
      + `<div class="choices">${action('robot-undo','Remove last command',!queue.length)}${action('robot-clear','Clear commands',!queue.length)}
      ${action('robot-run','Test my route',!queue.length)}</div>`);
  }

  function restart() {
    robot = task().start;
    trail = [robot];
    step = 0;
    running = false;
  }

  function followChosen(command, focus) {
    const { route } = task();
    const expected = route[step];
    if (command.move !== expected.move || command.steps !== expected.steps) return error('Check both the direction and the number of squares in this step.',focus);
    robot = followCommand(robot, command);
    trail.push(robot);
    step++;
    if (step === route.length) return finishRound(`You followed both straight lines. The robot is still facing ${directions[robot.facing]}.`);
    return report('The robot moved without turning. Follow the next line.', 'instruction');
  }

  function runNext() {
    const command = queue[step];
    const next = followCommand(robot, command);
    if (!next) {
      restart();
      return error('That move would leave the map. Edit the commands and try again.','robot-clear');
    }
    robot = next;
    trail.push(robot);
    step++;
    if (step < queue.length) return report(command.turn ? 'The robot turned in its own square.' : 'The robot moved to a new square.', 'robot-next');

    const { goal, requiredTurns = [] } = task();
    if (Object.keys(goal).every(key => goal[key] === robot[key]) &&
        requiredTurns.every(turn => queue.some(entry => entry.turn === turn))) {
      return finishRound('The robot reached the parcel and is facing the right way!');
    }
    const atParcel = robot.x === goal.x && robot.y === goal.y;
    const feedback = atParcel && robot.facing === goal.facing
      ? 'You reached the parcel. This mission also asks you to use both of the turns named in the instructions.'
      : atParcel ? 'You reached the parcel. Check which way the robot should face.' : 'The robot stopped away from the parcel. Check where each move begins.';
    restart();
    return error(feedback, 'robot-clear');
  }

  function handle(control) {
    if (state.roundDone) return;
    const { robotChoice, action: command } = control.dataset;
    if (robotChoice !== undefined) {
      const chosen = task().options[Number(robotChoice)];
      if (task().kind === 'follow') return followChosen(chosen, control.id);
      queue.push(chosen);
      return report('Command added.',queue.length === task().limit ? 'robot-run' : control.id);
    }
    if (command === 'robot-next') return runNext();
    if (command === 'robot-run') { running = true; return runNext(); }
    if (command === 'robot-edit') restart();
    if (command === 'robot-clear') queue = [];
    if (command === 'robot-undo') queue.pop();
    return report('', 'instruction');
  }

  return { reset, prompt, board, handle, hint: () => report('A turn changes which way the robot faces. A move changes its square. Check the arrow before each move.', 'hint') };
}
