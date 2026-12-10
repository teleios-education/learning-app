export const directions = ['up', 'right', 'down', 'left'];
const vectors = [[0,-1],[1,0],[0,1],[-1,0]];
const relative = { forward:0, right:1, backward:2, left:3 };
const turnWords = ['quarter', 'half', 'three-quarter'];
export const directionIndex = n => (n % 4 + 4) % 4;

export function commandLabel(command) {
  if (command.turn) return `Make a ${turnWords[Math.abs(command.turn)-1]} turn ${command.turn > 0 ? 'clockwise' : 'anticlockwise'}`;
  return `Move ${command.steps} ${command.steps === 1 ? 'square' : 'squares'} ${command.move}`;
}

export function followCommand(position, command) {
  const { x, y, facing } = position;
  if (command.turn) return { x, y, facing: directionIndex(facing + command.turn) };
  const [dx,dy] = vectors[directionIndex(facing + relative[command.move])];
  const next = { x: x + dx * command.steps, y: y + dy * command.steps, facing };
  return next.x >= 0 && next.x < 5 && next.y >= 0 && next.y < 5 ? next : null;
}

export function robotMap({ robot, markers, goal, trail = [] }) {
  const squares = Array.from({ length: 25 }, (_,i) => {
    const x = i % 5, y = Math.floor(i / 5);
    const marker = markers?.find(entry => entry.x === x && entry.y === y);
    const target = goal?.x === x && goal?.y === y;
    const here = robot.x === x && robot.y === y;
    const seen = trail.some(entry => entry.x === x && entry.y === y);
    return `<span class="robot-map-square${target ? ' robot-target' : ''}${seen ? ' robot-visited' : ''}${here ? ' robot-current' : ''}"
      role="img" aria-label="Row ${y+1}, column ${x+1}${marker ? ', ' + marker.name : ''}${target ? ', parcel' : ''}${here ? ', robot facing ' + directions[robot.facing] : ''}">
      ${marker ? `<span>${marker.icon}</span><small>${marker.name}</small>` : ''}
      ${target ? '<span aria-hidden="true">📦</span>' : ''}
      ${here ? `<span class="robot-facing" aria-hidden="true">🤖${['↑','→','↓','←'][robot.facing]}</span>` : ''}
    </span>`;
  }).join('');
  return `<div class="robot-map" role="group" aria-label="Robot grid, five rows and five columns">${squares}</div>`;
}

export function robotReviewPicture({ start, markers, goal, commands }) {
  return robotMap({ robot:start, markers, goal }) + (commands?.length
    ? `<ol class="robot-command-list">${commands.map(command => `<li>${commandLabel(command)}</li>`).join('')}</ol>` : '');
}
