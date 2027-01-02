import { geometryArt, geometryTask } from './review-geometry.js';
import { moneyTask, reviewMoney } from './review-money.js';
import { createDigitRecognizer } from '../lesson/activities/digit-recognition.js';
import { drawScene, practiceQuestions, storedScore, displayedScore } from './review-rounds.js';
import {chart,objects} from '../lesson/activities/picture-art.js';
import {trailPicture} from '../lesson/activities/treasure-map.js';
import { toyLine } from '../lesson/activities/toy-race.js';
import { drawAttempt, matchesMoneyBuild, matchesReviewAnswer } from './attempt.js';
import { mountDigitTracing } from '../lesson/activities/digit-tracing.js';
import { useWritingPad } from '../lesson/activities/writing-pad.js';
import { lessonUnit } from '../../curriculum/lesson-unit.js';
import { equalArray, sumFrame } from '../lesson/activities/boards.js';
import { shownFractions } from '../lesson/activities/fraction-boards.js';
import { playMoney, shownMoney } from '../lesson/activities/money-models.js';
import { measurementPicture } from '../lesson/activities/measurement-boards.js';
import { timeOnClock } from '../lesson/activities/time-boards.js';
import { shapeLessonPicture } from '../lesson/activities/geometry-boards.js';
import { robotReviewPicture } from '../lesson/activities/route-boards.js';
import { patternStrip } from '../lesson/activities/rotated-pattern.js';
import { dataPicture } from '../lesson/activities/data-boards.js';

