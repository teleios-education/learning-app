import { dataDisplay } from './data-boards.js';

const action = (id,label,disable = false) => `<button class="quiet" type="button" id="${id}" data-action="${id}" ${disable ? 'disabled' : ''}>${label}</button>`;
const option = (id,label,name,value,disabled = false) => `<button class="quiet" type="button" id="${id}" data-${name}="${value}" ${disabled ? 'disabled' : ''}>${label}</button>`;

export function createDataWorkshop({ activity, task, state, nearbyChoices, report, error, finishRound }) {
  let phase;
  let index;
  let observed;
  let guesses;
  let question;

  function reset() {
    const { kind, rows } = task();
    phase = kind === 'survey' ? 'ask' : kind;
    index = 0;
    observed = rows.map(() => 0);
    guesses = rows.map(() => null);
    question = null;
  }

  const values = () => task().rows.map(([, , amount]) => amount);
  const row = () => task().rows[index];

  function prompt() {
    const { kind, key = 1 } = task();
    if (phase === 'ask') return 'Pick a survey question you can answer by sorting the cards you are about to see.';
    if (phase === 'survey') return 'Record each observation once. Tap the group that matches the card.';
    if (phase === 'table') return `Read the tally row for ${row()[0]}. Write the count in the table.`;
    if (phase === 'tally') return 'Make a tally chart. Tap “Add one tally mark” for each card. Cross the first four marks with the fifth.';
    if (phase === 'survey-result') return 'How many cards did you record altogether? Count every card once.';
    if (kind === 'question') return question === null ? 'Make a question from the chart. Choose a group and ask “How many?” aloud.'
      : `How many are in the ${task().rows[question][0]} group?`;
    if (kind === 'blocks') return 'Build a block diagram from the table. Use one block per item. Start every stack at the same bottom line.';
    return `Build a pictogram from the table. Use one picture for every ${key} ${key === 1 ? 'item' : 'items'}.`;
  }

  function chartControls() {
    const unit = task().kind === 'blocks' ? 'block' : 'picture';
    return `<div class="data-controls">${task().rows.map(([label],i) => `<div><strong>${label}</strong>
      ${option(`data-add-${i}`,`Add a ${unit}`,'chart-add',i,observed[i] >= 12)}
      ${option(`data-remove-${i}`,'Remove one','chart-remove',i,observed[i] === 0)}</div>`).join('')}</div>`
      + action('check-data-chart','Check the chart');
  }

  function observationBoard() {
    const { rows, cards, scene } = task();
    if (phase === 'ask') return `<p class="frame-target">${scene}</p><div class="choices">${task().questions.map((text,i) =>
      option(`survey-question-${i}`, text, 'survey-question', i)).join('')}</div>`;
    const current = cards[index];
    const record = dataDisplay({ rows, kind:'tally', points:observed });
    if (phase === 'survey-result' || state.roundDone) return record + (state.roundDone ? '' : nearbyChoices(cards.length));
    const [label,icon] = rows[current];
    return `<p class="frame-target">Card ${index+1} of ${cards.length} · <strong>${icon} ${label}</strong></p>${record}`
      + (phase === 'tally' ? action('add-data-tally','Add one tally mark')
        : `<div class="choices">${rows.map(([name],i) => option(`survey-group-${i}`,name,'survey-group',i)).join('')}</div>`);
  }

  function tableBoard() {
    const { rows } = task();
    const tally = dataDisplay({ rows, kind:'tally', points: observed });
    const table = dataDisplay({ rows, kind:'table', points: guesses });
    return `<div class="data-sheets">${tally}${table}</div>` + (state.roundDone ? '' : `<form class="number-entry" id="data-entry">
      <label for="data-count">Count for ${row()[0]}</label><input id="data-count" autocomplete="off" type="text" inputmode="numeric" maxlength="2">
      <button class="primary" type="submit">Write this count</button></form>`);
  }

  function board() {
    const { kind, rows, key } = task();
    if (phase === 'table') return tableBoard();
    if (['survey','tally'].includes(kind)) return observationBoard();
    if (kind === 'question') return dataDisplay({ rows, kind:task().display, key })
      + (state.roundDone ? '' : question !== null ? nearbyChoices(values()[question]) : `<div class="choices">${rows.map(([label],i) =>
        option(`question-group-${i}`,label,'question-group',i)).join('')}</div>`);
    return `<div class="data-sheets">${dataDisplay({ rows,kind:'table' })}${dataDisplay({ rows,kind,key,points:observed })}</div>`
      + (state.roundDone ? '' : chartControls());
  }

  function afterRender() {
    activity.querySelector('#data-entry')?.addEventListener('submit', event => {
      event.preventDefault();
      const field = activity.querySelector('#data-count');
      if (!field.value.trim()) return report('Write the count first.', field.id);
      if (Number(field.value) !== observed[index]) return error('Count the groups of five, then add the single marks.', field.id);
      guesses[index] = Number(field.value);
      index++;
      if (index === guesses.length) return finishRound('Your table matches every tally row.');
      return report('Count written. Read the next row.', 'data-count');
    });
  }

  function recordCard(focus) {
    const { cards, kind } = task();
    observed[cards[index]]++;
    index++;
    if (index === cards.length) {
      phase = kind === 'survey' ? 'survey-result' : 'table';
      index = 0;
      return report('Every card is recorded once.', phase === 'table' ? 'data-count' : 'instruction');
    }
    return report('Card recorded. Here is the next one.',focus);
  }

  function handle(control) {
    if (state.roundDone) return;
    const { action: command, surveyQuestion, surveyGroup, chartAdd, chartRemove, questionGroup } = control.dataset;
    const { cards, questionIndex, key = 1 } = task();
    if (surveyQuestion !== undefined) {
      if (Number(surveyQuestion) !== questionIndex) return error('Choose a question whose answers match the kinds of cards in this survey.',control.id);
      phase = 'survey';
      return report('Now collect data to answer your question.','instruction');
    }
    if (surveyGroup !== undefined) {
      if (Number(surveyGroup) !== cards[index]) return error('Read the card and choose the matching group.', control.id);
      return recordCard(control.id);
    }
    if (command === 'add-data-tally') return recordCard(control.id);
    if (chartAdd !== undefined || chartRemove !== undefined) {
      const rowIndex = Number(chartAdd ?? chartRemove);
      observed[rowIndex] += chartAdd === undefined ? -1 : 1;
      return report('', observed[rowIndex] === 0 ? `data-add-${rowIndex}` : control.id);
    }
    if (questionGroup !== undefined) {
      question = Number(questionGroup);
      return report('', 'instruction');
    }
    if (command === 'check-data-chart') {
      const wrong = values().findIndex((n,i) => n !== observed[i] * key);
      if (wrong !== -1) return error(`Check the ${task().rows[wrong][0]} group. Use the table and count what each ${task().kind === 'blocks' ? 'block' : 'picture'} stands for.`,control.id);
      return finishRound('Every group in your display matches the table.');
    }
  }

  function answer(value) {
    const expected = phase === 'survey-result' ? task().cards.length : values()[question];
    if (value !== expected) return error('Look only at the rows in the question and use the key if there is one.', `answer-${value}`);
    return finishRound(`You found the count: ${value}.`);
  }

  const hint = () => report('Read the group name before you count. Record each card once and check how much one mark or picture stands for.', 'hint');
  return { reset, prompt, board, afterRender, handle, answer, hint };
}
