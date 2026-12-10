export function tallyMarks(n) {
  const bundle = '<span class="tally-five"><i></i><i></i><i></i><i></i></span>';
  const singles = n % 5 ? `<span class="tally-singles">${'<i></i>'.repeat(n % 5)}</span>` : '';
  return `<span class="tally-marks" role="img" aria-label="${Math.floor(n/5)} groups of five and ${n%5} single marks">${bundle.repeat(Math.floor(n/5))}${singles || (n ? '' : '–')}</span>`;
}

function diagram(rows, points) {
  const max = Math.max(8, ...points);
  const columns = rows.map(([label,icon],i) =>
    `<div class="vote-column"><div class="vote-stack" role="img" aria-label="${label}: ${points[i]} blocks">
      ${Array.from({ length:max },(_,j) => `<span class="${j >= max - points[i] ? 'vote-filled' : ''}"></span>`).join('')}</div>
      <strong><span aria-hidden="true">${icon} </span>${label}</strong></div>`).join('');
  return `<div class="vote-diagram" aria-label="Block diagram. Every column starts at the same line.">${columns}</div>`;
}

export function dataDisplay({ rows, kind, key = 1, points = rows.map(([, , n]) => kind === 'pictures' ? n / key : n) }) {
  if (kind === 'blocks') return diagram(rows,points);
  const headings = { tally:'Tally marks', pictures:'Pictures', table:'Count' };
  const display = rows.map(([label,icon],i) => {
    const value = kind === 'tally' ? tallyMarks(points[i]) : kind === 'pictures'
      ? `<span class="poll-pictures" role="img" aria-label="${points[i]} pictures">${`<span aria-hidden="true">${icon}</span>`.repeat(points[i]) || '–'}</span>`
      : points[i] ?? '–';
    return `<tr><th scope="row">${kind !== 'pictures' ? `<span aria-hidden="true">${icon} </span>` : ''}${label}</th><td>${value}</td></tr>`;
  }).join('');
  return `${kind === 'pictures' ? `<p class="frame-target">Key: each picture stands for ${key} ${key === 1 ? 'item' : 'items'}.</p>` : ''}
    <table class="poll-data"><thead><tr><th scope="col">Group</th><th scope="col">${headings[kind]}</th></tr></thead><tbody>${display}</tbody></table>`;
}

export function dataPicture(figure) {
  if (Array.isArray(figure)) return figure.map((chart,i) =>
    `<section class="review-data-option"><strong>${'ABC'[i]}</strong>${dataDisplay(chart)}</section>`).join('');
  if (figure.kind !== 'cards') return dataDisplay(figure);
  return `<ol class="turned-strip" aria-label="Observation cards">${figure.cards.map(i => {
    const [label,icon] = figure.rows[i];
    return `<li aria-label="${label}">${icon}</li>`;
  }).join('')}</ol>`;
}