export function mountReviews(course, progress, narration, showAccount) {
  if (!course.quizzes?.length) return;
  const launcher = document.querySelector('#open-reviews');
  const dialog = document.querySelector('#review-dialog');
  const title = document.querySelector('#review-title');
  const content = document.querySelector('#review-content');
  const leave = document.querySelector('#review-close');
  let attempt;
  let result;
  const guard = event => {
    event.preventDefault();
    event.returnValue = true;
  };
  const owner = () => progress.snapshot().account?.id;
  const unitNumber = id => course.units.findIndex(unit => unit.id === id) + 1;
  const unfinished = quiz => quiz.units.filter(id => course.lessons.some(lesson =>
    lessonUnit(lesson) === id && !progress.isComplete(lesson.id)));

  function add(tag, text, parent = content) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }

  function button(text, callback, parent = content, style = 'quiet') {
    const element = add('button', text, parent);
    element.type = 'button';
    element.className = style;
    element.addEventListener('click', callback);
    return element;
  }

  function hearQuestion(prompt) {
    if (!narration.available) return;
    const usesRecording = narration.hasClip(prompt);
    const controls = usesRecording ? add('div', '') : content;
    if (usesRecording) controls.className = 'narration-controls';
    button('Hear it', () => narration.speak(prompt), controls, 'quiet hear-prompt');
    if (usesRecording) add('small', 'AI-generated voice', controls);
  }

  function screen(name) {
    dialog.dataset.screen = name;
    content.replaceChildren();
    content.scrollTop = 0;
  }

  function show() {
    narration.stop();
    showList();
    dialog.showModal();
  }

  function showList() {
    title.textContent = 'Unit reviews';
    screen(owner() ? 'list' : 'guest');
    if (!owner()) {
      add('h3', 'Ready to try a review?');
      add('p', 'Finish Units 1 and 2 to open your first review.');
      if (showAccount) {
        add('strong', 'Ask a grown-up to sign in.');
        const open = mode => {
          dialog.close();
          showAccount(mode, { name: 'reviews', reopen: show });
        };
        button('Sign in', () => open('signin'), content, 'primary');
        button('Create a grown-up account', () => open('signup'), content, 'review-link');
      } else add('strong', 'Sign in to unlock unit reviews.');
      return;
    }
    for (const quiz of course.quizzes) {
      const card = add('section', '');
      const needed = unfinished(quiz).map(unitNumber);
      const ready = needed.length === 0;
      card.className = 'review-option' + (ready ? ' ready' : '');
      const pair = quiz.units.map(unitNumber);
      add('small', `Units ${pair.join(' & ')}`, card);
      const topic = quiz.title.replace(/^Review /, '');
      add('h3', topic[0].toUpperCase() + topic.slice(1), card);
      const total = quiz.slots.length;
      if (quiz.rounds) {
        card.classList.add('round-review');
        add('strong', '4 rounds · 5 questions each', card);
        add('p', quiz.description ?? 'Count, match, write and make numbers.', card);
      }
      const best = progress.bestQuizScore(quiz.id);
      if (best !== undefined) add('p', `Best score: ${displayedScore(best, total)} / ${total}`, card).className = 'review-best';
      if (ready) button(quiz.rounds ? 'Start review' : 'Start ten-question review', () => start(quiz), card, 'primary');
      else {
        add('span', '', card).className = 'library-lock';
        add('p', `Finish ${needed.length === 1 ? 'Unit' : 'Units'} ${needed.join(' and ')} to open this review.`, card);
      }
    }
  }

  function start(quiz) {
    if (!owner() || unfinished(quiz).length) return;
    attempt = { quiz, questions: drawAttempt(course.id, quiz), index: 0, score: 0, missed: [], firstCorrect: null, owner: owner() };
    result = null;
    window.addEventListener('beforeunload', guard);
    showQuestion();
  }

  function showData(item, editing = false) {
    if (item.dataFigure) add('div', '').innerHTML = dataPicture(item.dataFigure);
    const figure = item.recordFigure;
    if (!figure) return;
    if (figure.objectsOnly || figure.original) {
      add('div','').innerHTML = objects({...figure, counts:figure.original ?? figure.counts});
    }
    if (!figure.objectsOnly && !editing) add('div','').innerHTML = chart(figure,figure.counts);
  }

  function editGraph({recordFigure:figure,editGraph,answer},submit) {
    const values = [...editGraph];
    const board = add('div','');
    board.className = 'review-graph';
    board.innerHTML = chart(figure,values);
    const check = button('Check my graph', () => submit(
      values.every((n,i)=>n===figure.counts[i]) ? answer : ''
    ),content,'primary');
    board.querySelectorAll('.plot-cell').forEach((row,i)=>{
      const label = figure.items[i];
      const dots = row.querySelector('.dot-line');
      dots.setAttribute('role','img');
      dots.setAttribute('aria-live','polite');
      const less = button('−',()=>change(-1),row);
      const more = button('+',()=>change(1),row);
      less.setAttribute('aria-label','Remove a dot for '+label);
      more.setAttribute('aria-label','Add a dot for '+label);
      function change(delta) {
        values[i] += delta;
        const template = document.createElement('template');
        template.innerHTML = chart(figure,values);
        dots.replaceChildren(...template.content.querySelectorAll('.dot-line')[i].children);
        dots.setAttribute('aria-label',label+' '+values[i]);
        less.disabled = values[i]===0;
        more.disabled = values[i]===6;
        check.disabled = values.every((n,j)=>n===editGraph[j]);
      }
      change(0);
    });
  }

  function score(correct, explanation) {
    narration.stop();
    const { quiz, index, questions, practice } = attempt;
    const item = questions[index];
    if (correct) attempt.score += 1;
    else attempt.missed.push({ index, item });
    screen('feedback');
    if (quiz.rounds && item.prompt) add('p', item.heading ?? item.prompt);
    if (quiz.rounds) showData(item);
    if (quiz.rounds && item.trailFigure) add('div','').innerHTML = trailPicture(item.trailFigure);
    if (quiz.rounds && item.raceFrom) add('div', '').innerHTML = toyLine(item.raceFrom);
    if (quiz.rounds && item.moneyCards) add('div', '').innerHTML = shownMoney(item.moneyCards);
    if (item.picnicShare) drawScene(content, {sets:Array(item.picnicShare.children).fill(item.picnicShare.total/item.picnicShare.children),icon:'🍎'});
    if (quiz.rounds && item.scene) drawScene(content, item.scene);
    const heading = add('h3', correct ? 'That’s right!' : 'Let’s look together');
    heading.className = correct ? 'review-right' : 'review-help';
    const message = quiz.rounds && item.prompt
      ? (correct ? `✓ ${item.answer}` : `The answer is ${item.answer}. ${item.hint}`) : explanation;
    add('p', message).className = correct && quiz.rounds ? 'review-answer-good' : '';
    if (quiz.rounds && !correct) hearQuestion(message);
    heading.tabIndex = -1;
    heading.focus();
    button('Continue', () => {
      narration.stop();
      attempt.index += 1;
      attempt.firstCorrect = null;
      if (attempt.index < questions.length) return showQuestion();
      if (practice) {
        result.practised = { correct: attempt.score, total: questions.length };
      } else {
        progress.completeQuiz(quiz.id, storedScore(attempt.score, questions.length));
        result = { quiz, score: attempt.score, owner: attempt.owner, missed: attempt.missed };
      }
      clearAttempt();
      showResult();
    }, content, 'primary');
  }

  function showResult() {
    const { quiz, score: final, missed, practised } = result;
    const total = quiz.slots.length;
    title.textContent = 'Review complete';
    screen('result');
    add('h3', `You scored ${final} out of ${total}`);
    add('p', `Best score: ${displayedScore(progress.bestQuizScore(quiz.id), total)} / ${total}`);
    if (quiz.rounds) {
      const report = add('div', '');
      report.className = 'review-report';
      quiz.rounds.forEach((name, i) => {
        const count = 5 - missed.filter(m => Math.floor(m.index / 5) === i).length;
        add('strong', `${name}  ·  ${count}/5`, report);
      });
      if (practised) add('p', `Practice complete! You got ${practised.correct} out of ${practised.total} right.`);
      else if (missed.length) {
        const fresh = practiceQuestions(quiz, missed);
        add('p', 'Try some more practice. Your score will stay the same.');
        button(`Practise ${fresh.length} ${fresh.length === 1 ? 'question' : 'questions'}`, () => {
          attempt = { quiz, questions: fresh, practice:true, index:0, score:0, missed:[], firstCorrect:null, owner:owner() };
          window.addEventListener('beforeunload', guard);
          showQuestion();
        }, content, 'primary');
      }
    }
    const actions = add('div', '');
    actions.className = 'choices';
    button('Try new questions', () => start(quiz), actions, 'primary');
    button('All reviews', () => { result = null; showList(); }, actions);
  }

  function questionProgress() {
    screen('question');
    const { index, questions, quiz, practice } = attempt;
    if (quiz.rounds && !practice) {
      const round = Math.floor(index / 5);
      title.textContent = quiz.rounds[round];
      const trail = add('div', '');
      trail.className = 'review-trail';
      trail.setAttribute('aria-label', `Round ${round+1} of 4`);
      quiz.rounds.forEach((name,i) => {
        const step = add('span', i < round ? '✓' : (quiz.icons ?? ['🧸','🧺','🥚','🏪'])[i], trail);
        step.title = name;
        if (i === round) step.setAttribute('aria-current','step');
      });
    } else {
      if (practice) title.textContent = 'Extra practice';
      const meter = add('progress', '');
      meter.max = questions.length;
      meter.value = index + 1;
      meter.setAttribute('aria-label', 'Review question');
    }
    add('p', `Question ${index + 1} of ${questions.length}`);
  }

  function showQuestion() {
    narration.stop();
    const item = attempt.questions[attempt.index];
    title.textContent = attempt.quiz.title;
    questionProgress();
    if (item.numeral !== undefined) return showTrace(item.numeral);

    const question = attempt.firstCorrect === null ? item : item.followUp;
    const heading = add('h3', question.heading ?? question.prompt);
    heading.tabIndex = -1;
    heading.focus();
    if (question.scene && !question.scene.geometry?.cards && !question.fill && !question.setClock) drawScene(content, question.scene);
    if (question.raceFrom) add('div', '').innerHTML = toyLine(question.raceFrom);
    if (question.trailFigure) add('div', '').innerHTML = trailPicture(question.trailFigure);
    if (question.routeFigure) add('div', '').innerHTML = robotReviewPicture(question.routeFigure);
    if (question.patternFigure) add('div', '').innerHTML = patternStrip(question.patternFigure);
    showData(question, !!question.editGraph);
    if (question.counterFrame) {
      const { size, filled } = question.counterFrame;
      add('div', '').innerHTML = sumFrame(size, filled, 0, '🟠');
    }
    if (question.timePicture) add('div', '').innerHTML = timeOnClock(question.timePicture.hour, question.timePicture.minute);
    if (question.shapeFigure) add('div', '').innerHTML = shapeLessonPicture(question.shapeFigure);
    if (question.measurePicture) add('div', '').innerHTML = measurementPicture(question.measurePicture);
    if (question.moneyCards) add('div', '').innerHTML = shownMoney(question.moneyCards);
    if (question.fractionStrips) add('div', '').innerHTML = shownFractions(question.fractionStrips);
    if (question.rows) {
      const [rows, size] = question.rows;
      const tray = add('div', '');
      tray.className = 'group-workshop';
      tray.innerHTML = equalArray(Array(rows).fill(size), '🥐', 'Tray of rolls');
    }
    hearQuestion(question.prompt);
    const submit = value => {
      const correct = question.moneyBuild ? matchesMoneyBuild(value, question.moneyBuild) : matchesReviewAnswer(value, question.answer);
      if (question === item && item.followUp) {
        attempt.firstCorrect = correct;
        return showQuestion();
      }
      const allCorrect = correct && attempt.firstCorrect !== false;
      return score(allCorrect, allCorrect ? 'You found the answer.' : `Answer: ${item.answer}${item.followUp ? '. Check: ' + item.followUp.answer : ''}. ${question.hint}`);
    };
    if (question.editGraph) return editGraph(question,submit);
    if (question.scene?.geometry?.cards) {
      const row = add('div','');
      row.className = 'review-scene review-geometry geo-options';
      const pictures = document.createElement('div');
      pictures.innerHTML = geometryArt(question.scene.geometry);
      for (const card of [...pictures.children]) {
        const label = card.querySelector('b').textContent;
        const pick = button('', () => submit(label),row);
        pick.setAttribute('aria-label',label);
        pick.append(card);
      }
      return;
    }
    if (question.triangle!==undefined || question.hunt) return geometryTask({question,content,add,button,submit});
    if (question.payment || question.basket) return moneyTask({question,content,add,button,submit});
    if (question.fill || question.setClock) return adjustMeasure(question, submit);
    if (question.picnicShare) return shareApples(question, submit);
    if (question.transfer || question.cards) {
      return showTenTask(question, submit);
    }
    if (question.numbers || question.letters) {
      const tileset = question.numbers ?? question.letters;
      const spelling = !!question.letters;
      const row = add('strong', '');
      row.className = 'review-order';
      row.setAttribute('aria-live', 'polite');
      const choices = add('div', '');
      choices.className = 'choices review-tiles';
      const placed = [];
      const tiles = tileset.map((n,index) => button(n, () => {
        placed.push(index);
        update();
      }, choices));
      const actions = add('div', '');
      actions.className = 'choices';
      const undo = button('Undo', () => { placed.pop(); update(); }, actions);
      const check = button(spelling ? 'Check my word' : 'Check my order',
        () => submit(placed.map(i => tileset[i]).join(spelling ? '' : ', ')), actions, 'primary');
      function update() {
        tiles.forEach((tile,i) => { tile.disabled = placed.includes(i); });
        row.textContent = tileset.map((_,i) => tileset[placed[i]] ?? '□').join(spelling ? '' : '   →   ');
        undo.disabled = !placed.length;
        check.disabled = placed.length !== tiles.length;
      }
      return update();
    }
    if (question.options) {
      const choices = add('div', '');
      choices.className = attempt.quiz.rounds ? 'choices review-tiles' : 'choices';
      question.options.forEach(option => {
        const choice = button(option, () => submit(option), choices);
        if (question.showMoney) {
          choices.classList.add('review-money-options');
          choice.setAttribute('aria-label',option);
          choice.innerHTML = reviewMoney(option);
        } else if (question.moneyOptions) {
          choice.className = 'coin-button';
          choice.setAttribute('aria-label', option);
          choice.innerHTML = playMoney(option, question.moneyOptions, { reverse: question.reverse });
        }
      });
    } else {
      const form = add('form', '');
      form.className = 'number-entry';
      const label = add('label', 'Your answer', form);
      label.htmlFor = 'review-answer';
      const input = add('input', '', form);
      input.id = 'review-answer';
      input.required = true;
      input.autocomplete = 'off';
      input.inputMode = typeof question.answer === 'number' ? 'numeric' : 'text';
      const check = add('button', 'Check my answer', form);
      check.className = 'primary';
      form.addEventListener('submit', event => { event.preventDefault(); if (input.value.trim()) submit(input.value); });
    }
  }

  function adjustMeasure(question, submit) {
    const board = add('div', '');
    board.className = 'review-adjust';
    board.setAttribute('aria-live','polite');
    const controls = add('div', '');
    controls.className = 'choices review-adjust-controls';
    function paint(scene) {
      board.replaceChildren();
      drawScene(board,scene);
    }
    if (question.fill) {
      let cups = 0;
      const pour = button('Add a cup', () => { cups++; update(); }, controls);
      const remove = button('Take out a cup', () => { cups--; update(); }, controls);
      button('Check my jug', () => submit(cups), content, 'primary');
      function update() {
        paint({jug:{...question.scene.jug,reading:cups}});
        pour.disabled = cups === question.fill;
        remove.disabled = cups === 0;
      }
      return update();
    }
    // Move on a 12-hour dial, keeping the hour hand halfway at half past.
    let ticks = 0;
    function move(step) {
      ticks = (ticks + step + 24) % 24;
      paint({dial:{hour:Math.floor(ticks/2)||12,half:!!(ticks%2)}});
    }
    button('−1 hour', () => move(-2), controls);
    button('+1 hour', () => move(2), controls);
    button('+30 minutes', () => move(1), controls);
    button('Check my clock', () => {
      const {hour,half} = question.scene.dial;
      submit(ticks === (hour%12)*2 + Number(half) ? question.answer : '');
    },content,'primary');
    move(0);
  }

  function shareApples({ picnicShare: {total,children}, answer }, submit) {
    const moves = [];
    const stock = add('strong','');
    stock.setAttribute('aria-live','polite');
    const board = add('div','');
    board.className = 'review-picnic';
    const plates = Array.from({length:children}, (_,i) => button('', () => {
      moves.push(i);
      render();
    }, board));
    const actions = add('div','');
    actions.className = 'choices';
    const undo = button('Undo', () => { moves.pop(); render(); }, actions);
    const check = button('Check my plates', () => {
      const fair = plates.every((_,i) => count(i) * children === total);
      submit(fair ? answer : '');
    }, actions, 'primary');
    const count = index => moves.filter(i => i === index).length;
    function render() {
      const left = total - moves.length;
      stock.textContent = left ? '🍎 ' + left + ' left to share' : 'All the apples are on plates.';
      plates.forEach((plate,i) => {
        const n = count(i);
        plate.replaceChildren();
        add('span', '🍎'.repeat(n) || '＋', plate);
        add('strong', String(n), plate);
        plate.setAttribute('aria-label', `Plate ${i+1}, ${n} ${n === 1 ? 'apple' : 'apples'}`);
        plate.disabled = !left;
      });
      check.disabled = left > 0;
      undo.disabled = !moves.length;
    }
    render();
  }

  function showTenTask(question, submit) {
    const board = add('div', '');
    board.className = 'review-ten-board';
    const status = add('strong', '');
    status.setAttribute('aria-live', 'polite');
    const actions = add('div', '');
    actions.className = 'choices';
    if (question.transfer) {
      const {a,b} = question.transfer;
      let moved = 0;
      const move = button('Move a pear', () => { moved++; render(); }, actions);
      const undo = button('Undo', () => { moved--; render(); }, actions);
      const check = button('Check my tray', () => submit(moved), content, 'primary');
      function render() {
        board.replaceChildren();
        const fruit = [...Array(a).fill('🍎'), ...Array(moved).fill('🍐')];
        drawScene(board, {rows:[fruit.concat(Array(Math.max(0,10-fruit.length)).fill(''))]});
        add('div', '🍐'.repeat(b-moved) || 'No pears left', board).className = 'review-pears';
        status.textContent = `${fruit.length} on the tray`;
        move.disabled = moved === b;
        undo.disabled = check.disabled = !moved;
      }
      return render();
    }

    board.className = 'choices review-trays';
    const picked = new Set();
    const tiles = question.cards.map((n,i) => {
      const tile = button('', () => {
        if (picked.has(n)) picked.delete(n);
        else picked.add(n);
        update();
      }, board);
      tile.setAttribute('aria-label', String(n));
      add('span', ['🍎','🍌','🍓'][i].repeat(n), tile).setAttribute('aria-hidden','true');
      add('strong', n, tile);
      return tile;
    });
    const check = button('Check my pair', () => submit([...picked].sort((a,b) => a-b).join(' and ')), actions, 'primary');
    function update() {
      tiles.forEach((tile,i) => {
        const selected = picked.has(question.cards[i]);
        tile.setAttribute('aria-pressed',String(selected));
        tile.disabled = picked.size === 2 && !selected;
      });
      const [a='□',b='□'] = picked;
      status.textContent = `${a} + ${b} = 10?`;
      check.disabled = picked.size !== 2;
    }
    update();
  }

  function pad(label) {
    const canvas = add('canvas', '');
    canvas.className = 'numeral-pad';
    canvas.width = 360;
    canvas.height = 180;
    canvas.setAttribute('aria-label', label);
    return canvas;
  }

  function showTrace(number) {
    const tracingPrompt = `Say and trace ${number}.`;
    add('h3', tracingPrompt);
    if (course.narration) hearQuestion(tracingPrompt);
    const canvas = pad(`Trace ${number}`);
    const status = add('p', 'Start at the green dot.');
    status.setAttribute('role', 'status');
    const written = () => {
      narration.stop();
      canvas.remove();
      status.remove();
      questionProgress();
      add('h3', 'Write the number you just traced.');
      if (course.narration) hearQuestion('Write the number you just traced.');
      const writing = pad('Write from memory');
      const ink = [];
      let paper = false;
      useWritingPad(writing, segment => ink.push(segment));
      const message = add('p', '');
      message.setAttribute('role', 'status');
      if (attempt.quiz.rounds) button('Clear writing', () => {
        ink.length = 0;
        writing.getContext('2d').clearRect(0,0,writing.width,writing.height);
      });
      const paperButton = button('Use paper instead', () => {
        paper = true;
        message.textContent = 'Write the number on paper, then compare it.';
      });
      const check = button('Compare my number', () => {
        if (!ink.length && !paper) {
          message.textContent = 'Write the number first.';
          return;
        }
        if (attempt.quiz.rounds && !paper && number < 10) {
          const matches = createDigitRecognizer(course.visuals.digitStrokes)(ink) === number;
          return score(matches, matches ? `You wrote ${number}!` : `Try tracing ${number} again in extra practice.`);
        }
        check.disabled = paperButton.disabled = true;
        add('p', `Compare with ${number}. Check each digit and its place.`);
        button('My number matches', () => score(true, 'You wrote the number in the right order.'));
        button('My number is different', () => score(false, `The number was ${number}. Trace it again after the review.`));
      });
    };
    mountDigitTracing(canvas, { numeral: number, digitStrokes: course.visuals.digitStrokes, status, onDone: written });
    button('I traced it on paper', written);
  }

  function clearAttempt() {
    attempt = null;
    window.removeEventListener('beforeunload', guard);
  }

  function requestClose() {
    if (attempt && !window.confirm('Leave this review? Your progress on this attempt will be lost.')) return;
    clearAttempt();
    result = null;
    narration.stop();
    dialog.close();
  }

  const unitReviews = document.querySelector('#unit-reviews');
  unitReviews.hidden = false;
  unitReviews.addEventListener('click', () => {
    document.querySelector('#unit-picker').close();
    show();
  });
  launcher.hidden = false;
  launcher.addEventListener('click', show);
  leave.addEventListener('click', requestClose);
  dialog.addEventListener('cancel', event => { event.preventDefault(); requestClose(); });
  progress.subscribe(() => {
    const currentReview = attempt ?? result;
    if (currentReview && currentReview.owner !== owner()) {
      clearAttempt();
      result = null;
      narration.stop();
    }
    if (dialog.open && !attempt && !result) showList();
  });
}
